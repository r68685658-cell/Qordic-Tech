import json
import sys
from datetime import date, timedelta
from pathlib import Path
from urllib.parse import parse_qs, urlparse

import pytest
from fastapi.testclient import TestClient

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))

from app import main


def test_vercel_runtime_uses_writable_ephemeral_database_dir(monkeypatch, tmp_path):
    monkeypatch.delenv("QORDIC_DATA_DIR", raising=False)
    monkeypatch.setenv("VERCEL", "1")

    assert main.default_data_dir(tmp_path) == Path("/tmp")

    monkeypatch.delenv("VERCEL")
    assert main.default_data_dir(tmp_path) == (tmp_path / "data").resolve()


def test_live_health_reports_configuration_without_exposing_credentials(monkeypatch, tmp_path):
    monkeypatch.setattr(main, "DB_PATH", tmp_path / "health.sqlite3")
    monkeypatch.setattr(main, "GROQ_API_KEY", "do-not-return-this-secret")
    monkeypatch.setattr(main, "GROQ_MODEL", "test-model")

    with TestClient(main.app) as client:
        response = client.get("/api/health/live")

    assert response.status_code == 200
    assert response.json() == {
        "status": "ok",
        "backend": "online",
        "provider": "groq",
        "provider_configured": True,
        "chat_model": "test-model",
    }
    assert "do-not-return-this-secret" not in response.text


def test_text_chunking_respects_limits_and_overlap():
    text = "word " * 600
    chunks = main.split_text(text)

    assert len(chunks) > 1
    assert all(len(chunk) <= main.CHUNK_SIZE for chunk in chunks)
    assert chunks[0][-40:] in chunks[1]


def test_cosine_similarity_handles_vectors_and_mismatched_dimensions():
    assert main.cosine_similarity([1.0, 0.0], [1.0, 0.0]) == pytest.approx(1.0)
    assert main.cosine_similarity([1.0, 0.0], [0.0, 1.0]) == pytest.approx(0.0)
    assert main.cosine_similarity([1.0], [1.0, 0.0]) == 0


def test_public_chat_retrieval_excludes_future_erp_knowledge(monkeypatch, tmp_path):
    monkeypatch.setattr(main, "DB_PATH", tmp_path / "public-knowledge.sqlite3")

    async def fake_embed_texts(_texts):
        return [[1.0, 0.0]]

    monkeypatch.setattr(main, "embed_texts", fake_embed_texts)
    main.init_db()
    stamp = main.now_iso()
    with main.get_db() as db:
        for item_id, title, category, content in (
            ("public", "Website services", "Services", "We build responsive websites."),
            ("future-erp", "ERP Systems", "ERP Systems", "Future ERP planning notes."),
            ("erp-mention", "Company services", "Services", "ERP is a future service."),
        ):
            db.execute(
                """INSERT INTO knowledge
                   (id,title,category,content,source,kind,status,created_at,updated_at)
                   VALUES (?,?,?,?,?,'text','indexed',?,?)""",
                (item_id, title, category, content, "test", stamp, stamp),
            )
            db.execute(
                "INSERT INTO chunks(id,knowledge_id,ordinal,content,embedding) VALUES(?,?,?,?,?)",
                (f"chunk-{item_id}", item_id, 0, content, "[1.0,0.0]"),
            )

    import asyncio

    results = asyncio.run(main.retrieve_context("What services?", limit=10))

    assert [item["title"] for item in results] == ["Website services"]


def test_system_prompt_always_includes_core_company_facts_and_english_only_rule():
    prompt = main.system_prompt([])

    for service in (
        "Custom Software Development",
        "Website Development",
        "Mobile App Development",
        "AI Chatbot Development",
        "Real Estate Software",
        "SEO Services",
        "Graphic Design",
        "Video Editing",
    ):
        assert service in prompt
    assert "Always reply in clear, professional English only" in prompt
    assert "Do not reply in Urdu or Roman Urdu" in prompt
    assert "Never invent prices" in prompt
    assert "https://qordictech.com/start-project" in prompt
    assert "https://wa.me/923462641229" in prompt
    assert "[No additional indexed company knowledge is currently available.]" in prompt


def test_site_knowledge_search_finds_the_right_section_without_embeddings():
    top = lambda question: [item["id"] for item in main.search_site_knowledge(question)]

    assert top("I need an app for my restaurant")[0] == "service:mobile-app-development"
    assert top("Do you do SEO for google ranking?")[0] == "service:seo-services"
    assert top("mujhe apni property ke liye software chahiye")[0] == "service:real-estate-software"
    assert top("what is your phone number")[0] == "contact"
    assert "service:website-development" in top("How much does a website cost?")
    assert top("hello") == []


def test_relevant_site_sections_are_injected_into_the_prompt():
    sections = main.search_site_knowledge("Can you build a WhatsApp chatbot?")
    prompt = main.system_prompt([], sections)

    assert "AI Chatbot Development" in prompt
    assert "SECTIONS MOST RELEVANT TO THIS QUESTION" in prompt
    assert "No specific section matched" not in prompt


