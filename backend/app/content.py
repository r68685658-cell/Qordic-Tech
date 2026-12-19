"""Website content managed from the admin console.

Content lives as JSON files in the repository (src/content/*.json). Saving from the
admin console commits the file to GitHub, which triggers a Vercel redeploy, so every
change is prerendered, indexed and versioned like the rest of the site. No database
is involved, which matters on Vercel where the SQLite file is ephemeral.

Storage modes:
- github: GITHUB_CONTENT_TOKEN and GITHUB_CONTENT_REPO are set. Used in production.
- local:  no token and not running on Vercel. Writes straight into the working copy,
          so content can be edited and previewed with `npm run dev`, then committed.
- disabled: on Vercel without a token. Reading and saving explain what to configure.
"""


import base64
import hashlib
import json
import os
import re
import secrets
from datetime import date, datetime, timezone
from pathlib import Path
from typing import Annotated, Any, Callable, Literal

import httpx
from fastapi import APIRouter, Depends, File, Form, HTTPException, Request, UploadFile
from pydantic import BaseModel, Field, RootModel, ValidationError, field_validator, model_validator

GITHUB_API = "https://api.github.com"
MAX_IMAGE_BYTES = 4 * 1024 * 1024
UPLOAD_FOLDERS = {"blog", "portfolio", "testimonials", "general"}

SLUG_PATTERN = r"^[a-z0-9]+(?:-[a-z0-9]+)*$"
INTERNAL_PATH = re.compile(r"^/(?!/)[A-Za-z0-9\-._~/?#=&%+:@]*$")
IMAGE_PATH = re.compile(r"^/(?:assets|uploads)/[A-Za-z0-9._\-/]+\.(?:jpe?g|png|webp|gif|avif)$", re.I)
PHONE_PATTERN = re.compile(r"^\+?[\d\s\-()]{7,25}$")
EMAIL_PATTERN = re.compile(r"^[^\s@]+@[^\s@]+\.[^\s@]+$")


# ---------------------------------------------------------------------------
# Validation models. Content is validated before it is written, so a typo in the
# admin console can never produce a file that breaks the site build.
# ---------------------------------------------------------------------------


def _https_url(value: str) -> str:
    if not value.startswith("https://") or len(value) > 500 or any(ch.isspace() for ch in value):
        raise ValueError("Use a full https:// link.")
    return value


def _link(value: str | None) -> str | None:
    """An internal path (/contact) or an external https:// URL."""
    if not value:
        return None
    value = value.strip()
    if value.startswith("/"):
        if not INTERNAL_PATH.fullmatch(value):
            raise ValueError("Internal links must look like /contact or /services/seo-services.")
        return value
    return _https_url(value)


def _image(value: str | None) -> str | None:
    if not value:
        return None
    value = value.strip()
    if value.startswith("/"):
        if not IMAGE_PATH.fullmatch(value):
            raise ValueError("Images must be uploaded files (/uploads/...) or site assets (/assets/...).")
        return value
    return _https_url(value)


class StrictModel(BaseModel):
    model_config = {"extra": "forbid", "str_strip_whitespace": True}


def _unique(items: list[Any], attribute: str, label: str) -> None:
    seen: set[str] = set()
    for item in items:
        value = getattr(item, attribute)
        if value in seen:
            raise ValueError(f"Two entries use the same {label} '{value}'. Each must be unique.")
        seen.add(value)


class FaqItem(StrictModel):
    id: str = Field(min_length=1, max_length=40)
    question: str = Field(min_length=5, max_length=300)
    answer: str = Field(min_length=5, max_length=3000)


class FaqContent(StrictModel):
    faqPage: list[FaqItem] = Field(max_length=100)
    home: list[FaqItem] = Field(max_length=30)


class PostFaq(StrictModel):
    question: str = Field(min_length=5, max_length=300)
    answer: str = Field(min_length=5, max_length=3000)


