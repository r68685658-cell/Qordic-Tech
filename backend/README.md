# Qordic AI service

The React app calls this separate FastAPI service. It keeps provider credentials on the server, stores conversations and approved knowledge in SQLite, and uses provider-generated embeddings with cosine-similarity retrieval before asking an OpenAI-compatible chat-completions API for a streamed answer.

## Local setup (Windows PowerShell)

From the project root:

```powershell
py -m venv backend\.venv
backend\.venv\Scripts\python.exe -m pip install -r backend\requirements.txt
Copy-Item backend\.env.example backend\.env
```

Edit `backend\.env` and set:

- `QORDIC_ADMIN_PASSWORD`: a unique, long password for `/admin/ai`.
- `QORDIC_JWT_SECRET`: generate with `py -c "import secrets; print(secrets.token_urlsafe(48))"`.
- `GROQ_API_KEY` and `GROQ_MODEL`: server-side Groq chat credentials and model (`openai/gpt-oss-120b` is the default). The API key is never sent to or embedded in the frontend.
- `QORDIC_AI_API_KEY`: optional server-side OpenAI-compatible embedding provider key. Groq provides chat completions but not embeddings; without this embedding provider, chat still responds but cannot retrieve indexed company knowledge.
- `QORDIC_AI_BASE_URL`, `QORDIC_AI_CHAT_MODEL`, `QORDIC_AI_EMBEDDING_MODEL`: embedding provider endpoint and model identifiers, and fallback chat settings when Groq is not configured.
- `QORDIC_ALLOWED_ORIGINS`: exact frontend origins, comma-separated.

Never put provider or admin secrets in a `VITE_` variable. The root `.env.example` contains only the optional public API URL.

Start the API from the project root:

```powershell
backend\.venv\Scripts\python.exe -m uvicorn app.main:app --app-dir backend --reload --host 127.0.0.1 --port 8000
```

In another terminal, start Vite with `npm run dev`. Vite proxies `/api` and `/health` to `http://127.0.0.1:8000`; if the API uses another address, set `QORDIC_API_PROXY_TARGET` in the root `.env.local`. The frontend defaults to the same-origin `/api` path, including when deployed through Vercel Services. For a separately hosted backend, set `VITE_API_BASE_URL` to its HTTPS origin and allow the deployed frontend origin in `QORDIC_ALLOWED_ORIGINS`. Visit `/admin/ai` to sign in and manage the knowledge base.

## Knowledge and provider workflow

- On the first API start, the company information in `seed_knowledge.json` is copied into SQLite. When a provider key is configured, pending entries are embedded and indexed at startup.
- Admins can add/edit/delete knowledge, FAQs, and HTTPS website sources; upload PDF, DOCX, TXT, and Markdown files (10 MB maximum); and reindex entries. Editing the embedding provider/model invalidates and rebuilds the vector index.
- Only admin-entered or admin-approved material is retrieved. Visitor conversations are not indexed as company knowledge.
- Groq chat uses `https://api.groq.com/openai/v1` with `GROQ_MODEL`. The separate embedding provider supports OpenAI-compatible `/models` and `/embeddings` endpoints. Configure its base URL and model identifiers in the dashboard; configure keys only in the backend environment.
- Responses that could not be completed are surfaced as errors, not represented as AI answers. The widget shows online only after the backend can reach the configured provider.

## Project inquiry storage

The project scope estimator submits validated enquiries to `POST /api/inquiries`. Submissions are rate-limited and stored in the same SQLite database with the consent timestamp; the endpoint does not claim that an email has been sent. Admin authentication must be securely configured before the endpoint accepts personal information. A configured administrator can review records at `GET /api/admin/inquiries` and delete a record with `DELETE /api/admin/inquiries/{inquiry_id}`. These review and deletion endpoints require the signed admin bearer token. Protect the database file and restrict administrator credentials to authorized staff.

## Storage, privacy, and production

Locally, SQLite stores approved knowledge, vector embeddings, rate-limit counters, conversations, response feedback, and project inquiries in `backend/data/qordic-ai.sqlite3`. On Vercel, the default database directory is `/tmp` so the function can initialize on its writable filesystem; that storage is ephemeral and not shared across instances or deployments. Conversation records are automatically purged after `QORDIC_RETENTION_DAYS` (90 days by default); inquiry records are retained until an administrator deletes them. Do not invite visitors to submit sensitive personal, financial, or confidential information.