def test_admin_token_is_signed_and_expires(monkeypatch):
    monkeypatch.setattr(main, "JWT_SECRET", "test-secret-value-that-is-long-enough-123")
    valid = main.encode_token({"sub": "admin", "exp": 4_000_000_000})
    expired = main.encode_token({"sub": "admin", "exp": 1})
    tampered = f"{valid[:-1]}x"

    assert main.verify_token(valid)
    assert not main.verify_token(expired)
    assert not main.verify_token(tampered)
    assert not main.verify_token("not-a-token")


def test_seed_knowledge_initializes_persistent_store(monkeypatch, tmp_path):
    monkeypatch.setattr(main, "DB_PATH", tmp_path / "ai.sqlite3")

    main.init_db()
    with main.get_db() as db:
        rows = db.execute("SELECT title,category,status FROM knowledge").fetchall()
        chunk_count = db.execute("SELECT COUNT(*) FROM chunks").fetchone()[0]

    assert len(rows) >= 10
    assert chunk_count == 0
    assert {row["status"] for row in rows} == {"pending"}
    assert all(row["title"] and row["category"] for row in rows)


def test_admin_token_roundtrip_uses_json_payload(monkeypatch):
    monkeypatch.setattr(main, "JWT_SECRET", "another-test-secret-that-is-long-enough")
    token = main.encode_token({"sub": "admin", "exp": 4_000_000_000})
    payload = token.split(".", 1)[0]
    decoded = json.loads(
        __import__("base64").urlsafe_b64decode(payload + "=" * (-len(payload) % 4))
    )

    assert decoded["sub"] == "admin"


def configure_dashboard_auth(monkeypatch, tmp_path):
    monkeypatch.setattr(main, "DB_PATH", tmp_path / "dashboard.sqlite3")
    monkeypatch.setattr(main, "ADMIN_EMAIL", "owner@example.com")
    monkeypatch.setattr(main, "ADMIN_DASHBOARD_PASSWORD", "a-unique-admin-password")
    monkeypatch.setattr(main, "ADMIN_SESSION_SECRET", "test-session-secret-with-more-than-32-characters")


def test_dashboard_login_rate_limits_failed_credentials_and_protects_admin_apis(monkeypatch, tmp_path):
    configure_dashboard_auth(monkeypatch, tmp_path)
    origin = {"Origin": "http://testserver"}

    with TestClient(main.app) as client:
        assert client.get("/api/admin/dashboard/summary").status_code == 401
        for credentials in (
            {"email": "wrong@example.com", "password": "a-unique-admin-password"},
            {"email": "owner@example.com", "password": "incorrect-password-123"},
            {"email": "wrong@example.com", "password": "incorrect-password-123"},
            {"email": "wrong@example.com", "password": "incorrect-password-123"},
            {"email": "wrong@example.com", "password": "incorrect-password-123"},
        ):
            assert client.post(
                "/api/admin/session/login",
                json=credentials,
                headers=origin,
            ).status_code == 401

        blocked = client.post(
            "/api/admin/session/login",
            json={"email": "wrong@example.com", "password": "incorrect-password-123"},
            headers=origin,
        )
        assert blocked.status_code == 429

        login = client.post(
            "/api/admin/session/login",
            json={"email": "OWNER@example.com", "password": "a-unique-admin-password"},
            headers=origin,
        )
        assert login.status_code == 200
        assert login.json()["authenticated"] is True
        assert "httponly" in login.headers["set-cookie"].lower()
        assert login.json()["email"] == "owner@example.com"
        assert client.get("/api/admin/session").json()["authenticated"] is True
        assert client.get("/api/admin/dashboard/summary").status_code == 200

        logout = client.post("/api/admin/session/logout", headers=origin)
        assert logout.status_code == 200
        assert client.get("/api/admin/session").status_code == 401


def test_dashboard_session_expiration_revokes_access(monkeypatch, tmp_path):
    configure_dashboard_auth(monkeypatch, tmp_path)
    origin = {"Origin": "http://testserver"}

    with TestClient(main.app) as client:
        login = client.post(
            "/api/admin/session/login",
            json={"email": "owner@example.com", "password": "a-unique-admin-password"},
            headers=origin,
        )
        assert login.status_code == 200
        assert client.get("/api/admin/session").status_code == 200
        later = main.time.time() + main.ADMIN_SESSION_SECONDS + 1
        monkeypatch.setattr(main, "session_now", lambda: later)

        assert client.get("/api/admin/session").status_code == 401
        assert client.get("/api/admin/dashboard/summary").status_code == 401


