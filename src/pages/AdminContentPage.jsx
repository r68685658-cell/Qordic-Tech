import {
  BarChart3,
  Bot,
  BriefcaseBusiness,
  Building2,
  CircleAlert,
  CircleHelp,
  CloudUpload,
  ExternalLink,
  HardDrive,
  LoaderCircle,
  LogOut,
  Megaphone,
  MessageSquareQuote,
  Newspaper,
  ShieldCheck,
} from "lucide-react";
import { lazy, Suspense, useEffect, useState } from "react";
import { Link, NavLink, useLocation, useNavigate, useParams } from "react-router-dom";
import { ToastProvider } from "../components/admin/AdminUI.jsx";
import { adminRequest, confirmLeave } from "../lib/adminApi.js";

const BlogManager = lazy(() => import("../components/admin/BlogManager.jsx"));
const AnnouncementsManager = lazy(() => import("../components/admin/AnnouncementsManager.jsx"));
const FaqManager = lazy(() => import("../components/admin/FaqManager.jsx"));
const BusinessManager = lazy(() => import("../components/admin/BusinessManager.jsx"));
const TestimonialsManager = lazy(() => import("../components/admin/TestimonialsManager.jsx"));
const PortfolioManager = lazy(() => import("../components/admin/PortfolioManager.jsx"));

export const contentSections = [
  { slug: "blog", label: "Blog", icon: Newspaper, component: BlogManager },
  { slug: "announcements", label: "Announcement bar", icon: Megaphone, component: AnnouncementsManager },
  { slug: "faqs", label: "FAQs", icon: CircleHelp, component: FaqManager },
  { slug: "business", label: "Business info", icon: Building2, component: BusinessManager },
  { slug: "testimonials", label: "Testimonials", icon: MessageSquareQuote, component: TestimonialsManager },
  { slug: "portfolio", label: "Portfolio", icon: BriefcaseBusiness, component: PortfolioManager },
];

function PublishingStatus({ status }) {
  if (!status) return null;
  if (status.mode === "github") {
    return (
      <p className="admin-status admin-status-ok" title={status.message}>
        <CloudUpload size={15} aria-hidden="true" />
        <span>Publishing to GitHub · {status.branch}</span>
      </p>
    );
  }
  if (status.mode === "local") {
    return (
      <p className="admin-status admin-status-local" title={status.message}>
        <HardDrive size={15} aria-hidden="true" />
        <span>Local mode</span>
      </p>
    );
  }
  return (
    <p className="admin-status admin-status-off" title={status.message}>
      <CircleAlert size={15} aria-hidden="true" />
      <span>Publishing not set up</span>
    </p>
  );
}

function PublishingSetup({ status }) {
  return (
    <section className="admin-card max-w-3xl" role="alert">
      <p className="flex items-center gap-2 text-lg font-bold text-ink">
        <CircleAlert className="shrink-0 text-danger" size={20} aria-hidden="true" />
        Publishing is not set up yet
      </p>
      <p className="mt-2 text-sm text-muted">
        Content is saved to the website's GitHub repository, so the backend needs a GitHub token. This deployment reports:
      </p>
      <ul className="mt-3 grid gap-2">
        {(status.problems?.length ? status.problems : [status.message]).map((problem) => (
          <li className="rounded-xl border border-red-500/30 bg-red-500/10 px-4 py-2.5 text-sm font-semibold text-danger" key={problem}>
            {problem}
          </li>
        ))}
      </ul>
      <ol className="mt-5 list-decimal space-y-2 pl-5 text-sm text-muted">
        <li>
          In Vercel, open the project's <b className="text-ink">Settings → Environment Variables</b> and add{" "}
          <code>GITHUB_CONTENT_TOKEN</code> (your GitHub fine-grained token) and <code>GITHUB_CONTENT_REPO</code>{" "}
          (<code>owner/repository</code>), with the <b className="text-ink">Production</b> environment ticked.
        </li>
        <li>
          Open <b className="text-ink">Deployments</b>, choose the latest one, then <b className="text-ink">⋯ → Redeploy</b>.
          New variables only reach deployments made after they were added.
        </li>
        <li>Reload this page. The badge at the top turns green: “Publishing to GitHub”.</li>
      </ol>
    </section>
  );
}