class BlogBlock(StrictModel):
    type: Literal["p", "h2", "h3", "ul", "ol", "cta"]
    text: str | None = Field(default=None, max_length=6000)
    items: list[Annotated[str, Field(min_length=1, max_length=1000)]] | None = Field(default=None, max_length=60)
    label: str | None = Field(default=None, max_length=60)
    to: str | None = None

    @field_validator("to")
    @classmethod
    def valid_link(cls, value: str | None) -> str | None:
        return _link(value)

    @model_validator(mode="after")
    def complete(self) -> "BlogBlock":
        if self.type in {"ul", "ol"}:
            if not self.items:
                raise ValueError("A list needs at least one item.")
            self.text = self.label = self.to = None
        elif self.type == "cta":
            if not (self.text and self.label and self.to):
                raise ValueError("A call-to-action box needs text, a button label and a link.")
            self.items = None
        else:
            if not self.text:
                raise ValueError("Paragraphs and headings cannot be empty.")
            self.items = self.label = self.to = None
        return self


class BlogPost(StrictModel):
    slug: str = Field(pattern=SLUG_PATTERN, max_length=120)
    title: str = Field(min_length=5, max_length=200)
    metaTitle: str = Field(min_length=5, max_length=200)
    description: str = Field(min_length=20, max_length=320)
    excerpt: str = Field(min_length=10, max_length=600)
    category: str = Field(min_length=2, max_length=80)
    datePublished: date
    dateModified: date
    readingMinutes: int = Field(ge=1, le=120)
    image: str
    imageAlt: str = Field(min_length=3, max_length=300)
    relatedServices: list[Annotated[str, Field(pattern=SLUG_PATTERN)]] = Field(default_factory=list, max_length=6)
    body: list[BlogBlock] = Field(min_length=1, max_length=400)
    faqs: list[PostFaq] = Field(default_factory=list, max_length=20)
    # Market landing pages (/global/...) that list this article as a guide.
    markets: list[Annotated[str, Field(pattern=SLUG_PATTERN)]] | None = Field(default=None, max_length=10)

    @field_validator("image")
    @classmethod
    def valid_image(cls, value: str) -> str:
        result = _image(value)
        if not result:
            raise ValueError("A cover image is required.")
        return result

    @model_validator(mode="after")
    def dates_in_order(self) -> "BlogPost":
        if self.dateModified < self.datePublished:
            self.dateModified = self.datePublished
        return self


class BlogPostList(RootModel[list[BlogPost]]):
    @model_validator(mode="after")
    def unique_slugs(self) -> "BlogPostList":
        _unique(self.root, "slug", "URL slug")
        return self


class SocialLink(StrictModel):
    id: str = Field(min_length=1, max_length=40)
    platform: Literal[
        "instagram", "linkedin", "facebook", "youtube", "x", "tiktok",
        "github", "dribbble", "behance", "website",
    ]
    label: str = Field(default="", max_length=40)
    handle: str = Field(default="", max_length=80)
    url: str

    @field_validator("url")
    @classmethod
    def valid_url(cls, value: str) -> str:
        return _https_url(value.strip())


class BusinessContent(StrictModel):
    phone: str
    whatsapp: str = ""
    email: str = Field(default="", max_length=254)
    address: str = Field(default="", max_length=300)
    hours: str = Field(default="", max_length=200)
    footerTagline: str = Field(min_length=10, max_length=300)
    socialLinks: list[SocialLink] = Field(max_length=12)

    @field_validator("phone")
    @classmethod
    def valid_phone(cls, value: str) -> str:
        if not PHONE_PATTERN.fullmatch(value):
            raise ValueError("Enter the phone number with country code, e.g. +92 346 2641229.")
        return value

    @field_validator("whatsapp")
    @classmethod
    def valid_whatsapp(cls, value: str) -> str:
        if value and not PHONE_PATTERN.fullmatch(value):
            raise ValueError("Enter the WhatsApp number with country code, e.g. +92 346 2641229.")
        return value

    @field_validator("email")
    @classmethod
    def valid_email(cls, value: str) -> str:
        if value and not EMAIL_PATTERN.fullmatch(value):
            raise ValueError("Enter a valid email address.")
        return value