def test_successful_lead_events_store_only_allowed_aggregate_types(monkeypatch, tmp_path):
    configure_dashboard_auth(monkeypatch, tmp_path)
    origin = {"Origin": "http://testserver"}

    with TestClient(main.app) as client:
        login = client.post(
            "/api/admin/session/login",
            json={"email": "owner@example.com", "password": "a-unique-admin-password"},
            headers=origin,
        )
        assert login.status_code == 200
        event = client.post(
            "/api/lead-events",
            json={"form_type": "Project Estimate Request"},
            headers=origin,
        )
        assert event.status_code == 201
        summary = client.get("/api/admin/dashboard/summary").json()
        assert summary["successful_form_submissions_30_days"] == 1
        assert summary["successful_submissions_by_form"] == [
            {"form_type": "Project Estimate Request", "count": 1}
        ]
        assert client.post(
            "/api/lead-events",
            json={"form_type": "Other", "message": "must not be stored"},
            headers=origin,
        ).status_code == 422


def test_periodic_cleanup_expires_aggregate_lead_events(monkeypatch, tmp_path):
    monkeypatch.setattr(main, "DB_PATH", tmp_path / "lead-expiration.sqlite3")
    main.init_db()
    old_event = main.datetime.fromtimestamp(
        main.time.time() - 366 * 86400,
        main.timezone.utc,
    ).isoformat()
    with main.get_db() as db:
        db.execute(
            "INSERT INTO lead_events(id,form_type,created_at) VALUES(?,?,?)",
            ("expired-event", "Contact Message", old_event),
        )

    class StopCleanup(Exception):
        pass

    async def stop_after_cleanup(_delay):
        raise StopCleanup

    monkeypatch.setattr(main.asyncio, "sleep", stop_after_cleanup)
    with pytest.raises(StopCleanup):
        main.asyncio.run(main.expire_conversations_periodically())

    with main.get_db() as db:
        count = db.execute("SELECT COUNT(*) FROM lead_events").fetchone()[0]
    assert count == 0


def test_google_oauth_callback_validates_state_and_encrypts_tokens(monkeypatch, tmp_path):
    configure_dashboard_auth(monkeypatch, tmp_path)
    monkeypatch.setattr(main, "GOOGLE_OAUTH_CLIENT_ID", "test-client-id")
    monkeypatch.setattr(main, "GOOGLE_OAUTH_CLIENT_SECRET", "test-client-secret")
    monkeypatch.setattr(
        main,
        "GOOGLE_OAUTH_REDIRECT_URL",
        "https://qordictech.com/api/admin/google/callback",
    )
    origin = {"Origin": "http://testserver"}

    class FakeResponse:
        status_code = 200
        is_success = True

        def __init__(self, payload):
            self.payload = payload

        def json(self):
            return self.payload

    class FakeAsyncClient:
        def __init__(self, **_kwargs):
            pass

        async def __aenter__(self):
            return self

        async def __aexit__(self, *_args):
            return None

        async def post(self, *_args, **_kwargs):
            return FakeResponse({
                "access_token": "access-token-test",
                "refresh_token": "refresh-token-test",
                "expires_in": 3600,
            })

        async def get(self, *_args, **_kwargs):
            return FakeResponse({"email": "owner@gmail.com"})

    monkeypatch.setattr(main.httpx, "AsyncClient", FakeAsyncClient)

    with TestClient(main.app, follow_redirects=False) as client:
        login = client.post(
            "/api/admin/session/login",
            json={"email": "owner@example.com", "password": "a-unique-admin-password"},
            headers=origin,
        )
        assert login.status_code == 200
        connect = client.get("/api/admin/google/search-console/connect")
        assert connect.status_code == 302
        state = parse_qs(urlparse(connect.headers["location"]).query)["state"][0]

        invalid_state = client.get(
            "/api/admin/google/callback",
            params={"code": "fake-code", "state": "not-the-oauth-state"},
        )
        assert invalid_state.status_code == 303
        assert invalid_state.headers["location"] == "/admin/login?google=invalid-state"

        callback = client.get(
            "/api/admin/google/callback",
            params={"code": "fake-code", "state": state},
        )
        assert callback.status_code == 303
        assert callback.headers["location"] == "/admin/dashboard?google=search-console-connected"
        with main.get_db() as db:
            row = db.execute(
                "SELECT account_email,access_token_enc,refresh_token_enc FROM google_connections WHERE provider='search-console'"
            ).fetchone()
        assert row["account_email"] == "owner@gmail.com"
        assert row["access_token_enc"] != "access-token-test"
        assert row["refresh_token_enc"] != "refresh-token-test"
        assert main.decrypt_google_token(row["access_token_enc"]) == "access-token-test"
        assert main.decrypt_google_token(row["refresh_token_enc"]) == "refresh-token-test"
        status = client.get("/api/admin/google/status").json()
        assert status["search-console"]["connected"] is True
        assert status["search-console"]["account_email"] == "owner@gmail.com"