export default function AdminContentPage() {
  const { section } = useParams();
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const [session, setSession] = useState(null);
  const [status, setStatus] = useState(null);
  const current = contentSections.find((item) => item.slug === section);

  useEffect(() => {
    let cancelled = false;
    adminRequest("/api/admin/session")
      .then((result) => {
        if (cancelled) return;
        setSession(result);
        adminRequest("/api/admin/content/status").then(setStatus).catch(() => {});
      })
      .catch(() => {
        if (!cancelled) navigate(`/admin/login?next=${encodeURIComponent(pathname)}`, { replace: true });
      });
    return () => {
      cancelled = true;
    };
    // The session is checked once per visit to the console, not on every section change.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (session && !current) navigate("/admin/content/blog", { replace: true });
  }, [session, current, navigate]);

  async function logout() {
    if (!confirmLeave()) return;
    await adminRequest("/api/admin/session/logout", { method: "POST" }).catch(() => {});
    navigate("/admin/login", { replace: true });
  }

  if (!session || !current) {
    return (
      <main className="flex min-h-screen items-center justify-center text-muted">
        <h1 className="sr-only">Website content</h1>
        <LoaderCircle className="animate-spin" size={26} aria-label="Loading admin console" />
      </main>
    );
  }

  const Manager = current.component;

  return (
    <ToastProvider>
      <div className="admin-console">
        <header className="admin-topbar">
          <Link className="flex items-center gap-3" to="/admin/content/blog">
            <span className="flex size-10 items-center justify-center rounded-xl bg-brand-gradient text-white">
              <ShieldCheck size={20} aria-hidden="true" />
            </span>
            <span>
              <span className="block text-sm font-extrabold text-ink">Qordic Admin</span>
              <span className="block text-xs text-muted">{session.email}</span>
            </span>
          </Link>
          <div className="flex items-center gap-2">
            <PublishingStatus status={status} />
            <a className="admin-button admin-button-ghost hidden sm:inline-flex" href="/" rel="noopener noreferrer" target="_blank">
              <ExternalLink size={15} aria-hidden="true" /> View site
            </a>
            <button className="admin-button admin-button-ghost" onClick={logout} type="button">
              <LogOut size={15} aria-hidden="true" /> <span className="hidden sm:inline">Log out</span>
            </button>
          </div>
        </header>

        <div className="admin-layout">
          <nav aria-label="Admin sections" className="admin-sidebar">
            <p className="admin-sidebar-title">Website content</p>
            {contentSections.map((item) => (
              <NavLink
                className={({ isActive }) => `admin-nav-link ${isActive ? "is-active" : ""}`}
                key={item.slug}
                onClick={(event) => {
                  if (!confirmLeave()) event.preventDefault();
                }}
                to={`/admin/content/${item.slug}`}
              >
                <item.icon size={17} aria-hidden="true" />
                {item.label}
              </NavLink>
            ))}
            <p className="admin-sidebar-title mt-5">Insights & tools</p>
            <Link className="admin-nav-link" to="/admin/dashboard">
              <BarChart3 size={17} aria-hidden="true" /> Analytics & leads
            </Link>
            <a className="admin-nav-link" href="/admin/ai">
              <Bot size={17} aria-hidden="true" /> AI chatbot
            </a>
          </nav>

          <main className="admin-main" id="main">
            {status?.mode === "disabled" ? (
              <PublishingSetup status={status} />
            ) : (
              <Suspense
                fallback={
                  <div className="flex min-h-[40vh] items-center justify-center text-muted">
                    <LoaderCircle className="animate-spin" size={24} aria-label="Loading section" />
                  </div>
                }
              >
                <Manager key={current.slug} />
              </Suspense>
            )}
          </main>
        </div>
      </div>
    </ToastProvider>
  );
}