def _parse_moment(value: str | None) -> datetime | None:
    if not value:
        return None
    try:
        moment = datetime.fromisoformat(value.replace("Z", "+00:00"))
    except ValueError as error:
        raise ValueError("Use a valid date and time.") from error
    if moment.tzinfo is None:
        raise ValueError("Dates must include a timezone.")
    return moment


class Announcement(StrictModel):
    id: str = Field(min_length=1, max_length=40)
    enabled: bool = True
    label: str = Field(default="", max_length=24)
    message: str = Field(min_length=3, max_length=220)
    linkLabel: str = Field(default="", max_length=40)
    linkUrl: str | None = None
    tone: Literal["brand", "amber", "dark"] = "brand"
    startsAt: str | None = None
    endsAt: str | None = None
    dismissible: bool = True
    updatedAt: str = Field(default="", max_length=40)

    @field_validator("linkUrl")
    @classmethod
    def clean_link_url(cls, value: str | None) -> str | None:
        return _link(value)

    @model_validator(mode="after")
    def valid_window(self) -> "Announcement":
        starts, ends = _parse_moment(self.startsAt), _parse_moment(self.endsAt)
        if starts and ends and ends <= starts:
            raise ValueError("The end time must be after the start time.")
        if bool(self.linkLabel) != bool(self.linkUrl):
            raise ValueError("A link needs both a button label and a URL (or leave both empty).")
        return self


class AnnouncementList(RootModel[list[Announcement]]):
    root: list[Announcement] = Field(max_length=20)

    @model_validator(mode="after")
    def unique_ids(self) -> "AnnouncementList":
        _unique(self.root, "id", "id")
        return self


class Testimonial(StrictModel):
    id: str = Field(min_length=1, max_length=40)
    name: str = Field(min_length=2, max_length=80)
    role: str = Field(default="", max_length=80)
    company: str = Field(default="", max_length=100)
    quote: str = Field(min_length=10, max_length=1000)
    rating: int = Field(default=5, ge=0, le=5)
    photo: str | None = None
    published: bool = True

    @field_validator("photo")
    @classmethod
    def clean_photo(cls, value: str | None) -> str | None:
        return _image(value)


class TestimonialList(RootModel[list[Testimonial]]):
    root: list[Testimonial] = Field(max_length=60)

    @model_validator(mode="after")
    def unique_ids(self) -> "TestimonialList":
        _unique(self.root, "id", "id")
        return self


class PortfolioProject(StrictModel):
    id: str = Field(min_length=1, max_length=40)
    slug: str = Field(pattern=SLUG_PATTERN, max_length=120)
    title: str = Field(min_length=3, max_length=150)
    client: str = Field(default="", max_length=120)
    category: str = Field(default="", max_length=60)
    year: int | None = Field(default=None, ge=1990, le=2100)
    summary: str = Field(min_length=20, max_length=400)
    challenge: str = Field(default="", max_length=6000)
    solution: str = Field(default="", max_length=6000)
    results: list[Annotated[str, Field(min_length=2, max_length=200)]] = Field(default_factory=list, max_length=12)
    tags: list[Annotated[str, Field(min_length=1, max_length=40)]] = Field(default_factory=list, max_length=15)
    image: str | None = None
    imageAlt: str = Field(default="", max_length=300)
    liveUrl: str | None = None
    featured: bool = False
    published: bool = True

    @field_validator("image")
    @classmethod
    def clean_image(cls, value: str | None) -> str | None:
        return _image(value)

    @field_validator("liveUrl")
    @classmethod
    def valid_live_url(cls, value: str | None) -> str | None:
        return _https_url(value.strip()) if value else None


class PortfolioList(RootModel[list[PortfolioProject]]):
    root: list[PortfolioProject] = Field(max_length=100)

    @model_validator(mode="after")
    def unique_slugs(self) -> "PortfolioList":
        _unique(self.root, "slug", "URL slug")
        _unique(self.root, "id", "id")
        return self