def test_google_reports_transform_mocked_search_console_and_ga4_data(monkeypatch, tmp_path):
    configure_dashboard_auth(monkeypatch, tmp_path)
    origin = {"Origin": "http://testserver"}
    end_date = date.today()
    start_date = end_date - timedelta(days=6)

    async def fake_google_api_request(provider, _url, method="GET", payload=None):
        if provider == "search-console":
            dimensions = (payload or {}).get("dimensions", [])
            if not dimensions:
                return {"rows": [{"clicks": 5, "impressions": 50, "ctr": 0.1, "position": 3.2}]}
            values = {
                "date": "20261125",
                "query": "qordic technologies",
                "page": "https://qordictech.com/",
                "country": "pak",
                "device": "MOBILE",
            }
            return {
                "rows": [{
                    "keys": [values[dimensions[0]]],
                    "clicks": 5,
                    "impressions": 50,
                    "ctr": 0.1,
                    "position": 3.2,
                }]
            }

        report_payload = payload or {}
        dimensions = [item["name"] for item in report_payload.get("dimensions", [])]
        metrics = [item["name"] for item in report_payload["metrics"]]
        if not dimensions:
            values = {
                "activeUsers": "10",
                "totalUsers": "12",
                "sessions": "20" if metrics == ["sessions"] else "18",
                "screenPageViews": "40",
                "engagedSessions": "15",
                "engagementRate": "0.75",
                "averageEngagementTime": "22.5",
            }
            return {"rows": [{"metricValues": [{"value": values[name]} for name in metrics]}]}
        dimension_values = {
            "date": "20261125",
            "sessionSourceMedium": "google / organic",
            "landingPagePlusQueryString": "/",
            "country": "Pakistan",
            "deviceCategory": "mobile",
        }
        metric_values = {
            "sessions": "20",
            "screenPageViews": "40",
            "activeUsers": "10",
        }
        return {
            "rows": [{
                "dimensionValues": [{"value": dimension_values[name]} for name in dimensions],
                "metricValues": [{"value": metric_values[name]} for name in metrics],
            }]
        }

    monkeypatch.setattr(main, "google_api_request", fake_google_api_request)

    with TestClient(main.app) as client:
        login = client.post(
            "/api/admin/session/login",
            json={"email": "owner@example.com", "password": "a-unique-admin-password"},
            headers=origin,
        )
        assert login.status_code == 200
        now = main.now_iso()
        with main.get_db() as db:
            for provider in ("search-console", "analytics"):
                property_id = "123456789" if provider == "analytics" else "sc-domain:qordictech.com"
                db.execute(
                    """INSERT INTO google_connections
                       (provider,account_email,access_token_enc,refresh_token_enc,access_expires_at,
                        property_id,property_label,updated_at)
                       VALUES(?,?,?,?,?,?,?,?)""",
                    (provider, "owner@gmail.com", "access", "refresh", 0, property_id, "Test property", now),
                )

        date_query = f"start_date={start_date.isoformat()}&end_date={end_date.isoformat()}"
        search_report = client.get(
            f"/api/admin/google/search-console/report?{date_query}"
        )
        assert search_report.status_code == 200
        search_data = search_report.json()
        assert search_data["metrics"]["clicks"] == 5
        assert search_data["metrics"]["ctr"] == pytest.approx(0.1)
        assert search_data["top_queries"][0]["query"] == "qordic technologies"
        assert search_data["devices"][0]["device"] == "MOBILE"

        analytics_report = client.get(f"/api/admin/google/analytics/report?{date_query}")
        assert analytics_report.status_code == 200
        analytics_data = analytics_report.json()
        assert analytics_data["metrics"]["active_users"] == 10
        assert analytics_data["metrics"]["organic_sessions"] == 20
        assert analytics_data["landing_pages"][0]["landingPagePlusQueryString"] == "/"
        assert analytics_data["devices"][0]["deviceCategory"] == "mobile"


@pytest.mark.parametrize(
    "url",
    [
        "http://example.com",
        "https://localhost",
        "https://127.0.0.1",
        "https://user:password@example.com",
    ],
)
def test_website_ingestion_rejects_non_public_or_insecure_urls(url):
    with pytest.raises(main.HTTPException):
        main.validate_public_url(url)


def test_text_extraction_accepts_plain_text_and_rejects_unknown_file():
    assert main.clean_extract_text("notes.txt", b"Approved company facts") == "Approved company facts"
    with pytest.raises(main.HTTPException):
        main.clean_extract_text("image.png", b"not text")


def test_unknown_company_answers_are_honest_and_always_english():
    for question in ("What are your exact prices?", "Apki company kya services provide karti hai?", "آپ کی قیمت کیا ہے؟"):
        answer = main.unknown_answer(question)
        assert "don't have confirmed information" in answer
        assert "Mere paas" not in answer
        assert "میرے" not in answer


def test_groq_chat_uses_server_credentials_and_configured_model(monkeypatch):
    monkeypatch.setattr(main, "GROQ_API_KEY", "test-groq-secret")
    monkeypatch.setattr(main, "GROQ_MODEL", "test-groq-model")
    monkeypatch.setattr(main, "AI_API_KEY", "")

    config = main.chat_provider_config()

    assert config == {
        "base_url": "https://api.groq.com/openai/v1",
        "api_key": "test-groq-secret",
        "chat_model": "test-groq-model",
        "provider": "groq",
    }
    assert main.chat_provider_ready()
    assert not main.embedding_provider_ready()