Use a managed persistent database before relying on production knowledge, conversation, or inquiry records. For multiple API replicas or larger workloads, migrate the repository layer to managed PostgreSQL with `pgvector` and a shared rate-limit store before scaling out. Put the API behind HTTPS, configure the exact production origin in `QORDIC_ALLOWED_ORIGINS`, keep secrets in the hosting provider's secret manager, and restrict access to `/admin/ai` at the deployment edge as an additional layer. Backend admin endpoints always independently validate the signed, expiring admin token.

The admin password is configured as an environment secret; there is no hardcoded default account. The admin token is held in browser session storage for up to eight hours. Review your jurisdiction's privacy and retention requirements before deployment.

## Performance dashboard

The private dashboard is available at `/admin` (redirects to `/admin/login`)
and `/admin/dashboard`. Configure these server-only backend variables:

- `ADMIN_EMAIL` and `ADMIN_PASSWORD`: the single dashboard administrator
  account. These are separate from the existing AI console credentials above.
- `ADMIN_SESSION_SECRET`: a unique random secret of at least 32 bytes. It
  signs dashboard session identifiers and encrypts stored Google refresh tokens.
- `GOOGLE_OAUTH_CLIENT_ID`, `GOOGLE_OAUTH_CLIENT_SECRET`, and
  `GOOGLE_OAUTH_REDIRECT_URL`: OAuth web-client settings. Use
  `https://qordictech.com/api/admin/google/callback` for production and the
  matching local callback URL during development.

In Google Cloud, configure the OAuth consent screen and create a Web
application OAuth client. Add the exact callback URL to its authorized redirect
URIs, enable the Search Console API, Analytics Data API, and Google Analytics
Admin API, and authorize only the account that should manage these reports.
The dashboard requests the read-only Search Console or Analytics scope when
each separate connection is started. OAuth account email is used to label the
connected account. Add all secrets only to backend environment variables; never
use `VITE_` variables for credentials or tokens.

Dashboard sessions use an HttpOnly, SameSite=Lax cookie, marked Secure on
HTTPS/Vercel. Login attempts are rate-limited. Backend dashboard and Google
report endpoints independently check that session. Successful public form
submissions record only the form type and timestamp for aggregate reporting;
form contact details and messages are not copied into that event table.

Important: on Vercel, the current SQLite database is ephemeral under `/tmp`
and not shared between function instances. Google tokens and
inquiry aggregates therefore are not reliable in production until this storage
is moved to a managed, persistent database and shared rate-limit storage. Do
not rely on production Google connections before that
migration.

## Website content console

Signed-in administrators manage website content at `/admin/content`: blog
articles (with drafts), the announcement bar (with start and end times), FAQs,
business contact details and social links, testimonials and portfolio case
studies. The same login also opens `/admin/dashboard` and `/admin/ai`.

Content is stored as JSON in `src/content/`, not in the database. Saving
validates the content (`backend/app/content.py`) and then:

- **Production (GitHub mode):** commits the file to GitHub through the Contents
  API. Vercel redeploys automatically, so the change is live in about 1-2
  minutes, prerendered, in the sitemap and versioned in git history. Set
  `GITHUB_CONTENT_TOKEN` (fine-grained token, this repository only,
  "Contents: Read and write"), `GITHUB_CONTENT_REPO` and optionally
  `GITHUB_CONTENT_BRANCH` in the Vercel backend environment.
- **Local mode:** without a token (and not on Vercel), saves are written to the
  files in this working copy. Run the API and `npm run dev`, edit in the
  console, then commit and push.

Each save sends the version it was loaded from; if the file changed in the
meantime the save is refused with a conflict rather than overwriting it.
Uploaded images (JPG, PNG, WebP or GIF, up to 4 MB, checked by file signature)
are stored under `public/uploads/`. Unpublished blog drafts live in
`src/content/blog-drafts.json`, which the public site never imports; note that
anyone who can read the repository can read them.

Admin sessions are signed, expiring cookies verified without the database, so
they keep working across Vercel instances. Changing `ADMIN_PASSWORD` or
`ADMIN_SESSION_SECRET` signs every session out.

## Tests

```powershell
backend\.venv\Scripts\python.exe -m pytest backend\tests -q
npm run build
```