COLLECTIONS: dict[str, tuple[str, type[BaseModel], str]] = {
    "blog-posts": ("src/content/blog-posts.json", BlogPostList, "published blog posts"),
    "blog-drafts": ("src/content/blog-drafts.json", BlogPostList, "blog drafts"),
    "faqs": ("src/content/faqs.json", FaqContent, "FAQs"),
    "business": ("src/content/business.json", BusinessContent, "business information"),
    "announcements": ("src/content/announcements.json", AnnouncementList, "announcements"),
    "testimonials": ("src/content/testimonials.json", TestimonialList, "testimonials"),
    "portfolio": ("src/content/portfolio.json", PortfolioList, "portfolio"),
}


def validate_collection(name: str, data: Any) -> Any:
    _, model, _ = COLLECTIONS[name]
    try:
        parsed = model.model_validate(data)
    except ValidationError as error:
        first = error.errors()[0]
        location = " > ".join(str(part) for part in first.get("loc", ()) if part != "root")
        message = str(first.get("msg", "Invalid value")).removeprefix("Value error, ")
        raise HTTPException(
            status_code=422,
            detail=f"{message}" + (f" (field: {location})" if location else ""),
        ) from error
    return parsed.model_dump(mode="json", exclude_none=True)


def serialize(data: Any) -> bytes:
    return (json.dumps(data, ensure_ascii=False, indent=2) + "\n").encode("utf-8")


def blob_sha(content: bytes) -> str:
    """The same version id git and GitHub use for a file's contents."""
    return hashlib.sha1(b"blob %d\0" % len(content) + content).hexdigest()


# ---------------------------------------------------------------------------
# Storage
# ---------------------------------------------------------------------------


class ContentStore:
    """Publishing is not set up: explains exactly which setting is missing."""

    mode = "disabled"

    def __init__(self, problems: list[str] | None = None) -> None:
        self.problems = problems or []

    @property
    def message(self) -> str:
        details = " ".join(self.problems)
        return f"{DISABLED_MESSAGE} {details}".strip()

    def describe(self) -> dict[str, Any]:
        return {"mode": self.mode, "writable": False, "message": self.message, "problems": self.problems}

    async def read(self, path: str) -> tuple[bytes, str | None]:
        raise HTTPException(status_code=503, detail=self.message)

    async def write(self, path: str, content: bytes, sha: str | None, message: str) -> dict[str, Any]:
        raise HTTPException(status_code=503, detail=self.message)


DISABLED_MESSAGE = (
    "Publishing is not configured. Add GITHUB_CONTENT_TOKEN (a fine-grained token with "
    "Contents: read and write on the website repository) and GITHUB_CONTENT_REPO "
    "(owner/repository) to the backend environment variables, then redeploy."
)

REPO_PATTERN = re.compile(r"[A-Za-z0-9_.-]+/[A-Za-z0-9_.-]+")


def normalize_repo(value: str) -> str:
    """Accepts owner/repo or a pasted GitHub URL such as https://github.com/owner/repo.git."""
    value = re.sub(r"^(?:https?://)?(?:www\.)?github\.com/", "", value.strip(), flags=re.I)
    value = value.strip("/")
    return value[:-4] if value.lower().endswith(".git") else value


class LocalStore(ContentStore):
    mode = "local"

    def __init__(self, root: Path) -> None:
        self.root = root.resolve()

    def describe(self) -> dict[str, Any]:
        return {
            "mode": self.mode,
            "writable": True,
            "message": "Local mode: changes are written to this computer's project files. Commit and push them to publish.",
        }

    def _path(self, path: str) -> Path:
        target = (self.root / path).resolve()
        if self.root not in target.parents:
            raise HTTPException(status_code=400, detail="Invalid content path.")
        return target

    async def read(self, path: str) -> tuple[bytes, str | None]:
        target = self._path(path)
        if not target.exists():
            return b"", None
        content = target.read_bytes()
        return content, blob_sha(content)

    async def write(self, path: str, content: bytes, sha: str | None, message: str) -> dict[str, Any]:
        target = self._path(path)
        current = target.read_bytes() if target.exists() else None
        current_sha = blob_sha(current) if current is not None else None
        if sha is not None and current_sha is not None and sha != current_sha:
            raise HTTPException(status_code=409, detail=CONFLICT_MESSAGE)
        target.parent.mkdir(parents=True, exist_ok=True)
        target.write_bytes(content)
        return {"sha": blob_sha(content), "commit_url": None}


