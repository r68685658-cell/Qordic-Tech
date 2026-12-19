import { useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { ArrowLeft, LoaderCircle, LockKeyhole } from "lucide-react";
import { Button } from "../components/ui/Button.jsx";
import { Container } from "../components/ui/Container.jsx";
import { apiUrl } from "../lib/api.js";

export default function AdminLoginPage() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  // Only return to private admin pages, never to an arbitrary URL.
  const requestedNext = searchParams.get("next") || "";
  const next = /^\/admin\/[a-z0-9/-]*$/i.test(requestedNext) ? requestedNext : "/admin/content/blog";
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  async function submit(event) {
    event.preventDefault();
    setError("");
    setSubmitting(true);
    try {
      const response = await fetch(apiUrl("/api/admin/session/login"), {
        method: "POST",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });
      const result = await response.json().catch(() => ({}));
      if (!response.ok) {
        throw new Error(result.detail || "Unable to sign in. Please try again.");
      }
      if (next === "/admin/ai") window.location.assign(next);
      else navigate(next, { replace: true });
    } catch (loginError) {
      setError(loginError instanceof Error ? loginError.message : "Unable to sign in.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <main className="relative flex min-h-screen items-center overflow-hidden py-12">
      <div className="pointer-events-none absolute -left-32 top-12 size-96 rounded-full bg-violet-500/10 blur-3xl" />
      <Container className="relative">
        <section className="mx-auto w-full max-w-md rounded-3xl border border-line bg-surface/90 p-6 shadow-lift backdrop-blur sm:p-9">
          <Link className="inline-flex items-center gap-2 text-sm font-semibold text-muted hover:text-ink" to="/">
            <ArrowLeft size={16} aria-hidden="true" />
            Back to Qordic
          </Link>
          <div className="mt-9 flex size-12 items-center justify-center rounded-2xl bg-brand-gradient text-white shadow-card">
            <LockKeyhole size={22} aria-hidden="true" />
          </div>
          <p className="mt-6 text-xs font-bold uppercase tracking-[0.18em] text-violet-strong">
            Private access
          </p>
          <h1 className="mt-2 text-3xl font-extrabold tracking-tight text-ink">
            Admin sign in
          </h1>
          <p className="mt-3 text-sm text-muted">
            Sign in to manage website content, leads and performance.
          </p>
          <form className="mt-8 grid gap-5" onSubmit={submit}>
            <label className="grid gap-2 text-sm font-semibold text-ink">
              Admin email
              <input
                autoComplete="username"
                className="min-h-12 rounded-xl border border-line bg-surface px-4 text-ink outline-none focus:border-violet-strong focus:ring-2 focus:ring-violet-500/20"
                name="email"
                onChange={(event) => setEmail(event.target.value)}
                required
                type="email"
                value={email}
              />
            </label>
            <label className="grid gap-2 text-sm font-semibold text-ink">
              Password
              <input
                autoComplete="current-password"
                className="min-h-12 rounded-xl border border-line bg-surface px-4 text-ink outline-none focus:border-violet-strong focus:ring-2 focus:ring-violet-500/20"
                name="password"
                onChange={(event) => setPassword(event.target.value)}
                required
                type="password"
                value={password}
              />
            </label>
            {error && (
              <p className="rounded-xl border border-red-500/30 bg-red-500/10 px-4 py-3 text-sm font-medium text-danger" role="alert">
                {error}
              </p>
            )}
            <Button className="w-full" disabled={submitting} type="submit">
              {submitting && <LoaderCircle className="animate-spin" size={17} aria-hidden="true" />}
              {submitting ? "Signing in..." : "Sign in"}
            </Button>
          </form>
        </section>
      </Container>
    </main>
  );
}