@pytest.mark.parametrize(
    ("status_code", "message"),
    [
        (401, "rejected its server credentials"),
        (403, "rejected its server credentials"),
        (429, "rate-limited"),
        (500, "could not complete this request"),
    ],
)
def test_provider_errors_are_actionable_without_exposing_credentials(status_code, message):
    response_message = main.provider_error_message(status_code)

    assert message in response_message
    assert "test-groq-secret" not in response_message


def test_chat_streams_groq_response_without_embedding_provider(monkeypatch, tmp_path):
    monkeypatch.setattr(main, "DB_PATH", tmp_path / "groq-chat.sqlite3")
    monkeypatch.setattr(main, "GROQ_API_KEY", "test-groq-secret")
    monkeypatch.setattr(main, "GROQ_MODEL", "test-groq-model")
    monkeypatch.setattr(main, "AI_API_KEY", "")
    captured = {}

    class FakeStreamResponse:
        status_code = 200
        is_error = False

        async def __aenter__(self):
            return self

        async def __aexit__(self, *_args):
            return None

        async def aiter_lines(self):
            yield 'data: {"choices":[{"delta":{"content":"Groq response received."}}]}'
            yield "data: [DONE]"

    class FakeAsyncClient:
        def __init__(self, **_kwargs):
            pass

        async def __aenter__(self):
            return self

        async def __aexit__(self, *_args):
            return None

        def stream(self, method, url, headers, json):
            captured.update(method=method, url=url, headers=headers, payload=json)
            return FakeStreamResponse()

    monkeypatch.setattr(main.httpx, "AsyncClient", FakeAsyncClient)

    with TestClient(main.app) as client:
        response = client.post(
            "/api/chat",
            json={"conversation_id": "groq-test", "message": "What does QORDIC Technologies do?"},
        )

    assert response.status_code == 200
    assert "Groq response received." in response.text
    assert captured["url"] == "https://api.groq.com/openai/v1/chat/completions"
    assert captured["payload"]["model"] == "test-groq-model"
    assert captured["payload"]["stream"] is True
    assert captured["payload"]["messages"][0]["role"] == "system"
    assert "Always reply in clear, professional English only" in captured["payload"]["messages"][0]["content"]
    assert "SEO Services" in captured["payload"]["messages"][0]["content"]
    assert captured["headers"]["Authorization"] == "Bearer test-groq-secret"
    assert "test-groq-secret" not in response.text


@pytest.mark.parametrize(
    ("status_code", "message"),
    [
        (401, "rejected its server credentials"),
        (429, "rate-limited"),
        (502, "could not complete this request"),
    ],
)
def test_chat_stream_reports_groq_provider_failures(
    monkeypatch, tmp_path, status_code, message
):
    monkeypatch.setattr(main, "DB_PATH", tmp_path / f"groq-error-{status_code}.sqlite3")
    monkeypatch.setattr(main, "GROQ_API_KEY", "test-groq-secret")
    monkeypatch.setattr(main, "GROQ_MODEL", "test-groq-model")
    monkeypatch.setattr(main, "AI_API_KEY", "")

    class FakeStreamResponse:
        is_error = True

        def __init__(self):
            self.status_code = status_code

        async def __aenter__(self):
            return self

        async def __aexit__(self, *_args):
            return None

        async def aiter_lines(self):
            if False:
                yield ""

    class FakeAsyncClient:
        def __init__(self, **_kwargs):
            pass

        async def __aenter__(self):
            return self

        async def __aexit__(self, *_args):
            return None

        def stream(self, *_args, **_kwargs):
            return FakeStreamResponse()

    monkeypatch.setattr(main.httpx, "AsyncClient", FakeAsyncClient)

    with TestClient(main.app) as client:
        response = client.post(
            "/api/chat",
            json={"conversation_id": f"groq-error-{status_code}", "message": "Hello"},
        )

    assert response.status_code == 200
    assert message in response.text
    assert "test-groq-secret" not in response.text


def test_admin_api_requires_auth_and_provider_status_is_offline(monkeypatch, tmp_path):
    monkeypatch.setattr(main, "DB_PATH", tmp_path / "api.sqlite3")
    monkeypatch.setattr(main, "ADMIN_PASSWORD", "long-test-admin-password")
    monkeypatch.setattr(main, "JWT_SECRET", "test-secret-value-that-is-at-least-thirty-two")
    monkeypatch.setattr(main, "AI_API_KEY", "")
    monkeypatch.setattr(main, "GROQ_API_KEY", "")
    monkeypatch.setattr(main, "_provider_health_checked_at", 0.0)

    with TestClient(main.app) as client:
        assert client.get("/api/admin/overview").status_code == 401
        assert client.get("/health").json() == {
            "status": "ok",
            "backend": "online",
            "ai_provider": "not_configured",
            "ai_available": False,
            "chat_model": main.AI_CHAT_MODEL,
        }
        assert client.get("/api/health").status_code == 200
        assert client.get("/api/chat/status").json() == {
            "online": False,
            "status": "not_configured",
        }
        chat = client.post(
            "/api/chat",
            json={"conversation_id": "test-offline", "message": "Can you build mobile applications?"},
        )
        assert chat.status_code == 503
        assert "provider is not configured" in chat.json()["detail"].lower()
        login = client.post("/api/admin/login", json={"password": "long-test-admin-password"})
        assert login.status_code == 200
        token = login.json()["token"]
        overview = client.get(
            "/api/admin/overview",
            headers={"Authorization": f"Bearer {token}"},
        )

    assert overview.status_code == 200
    assert overview.json()["documents"] >= 10
    assert not overview.json()["ai_available"]