CONFLICT_MESSAGE = (
    "This content was changed somewhere else since you opened it. "
    "Reload to get the latest version, then make your change again."
)


class GitHubStore(ContentStore):
    mode = "github"

    def __init__(self, token: str, repo: str, branch: str) -> None:
        self.token = token
        self.repo = repo
        self.branch = branch

    def describe(self) -> dict[str, Any]:
        return {
            "mode": self.mode,
            "writable": True,
            "repo": self.repo,
            "branch": self.branch,
            "message": "Changes are committed to GitHub and go live after the automatic redeploy (about 1-2 minutes).",
        }

    def _headers(self, accept: str = "application/vnd.github+json") -> dict[str, str]:
        return {
            "Authorization": f"Bearer {self.token}",
            "Accept": accept,
            "X-GitHub-Api-Version": "2022-11-28",
            "User-Agent": "qordic-admin-console",
        }

    def _url(self, path: str) -> str:
        return f"{GITHUB_API}/repos/{self.repo}/contents/{path}"

    @staticmethod
    def _raise_for(response: httpx.Response) -> None:
        if response.status_code in (401, 403):
            raise HTTPException(
                status_code=502,
                detail="GitHub rejected the publishing token. Check that it has not expired and has Contents: read and write on the repository.",
            )
        if response.status_code in (409, 422) and "sha" in response.text.lower():
            raise HTTPException(status_code=409, detail=CONFLICT_MESSAGE)
        if response.status_code == 409:
            raise HTTPException(status_code=409, detail=CONFLICT_MESSAGE)
        if not response.is_success:
            raise HTTPException(status_code=502, detail=f"GitHub returned an error (HTTP {response.status_code}).")

    async def read(self, path: str) -> tuple[bytes, str | None]:
        async with httpx.AsyncClient(timeout=20) as client:
            response = await client.get(self._url(path), params={"ref": self.branch}, headers=self._headers())
            if response.status_code == 404:
                return b"", None
            self._raise_for(response)
            payload = response.json()
            sha = payload.get("sha")
            if payload.get("encoding") == "base64" and payload.get("content"):
                return base64.b64decode(payload["content"]), sha
            # Files over 1 MB come back without inline content: fetch the raw bytes.
            raw = await client.get(
                self._url(path),
                params={"ref": self.branch},
                headers=self._headers("application/vnd.github.raw+json"),
            )
            self._raise_for(raw)
            return raw.content, sha

    async def write(self, path: str, content: bytes, sha: str | None, message: str) -> dict[str, Any]:
        body: dict[str, Any] = {
            "message": message,
            "content": base64.b64encode(content).decode(),
            "branch": self.branch,
        }
        if sha:
            body["sha"] = sha
        async with httpx.AsyncClient(timeout=30) as client:
            response = await client.put(self._url(path), json=body, headers=self._headers())
        self._raise_for(response)
        payload = response.json()
        return {
            "sha": payload.get("content", {}).get("sha"),
            "commit_url": payload.get("commit", {}).get("html_url"),
        }


def content_store(repo_root: Path) -> ContentStore:
    token = os.getenv("GITHUB_CONTENT_TOKEN", "").strip()
    raw_repo = os.getenv("GITHUB_CONTENT_REPO", "")
    repo = normalize_repo(raw_repo)
    branch = os.getenv("GITHUB_CONTENT_BRANCH", "main").strip() or "main"
    if token and REPO_PATTERN.fullmatch(repo):
        return GitHubStore(token, repo, branch)
    if os.getenv("VERCEL") != "1":
        return LocalStore(repo_root)
    # Name what is wrong (never the values), so the admin knows what to fix.
    problems = []
    if not token:
        problems.append("Missing: GITHUB_CONTENT_TOKEN is not set for this deployment.")
    if not raw_repo.strip():
        problems.append("Missing: GITHUB_CONTENT_REPO is not set for this deployment.")
    elif not REPO_PATTERN.fullmatch(repo):
        problems.append("Invalid: GITHUB_CONTENT_REPO must look like owner/repository, e.g. r68685658-cell/Qordic-Tech.")
    return ContentStore(problems)


