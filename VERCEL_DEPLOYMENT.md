# Vercel Services deployment

The repository root contains the Vite frontend (`package.json`, `index.html`,
`vite.config.js`, and `src/`). The FastAPI service is in `backend/`; its
application is exported from `backend/app/main.py` as `app`.

## Service routing

The root `vercel.json` defines two services:

- `app`: repository root `.`, Vite build command `npm run build`, output
  directory `dist`.
- `backend`: root `backend`, FastAPI entrypoint `app.main:app`.

Public rewrite order is significant. `/api` and `/api/...` go to `backend`;
the catch-all goes to `app`. The frontend build prerenders each React route to
`dist/<route>/index.html`; named route rewrites point to those files so refreshes
receive route-specific metadata and page content before React hydrates. Unknown
paths are not rewritten to the homepage and should remain 404s. The backend
receives the original `/api/...` path. Its existing routes already use the
`/api` prefix, so no additional prefix is added and paths do not become
`/api/api/...`.

Both services are public on their respective paths; there are no internal
service bindings. Admin API routes remain under `/api/admin/...` and enforce
the backend's existing authentication.

## Environment variables

Add these in Vercel Project Settings → Environment Variables, scoped to the
appropriate service and deployment environments:

**Frontend (`app`)**

- `VITE_EMAILJS_SERVICE_ID`
- `VITE_EMAILJS_TEMPLATE_ID`
- `VITE_EMAILJS_PUBLIC_KEY`
- `VITE_API_BASE_URL` is optional; the frontend defaults to the same-origin
  `/api` path. Only set it if using a backend hosted at a separate HTTPS origin.

EmailJS values are browser-facing public configuration. Do not put an EmailJS
private key or Gmail password in frontend variables.

**Backend (`backend`)**

- `QORDIC_ADMIN_PASSWORD` — unique, long administrator password.
- `QORDIC_JWT_SECRET` — unique random secret of at least 32 bytes.
- `GROQ_API_KEY` and `GROQ_MODEL` — server-only Groq chat credentials/model.
- `QORDIC_AI_API_KEY` — optional OpenAI-compatible embedding provider key.
  Without it, Groq chat still works but indexed company-knowledge retrieval is
  unavailable.
- `QORDIC_AI_BASE_URL`, `QORDIC_AI_CHAT_MODEL`, and
  `QORDIC_AI_EMBEDDING_MODEL` — optional provider settings.
- `QORDIC_ALLOWED_ORIGINS` — only needed for cross-origin browser requests;
  same-origin `/api` requests through Vercel do not require CORS.
- `ADMIN_EMAIL` and `ADMIN_PASSWORD` — the single admin dashboard login. Keep
  separate from the existing `/admin/ai` credentials.
- `ADMIN_SESSION_SECRET` — unique random server secret of at least 32 bytes,
  used to secure admin sessions and encrypt Google tokens.
- `GOOGLE_OAUTH_CLIENT_ID`, `GOOGLE_OAUTH_CLIENT_SECRET`, and
  `GOOGLE_OAUTH_REDIRECT_URL` — server-only Google OAuth settings. The
  production redirect URL must be exactly
  `https://qordictech.com/api/admin/google/callback`.

Keep all backend credentials in backend/server environment settings. Never
commit `.env.local`, `backend/.env`, API keys, passwords, or JWT secrets.

## Storage limitation

Locally, the backend stores data under `backend/data`. On Vercel, it defaults
to `/tmp` so SQLite can initialize on the function's writable filesystem.
Vercel's function filesystem is ephemeral and not shared across instances or
deployments, so migrate to a managed persistent database before relying on
production knowledge, conversations, or inquiries.

The new admin dashboard also stores session state, encrypted Google
refresh/access tokens, and aggregate successful-form events in this SQLite
database. Those features are not production-reliable on Vercel's ephemeral
`/tmp` storage. Configure a managed shared database and shared rate-limit
storage before enabling dashboard logins or connecting Google accounts.

## Admin dashboard Google setup

In Google Cloud Console, configure the OAuth consent screen and create a Web
application OAuth client. Add
`https://qordictech.com/api/admin/google/callback` as an authorized redirect
URI, and enable the Search Console API, Google Analytics Data API, and Google
Analytics Admin API. Configure the six admin/OAuth variables above in the
backend service settings only. After persistent storage is ready, sign in at
`/admin/login`, connect each Google product separately, and select the intended
Search Console property and GA4 property. Search Console clicks and GA4
sessions are deliberately displayed as different measures. Google property
access and API authorization must be verified with the owner's account; a
local build alone does not verify those integrations.

## Deploy and verify

1. Import the Git repository into Vercel and select **Services** as the project
   framework/configuration mode.
2. Keep the project root at `.` so the root `vercel.json` can define both
   services. Vercel uses the service roots in that file for each build.
3. Confirm `app` uses `npm run build` and `dist`, and `backend` uses
   `app.main:app` with dependencies from `backend/requirements.txt`.
4. Add the environment variables above to the appropriate service scopes.
5. Review the routing configuration and deploy only after confirming the
   service names, public paths, and security settings.
6. Verify `/`, `/about`, `/services`, and `/contact` return their own title,
   canonical URL, and rendered page content in the initial HTML. Confirm an
   unknown path returns 404, then verify `/api/health/live` returns JSON with
   `backend: "online"` and `provider_configured: true` without exposing
   credentials. Check `/api/health`, a real chat request, and the app/backend
   build and runtime logs.

This repository configuration has not been deployed to Vercel. A successful
local build does not verify the Vercel project settings or a live deployment.