def test_project_inquiry_is_validated_persisted_and_admin_only(monkeypatch, tmp_path):
    monkeypatch.setattr(main, "DB_PATH", tmp_path / "inquiries.sqlite3")
    monkeypatch.setattr(main, "ADMIN_PASSWORD", "long-test-admin-password")
    monkeypatch.setattr(main, "JWT_SECRET", "test-secret-value-that-is-at-least-thirty-two")
    monkeypatch.setattr(main, "ADMIN_PASSWORD", "long-test-admin-password")
    monkeypatch.setattr(main, "JWT_SECRET", "test-secret-value-that-is-at-least-thirty-two")

    inquiry = {
        "full_name": "  Alex Example  ",
        "email": "alex@example.com",
        "phone": "+1 (555) 010-1234",
        "company": "Example Co",
        "project_type": "Website Development",
        "requirements": ["Responsive design", "API integration"],
        "scale": "Standard",
        "budget": "Not specified",
        "timeline": "Flexible",
        "description": "A responsive customer website.",
        "consent": True,
        "website": "",
    }

    with TestClient(main.app) as client:
        response = client.post("/api/inquiries", json=inquiry)
        assert response.status_code == 201
        assert response.json()["status"] == "received"
        assert client.get("/api/admin/inquiries").status_code == 401
        invalid = client.post("/api/inquiries", json={**inquiry, "email": "not-an-email"})
        assert invalid.status_code == 422
        login = client.post("/api/admin/login", json={"password": "long-test-admin-password"})
        token = login.json()["token"]
        private_inquiries = client.get(
            "/api/admin/inquiries",
            headers={"Authorization": f"Bearer {token}"},
        )
        deletion = client.delete(
            f"/api/admin/inquiries/{response.json()['id']}",
            headers={"Authorization": f"Bearer {token}"},
        )

    saved = private_inquiries.json()["inquiries"]
    assert len(saved) == 1
    assert saved[0]["full_name"] == "Alex Example"
    assert saved[0]["requirements"] == ["Responsive design", "API integration"]
    assert saved[0]["consent_at"]
    assert deletion.json() == {"deleted": True}


def test_project_inquiry_does_not_store_personal_data_without_admin_setup(monkeypatch, tmp_path):
    monkeypatch.setattr(main, "DB_PATH", tmp_path / "inquiries-offline.sqlite3")
    monkeypatch.setattr(main, "ADMIN_PASSWORD", "")
    monkeypatch.setattr(main, "JWT_SECRET", "")
    inquiry = {
        "full_name": "Alex Example",
        "email": "alex@example.com",
        "phone": "+1 555 010 1234",
        "project_type": "Website Development",
        "scale": "Standard",
        "consent": True,
    }

    with TestClient(main.app) as client:
        response = client.post("/api/inquiries", json=inquiry)
        assert response.status_code == 503
        assert "not configured yet" in response.json()["detail"]
        with main.get_db() as db:
            count = db.execute("SELECT COUNT(*) FROM project_inquiries").fetchone()[0]

    assert count == 0


def test_dashboard_session_is_stateless_and_revoked_by_password_change(monkeypatch, tmp_path):
    configure_dashboard_auth(monkeypatch, tmp_path)
    origin = {"Origin": "http://testserver"}

    with TestClient(main.app) as client:
        client.post(
            "/api/admin/session/login",
            json={"email": "owner@example.com", "password": "a-unique-admin-password"},
            headers=origin,
        )
        # A fresh database (another Vercel instance) still accepts the signed session.
        monkeypatch.setattr(main, "DB_PATH", tmp_path / "other-instance.sqlite3")
        assert client.get("/api/admin/session").status_code == 200

        # A tampered token is rejected.
        token = client.cookies.get(main.ADMIN_SESSION_COOKIE)
        client.cookies.set(main.ADMIN_SESSION_COOKIE, token[:-1] + ("0" if token[-1] != "0" else "1"))
        assert client.get("/api/admin/session").status_code == 401
        client.cookies.set(main.ADMIN_SESSION_COOKIE, token)

        monkeypatch.setattr(main, "ADMIN_DASHBOARD_PASSWORD", "a-brand-new-admin-password")
        assert client.get("/api/admin/session").status_code == 401