# ---------------------------------------------------------------------------
# Image uploads
# ---------------------------------------------------------------------------


def image_extension(content: bytes) -> str | None:
    if content.startswith(b"\xff\xd8\xff"):
        return "jpg"
    if content.startswith(b"\x89PNG\r\n\x1a\n"):
        return "png"
    if content[:6] in (b"GIF87a", b"GIF89a"):
        return "gif"
    if content[:4] == b"RIFF" and content[8:12] == b"WEBP":
        return "webp"
    return None


def upload_name(original: str, extension: str) -> str:
    stem = re.sub(r"[^a-z0-9]+", "-", Path(original or "image").stem.lower()).strip("-")[:48] or "image"
    return f"{stem}-{secrets.token_hex(3)}.{extension}"


# ---------------------------------------------------------------------------
# Routes
# ---------------------------------------------------------------------------


class SaveBody(BaseModel):
    data: Any
    sha: str | None = Field(default=None, max_length=64)


def build_content_router(
    repo_root: Path,
    require_session: Callable[..., Any],
    require_same_origin: Callable[[Request], None],
) -> APIRouter:
    router = APIRouter(prefix="/api/admin/content")

    def known(name: str) -> tuple[str, type[BaseModel], str]:
        if name not in COLLECTIONS:
            raise HTTPException(status_code=404, detail="Unknown content type.")
        return COLLECTIONS[name]

    @router.get("/status")
    async def status(_: Annotated[str, Depends(require_session)]) -> dict[str, Any]:
        return content_store(repo_root).describe()

    @router.post("/upload", status_code=201)
    async def upload_image(
        request: Request,
        _: Annotated[str, Depends(require_session)],
        file: UploadFile = File(...),
        folder: str = Form("general"),
    ) -> dict[str, str]:
        require_same_origin(request)
        if folder not in UPLOAD_FOLDERS:
            raise HTTPException(status_code=400, detail="Unknown upload folder.")
        content = await file.read(MAX_IMAGE_BYTES + 1)
        if len(content) > MAX_IMAGE_BYTES:
            raise HTTPException(status_code=413, detail="Images must be 4 MB or smaller. Compress it and try again.")
        extension = image_extension(content)
        if not extension:
            raise HTTPException(status_code=415, detail="Upload a JPG, PNG, WebP or GIF image.")
        year = datetime.now(timezone.utc).year
        relative = f"uploads/{folder}/{year}/{upload_name(file.filename or '', extension)}"
        store = content_store(repo_root)
        await store.write(f"public/{relative}", content, None, f"content: upload image {relative}")
        return {"url": f"/{relative}"}

    @router.get("/{name}")
    async def read_collection(name: str, _: Annotated[str, Depends(require_session)]) -> dict[str, Any]:
        path, _model, _label = known(name)
        content, sha = await content_store(repo_root).read(path)
        try:
            data = json.loads(content.decode("utf-8")) if content else None
        except (UnicodeDecodeError, json.JSONDecodeError) as error:
            raise HTTPException(status_code=500, detail=f"{path} is not valid JSON.") from error
        return {"name": name, "data": data, "sha": sha}

    @router.put("/{name}")
    async def save_collection(
        name: str,
        body: SaveBody,
        request: Request,
        _: Annotated[str, Depends(require_session)],
    ) -> dict[str, Any]:
        require_same_origin(request)
        path, _model, label = known(name)
        clean = validate_collection(name, body.data)
        store = content_store(repo_root)
        result = await store.write(path, serialize(clean), body.sha, f"content: update {label} from the admin console")
        return {"name": name, "data": clean, "mode": store.mode, **result}

    return router