def test_dashboard_session_also_opens_the_ai_console(monkeypatch, tmp_path):
    configure_dashboard_auth(monkeypatch, tmp_path)
    monkeypatch.setattr(main, "ADMIN_PASSWORD", "")
    origin = {"Origin": "http://testserver"}

    with TestClient(main.app) as client:
        assert client.get("/api/admin/config").status_code in (401, 503)
        client.post(
            "/api/admin/session/login",
            json={"email": "owner@example.com", "password": "a-unique-admin-password"},
            headers=origin,
        )
        assert client.get("/api/admin/config").status_code == 200
        # Cookie-authenticated writes from another site are refused.
        assert client.delete("/api/admin/conversations", headers={"Origin": "https://evil.example"}).status_code == 403


def make_content_repo(tmp_path):
    from app import content

    root = tmp_path / "repo"
    (root / "src" / "content").mkdir(parents=True)
    for name, (path, _model, _label) in content.COLLECTIONS.items():
        source = Path(__file__).resolve().parents[2] / path
        (root / path).write_bytes(source.read_bytes())
    return root


def content_client(monkeypatch, tmp_path):
    from app import content

    configure_dashboard_auth(monkeypatch, tmp_path)
    root = make_content_repo(tmp_path)
    monkeypatch.delenv("GITHUB_CONTENT_TOKEN", raising=False)
    monkeypatch.delenv("VERCEL", raising=False)
    app = main.FastAPI()
    app.include_router(content.build_content_router(root, main.require_admin_session, main.require_same_origin))
    client = TestClient(app)
    client.cookies.set(
        main.ADMIN_SESSION_COOKIE,
        main.create_admin_session_token(main.time.time() + 600),
    )
    return client, root


def test_content_api_requires_admin_session(monkeypatch, tmp_path):
    client, _root = content_client(monkeypatch, tmp_path)
    client.cookies.clear()
    assert client.get("/api/admin/content/faqs").status_code == 401
    assert client.put("/api/admin/content/faqs", json={"data": {}}, headers={"Origin": "http://testserver"}).status_code == 401


def test_content_api_saves_validated_content_locally_with_conflict_detection(monkeypatch, tmp_path):
    client, root = content_client(monkeypatch, tmp_path)
    origin = {"Origin": "http://testserver"}

    assert client.get("/api/admin/content/status").json()["mode"] == "local"
    current = client.get("/api/admin/content/announcements").json()
    assert current["data"] == []

    announcement = {
        "id": "eid-offer",
        "enabled": True,
        "label": "Offer",
        "message": "20% off website projects booked this month.",
        "linkLabel": "Get a quote",
        "linkUrl": "/start-project",
        "tone": "amber",
        "startsAt": "2026-12-20T00:00:00.000Z",
        "endsAt": "2026-12-31T23:59:00.000Z",
        "dismissible": True,
        "updatedAt": "2026-12-19T10:00:00.000Z",
    }
    saved = client.put(
        "/api/admin/content/announcements",
        json={"data": [announcement], "sha": current["sha"]},
        headers=origin,
    )
    assert saved.status_code == 200, saved.text
    on_disk = json.loads((root / "src/content/announcements.json").read_text(encoding="utf-8"))
    assert on_disk[0]["message"] == announcement["message"]

    # Saving again with the old version id is refused instead of overwriting.
    stale = client.put(
        "/api/admin/content/announcements",
        json={"data": [], "sha": current["sha"]},
        headers=origin,
    )
    assert stale.status_code == 409

    # Cross-site writes are refused even with a valid session cookie.
    assert client.put(
        "/api/admin/content/announcements",
        json={"data": [], "sha": saved.json()["sha"]},
        headers={"Origin": "https://evil.example"},
    ).status_code == 403


@pytest.mark.parametrize(
    ("name", "data", "message"),
    [
        ("announcements", [{"id": "a", "message": "Hello there", "linkUrl": "javascript:alert(1)", "linkLabel": "Go"}], "https"),
        ("announcements", [{"id": "a", "message": "Hello there", "startsAt": "2026-12-20T00:00:00Z", "endsAt": "2026-12-10T00:00:00Z"}], "end time"),
        ("business", {"phone": "not a phone", "footerTagline": "A tagline that is long enough", "socialLinks": []}, "phone"),
        ("portfolio", [
            {"id": "1", "slug": "same", "title": "First project", "summary": "A summary that is long enough."},
            {"id": "2", "slug": "same", "title": "Second project", "summary": "A summary that is long enough."},
        ], "unique"),
        ("testimonials", [{"id": "1", "name": "A client", "quote": "Great work, delivered on time.", "photo": "/etc/passwd"}], "Images"),
    ],
)
def test_content_api_rejects_invalid_content(monkeypatch, tmp_path, name, data, message):
    client, _root = content_client(monkeypatch, tmp_path)
    response = client.put(f"/api/admin/content/{name}", json={"data": data}, headers={"Origin": "http://testserver"})
    assert response.status_code == 422
    assert message.lower() in response.json()["detail"].lower()


def test_content_image_upload_checks_file_type(monkeypatch, tmp_path):
    client, root = content_client(monkeypatch, tmp_path)
    origin = {"Origin": "http://testserver"}
    png = b"\x89PNG\r\n\x1a\n" + b"0" * 64

    uploaded = client.post(
        "/api/admin/content/upload",
        files={"file": ("Cover Photo.png", png, "image/png")},
        data={"folder": "blog"},
        headers=origin,
    )
    assert uploaded.status_code == 201, uploaded.text
    url = uploaded.json()["url"]
    assert url.startswith("/uploads/blog/") and url.endswith(".png") and "cover-photo" in url
    assert (root / "public" / url.lstrip("/")).read_bytes() == png

    fake = client.post(
        "/api/admin/content/upload",
        files={"file": ("evil.png", b"<svg onload=alert(1)>", "image/png")},
        data={"folder": "blog"},
        headers=origin,
    )
    assert fake.status_code == 415


def test_github_store_commits_through_the_contents_api(monkeypatch):
    from app import content

    calls = []

    class FakeResponse:
        def __init__(self, status_code, payload):
            self.status_code = status_code
            self._payload = payload
            self.text = json.dumps(payload)
            self.is_success = 200 <= status_code < 300
            self.content = b""

        def json(self):
            return self._payload

    class FakeClient:
        def __init__(self, *args, **kwargs):
            pass

        async def __aenter__(self):
            return self

        async def __aexit__(self, *args):
            return False

        async def get(self, url, params=None, headers=None):
            calls.append(("GET", url, params, headers))
            encoded = content.base64.b64encode(b"[]\n").decode()
            return FakeResponse(200, {"sha": "abc123", "encoding": "base64", "content": encoded})

        async def put(self, url, json=None, headers=None):
            calls.append(("PUT", url, json, headers))
            if json.get("sha") == "stale":
                return FakeResponse(409, {"message": "sha does not match"})
            return FakeResponse(200, {"content": {"sha": "def456"}, "commit": {"html_url": "https://github.com/o/r/commit/1"}})

    monkeypatch.setattr(content.httpx, "AsyncClient", FakeClient)
    monkeypatch.setenv("GITHUB_CONTENT_TOKEN", "github_pat_test")
    monkeypatch.setenv("GITHUB_CONTENT_REPO", "owner/site")
    store = content.content_store(Path("."))
    assert store.mode == "github"

    import asyncio

    data, sha = asyncio.run(store.read("src/content/testimonials.json"))
    assert data == b"[]\n" and sha == "abc123"
    result = asyncio.run(store.write("src/content/testimonials.json", b"[1]\n", "abc123", "content: test"))
    assert result == {"sha": "def456", "commit_url": "https://github.com/o/r/commit/1"}
    put = [call for call in calls if call[0] == "PUT"][0]
    assert put[1].endswith("/repos/owner/site/contents/src/content/testimonials.json")
    assert put[2]["branch"] == "main" and put[2]["sha"] == "abc123"
    assert put[3]["Authorization"] == "Bearer github_pat_test"

    with pytest.raises(content.HTTPException) as conflict:
        asyncio.run(store.write("src/content/testimonials.json", b"[]\n", "stale", "content: test"))
    assert conflict.value.status_code == 409


def test_content_store_is_disabled_on_vercel_without_a_token(monkeypatch):
    from app import content

    monkeypatch.delenv("GITHUB_CONTENT_TOKEN", raising=False)
    monkeypatch.setenv("GITHUB_CONTENT_REPO", "owner/site")
    monkeypatch.setenv("VERCEL", "1")
    store = content.content_store(Path("."))
    assert store.mode == "disabled"
    assert "GITHUB_CONTENT_TOKEN is not set" in store.message
    assert "GITHUB_CONTENT_REPO" not in " ".join(store.problems)


def test_content_store_names_an_invalid_repository_setting(monkeypatch):
    from app import content

    monkeypatch.setenv("GITHUB_CONTENT_TOKEN", "github_pat_test")
    monkeypatch.setenv("GITHUB_CONTENT_REPO", "Qordic Tech")
    monkeypatch.setenv("VERCEL", "1")
    store = content.content_store(Path("."))
    assert store.mode == "disabled"
    assert store.problems == [
        "Invalid: GITHUB_CONTENT_REPO must look like owner/repository, e.g. r68685658-cell/Qordic-Tech."
    ]
    assert "github_pat_test" not in store.message


@pytest.mark.parametrize(
    "value",
    [
        "r68685658-cell/Qordic-Tech",
        " https://github.com/r68685658-cell/Qordic-Tech ",
        "https://github.com/r68685658-cell/Qordic-Tech.git",
        "github.com/r68685658-cell/Qordic-Tech/",
    ],
)
def test_content_store_accepts_a_pasted_github_url(monkeypatch, value):
    from app import content

    monkeypatch.setenv("GITHUB_CONTENT_TOKEN", "github_pat_test")
    monkeypatch.setenv("GITHUB_CONTENT_REPO", value)
    monkeypatch.setenv("VERCEL", "1")
    store = content.content_store(Path("."))
    assert store.mode == "github"
    assert store.repo == "r68685658-cell/Qordic-Tech"
