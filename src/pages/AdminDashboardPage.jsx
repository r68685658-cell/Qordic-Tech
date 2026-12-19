import { startTransition, useCallback, useEffect, useMemo, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import {
  Activity,
  ArrowUpRight,
  BarChart3,
  CheckCircle2,
  CircleAlert,
  FileText,
  Globe2,
  LoaderCircle,
  LogOut,
  RefreshCw,
  Search,
  ShieldCheck,
  Users,
} from "lucide-react";
import { Button } from "../components/ui/Button.jsx";
import { Container } from "../components/ui/Container.jsx";
import { apiUrl } from "../lib/api.js";

async function requestJson(path, options = {}) {
  const response = await fetch(apiUrl(path), {
    credentials: "include",
    ...options,
    headers: {
      ...(options.body ? { "Content-Type": "application/json" } : {}),
      ...options.headers,
    },
  });
  const result = await response.json().catch(() => ({}));
  if (!response.ok) {
    const error = new Error(result.detail || "The dashboard request failed.");
    error.status = response.status;
    throw error;
  }
  return result;
}

function isoDate(date) {
  return date.toISOString().slice(0, 10);
}

function recentRange(days) {
  const end = new Date();
  const start = new Date(end);
  start.setDate(start.getDate() - days + 1);
  return { start: isoDate(start), end: isoDate(end) };
}

function formatNumber(value, digits = 0) {
  if (value === null || value === undefined || !Number.isFinite(Number(value))) return "—";
  return Number(value).toLocaleString(undefined, {
    maximumFractionDigits: digits,
    minimumFractionDigits: digits,
  });
}

function formatPercent(value) {
  return value === null || value === undefined ? "—" : `${(Number(value) * 100).toFixed(2)}%`;
}

function formatUpdated(value) {
  if (!value) return "Not updated yet";
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? value : date.toLocaleString();
}

function MetricCard({ label, value, note, icon: Icon }) {
  return (
    <article className="rounded-2xl border border-line bg-surface p-5 shadow-card">
      <div className="flex items-start justify-between gap-3">
        <p className="text-sm font-semibold text-muted">{label}</p>
        <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-violet/10 text-violet-strong">
          <Icon size={19} aria-hidden="true" />
        </span>
      </div>
      <p className="mt-4 text-3xl font-extrabold tracking-tight text-ink">{value}</p>
      {note && <p className="mt-1 text-xs text-muted">{note}</p>}
    </article>
  );
}

function Panel({ title, description, children, action }) {
  return (
    <section className="rounded-2xl border border-line bg-surface p-5 shadow-card sm:p-6">
      <div className="mb-5 flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2 className="text-lg font-bold text-ink">{title}</h2>
          {description && <p className="mt-1 text-sm text-muted">{description}</p>}
        </div>
        {action}
      </div>
      {children}
    </section>
  );
}

function DataTable({ columns, rows, emptyText }) {
  if (!rows?.length) {
    return <p className="rounded-xl bg-surface-soft px-4 py-6 text-center text-sm text-muted">{emptyText}</p>;
  }
  return (
    <div className="overflow-x-auto">
      <table className="w-full min-w-[520px] border-collapse text-left text-sm">
        <thead>
          <tr className="border-b border-line text-xs uppercase tracking-wide text-muted">
            {columns.map((column) => <th className="px-3 py-3 font-semibold" key={column.key}>{column.label}</th>)}
          </tr>
        </thead>
        <tbody>
          {rows.map((row, index) => (
            <tr className="border-b border-line/70 last:border-0" key={`${row[columns[0].key] || "row"}-${index}`}>
              {columns.map((column) => (
                <td className="max-w-[360px] truncate px-3 py-3 text-ink" key={column.key}>
                  {column.render ? column.render(row[column.key], row) : (row[column.key] || "—")}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function TrendChart({ rows, valueKey, color = "#2563eb", label }) {
  if (!rows?.length) {
    return <p className="rounded-xl bg-surface-soft px-4 py-8 text-center text-sm text-muted">No data for this date range.</p>;
  }
  const values = rows.map((row) => Number(row[valueKey] || 0));
  const max = Math.max(...values, 1);
  const points = values.map((value, index) => {
    const x = rows.length === 1 ? 50 : (index / (rows.length - 1)) * 100;
    const y = 90 - (value / max) * 78;
    return `${x},${y}`;
  }).join(" ");
  return (
    <div>
      <svg className="h-52 w-full overflow-visible" viewBox="0 0 100 100" preserveAspectRatio="none" role="img" aria-label={`${label} over time`}>
        <defs>
          <linearGradient id={`gradient-${valueKey}`} x1="0" x2="0" y1="0" y2="1">
            <stop offset="0%" stopColor={color} stopOpacity=".22" />
            <stop offset="100%" stopColor={color} stopOpacity="0" />
          </linearGradient>
        </defs>
        <polygon points={`0,100 ${points} 100,100`} fill={`url(#gradient-${valueKey})`} />
        <polyline points={points} fill="none" stroke={color} strokeWidth="1.5" vectorEffect="non-scaling-stroke" />
      </svg>
      <div className="mt-2 flex justify-between text-xs text-muted">
        <span>{rows[0]?.date || ""}</span>
        <span>{rows[rows.length - 1]?.date || ""}</span>
      </div>
    </div>
  );
}

function GoogleConnectionCard({
  provider,
  title,
  icon: Icon,
  status,
  properties,
  reportError,
  onConnect,
  onPropertyChange,
}) {
  const isSearch = provider === "search-console";
  const propertyLabel = isSearch ? "Search Console property" : "GA4 property";
  return (
    <Panel
      title={title}
      description={status?.connected
        ? `Connected as ${status.account_email}`
        : "Connect an authorized Google account to load real reporting data."}
      action={(
        <span className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-bold ${status?.connected ? "bg-emerald-500/10 text-emerald-700" : "bg-surface-soft text-muted"}`}>
          {status?.connected ? <CheckCircle2 size={14} /> : <CircleAlert size={14} />}
          {status?.connected ? "Connected" : "Not connected"}
        </span>
      )}
    >
      <div className="flex flex-col gap-4">
        {!status?.connected ? (
          <div className="rounded-xl bg-surface-soft p-4">
            <p className="text-sm text-muted">
              {status?.oauth_configured === false
                ? "Google OAuth is not configured in the server environment yet."
                : "Only actual data returned by Google will appear here."}
            </p>
            <Button
              className="mt-4"
              disabled={!status?.oauth_configured}
              onClick={() => onConnect(provider)}
              size="small"
            >
              <Icon size={17} aria-hidden="true" />
              Connect {isSearch ? "Google Search Console" : "Google Analytics 4"}
            </Button>
          </div>
        ) : (
          <label className="grid gap-2 text-sm font-semibold text-ink">
            {propertyLabel}
            <select
              className="min-h-12 rounded-xl border border-line bg-surface px-3 text-ink outline-none focus:border-violet-strong focus:ring-2 focus:ring-violet/20"
              onChange={(event) => onPropertyChange(provider, event.target.value)}
              value={status.property_id || ""}
            >
              <option value="">Select a property</option>
              {properties.map((property) => (
                <option key={property.property_id} value={property.property_id}>
                  {property.label}{property.account ? ` — ${property.account}` : ""}
                </option>
              ))}
            </select>
          </label>
        )}
        {reportError && <p className="text-sm font-medium text-danger" role="alert">{reportError}</p>}
        <p className="text-xs text-muted">Last successful update: {formatUpdated(status?.last_successful_update)}</p>
      </div>
    </Panel>
  );
}

export default function AdminDashboardPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const initialRange = useMemo(() => recentRange(28), []);
  const [session, setSession] = useState(null);
  const [summary, setSummary] = useState(null);
  const [googleStatus, setGoogleStatus] = useState(null);
  const [properties, setProperties] = useState({ "search-console": [], analytics: [] });
  const [searchReport, setSearchReport] = useState(null);
  const [analyticsReport, setAnalyticsReport] = useState(null);
  const [sitemaps, setSitemaps] = useState([]);
  const [inspectionUrl, setInspectionUrl] = useState("https://qordictech.com/");
  const [inspectionResult, setInspectionResult] = useState(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [dashboardError, setDashboardError] = useState("");
  const [searchError, setSearchError] = useState("");
  const [analyticsError, setAnalyticsError] = useState("");
  const [range, setRange] = useState("28");
  const [customRange, setCustomRange] = useState(initialRange);
  const [reportVersion, setReportVersion] = useState(0);

  const activeRange = useMemo(
    () => range === "custom" ? customRange : recentRange(Number(range)),
    [range, customRange],
  );

  const loadDashboard = useCallback(async (isRefresh = false) => {
    isRefresh ? setRefreshing(true) : setLoading(true);
    setDashboardError("");
    try {
      const currentSession = await requestJson("/api/admin/session");
      const [nextSummary, nextStatus] = await Promise.all([
        requestJson("/api/admin/dashboard/summary"),
        requestJson("/api/admin/google/status"),
      ]);
      startTransition(() => {
        setSession(currentSession);
        setSummary(nextSummary);
        setGoogleStatus(nextStatus);
      });
      const nextProperties = { "search-console": [], analytics: [] };
      await Promise.all(Object.entries(nextStatus)
        .filter(([key, status]) => key !== "oauth_configured" && status.connected)
        .map(async ([provider]) => {
          try {
            const result = await requestJson(`/api/admin/google/${provider}/properties`);
            nextProperties[provider] = result.properties || [];
          } catch (error) {
            if (provider === "search-console") setSearchError(error.message);
            else setAnalyticsError(error.message);
          }
        }));
      startTransition(() => {
        setProperties(nextProperties);
        setReportVersion((version) => version + 1);
      });
    } catch (error) {
      if (error.status === 401) {
        navigate("/admin/login", { replace: true });
        return;
      }
      setDashboardError(error.message || "Unable to load the dashboard.");
    } finally {
      startTransition(() => {
        setLoading(false);
        setRefreshing(false);
      });
    }
  }, [navigate]);

  useEffect(() => {
    loadDashboard();
  }, [loadDashboard]);

  useEffect(() => {
    if (!googleStatus) return;
    const params = new URLSearchParams(location.search);
    const result = params.get("google");
    if (result) {
      if (result.endsWith("-connected")) {
        setSearchError("");
        setAnalyticsError("");
      } else {
        const message = `Google connection status: ${result.replaceAll("-", " ")}.`;
        if (result.startsWith("search-console")) setSearchError(message);
        else if (result.startsWith("analytics")) setAnalyticsError(message);
      }
      loadDashboard(true);
      navigate("/admin/dashboard", { replace: true });
    }
  }, [location.search, googleStatus, loadDashboard, navigate]);

  useEffect(() => {
    if (!googleStatus || !activeRange.start || !activeRange.end) return undefined;
    let active = true;
    const query = new URLSearchParams({ start_date: activeRange.start, end_date: activeRange.end }).toString();

    async function loadReports() {
      const sc = googleStatus["search-console"];
      const ga = googleStatus.analytics;
      if (sc?.connected && sc.property_id) {
        setSearchError("");
        try {
          const report = await requestJson(`/api/admin/google/search-console/report?${query}`);
          if (active) setSearchReport(report);
        } catch (error) {
          if (active) setSearchError(error.message);
        }
        try {
          const sitemapResult = await requestJson("/api/admin/google/search-console/sitemaps");
          if (active) setSitemaps(sitemapResult.sitemaps || []);
        } catch (error) {
          if (active) setSearchError((current) => current || error.message);
        }
      } else {
        setSearchReport(null);
        setSitemaps([]);
      }
      if (ga?.connected && ga.property_id) {
        setAnalyticsError("");
        try {
          const report = await requestJson(`/api/admin/google/analytics/report?${query}`);
          if (active) setAnalyticsReport(report);
        } catch (error) {
          if (active) setAnalyticsError(error.message);
        }
      } else {
        setAnalyticsReport(null);
      }
    }

    loadReports();
    return () => { active = false; };
  }, [googleStatus, activeRange, reportVersion]);

  async function changeProperty(provider, propertyId) {
    if (!propertyId) return;
    try {
      await requestJson(`/api/admin/google/${provider}/property`, {
        method: "POST",
        body: JSON.stringify({ property_id: propertyId }),
      });
      setGoogleStatus((current) => ({
        ...current,
        [provider]: {
          ...current[provider],
          property_id: propertyId,
          property_label: properties[provider].find((item) => item.property_id === propertyId)?.label || "",
        },
      }));
      setReportVersion((version) => version + 1);
    } catch (error) {
      if (provider === "search-console") setSearchError(error.message);
      else setAnalyticsError(error.message);
    }
  }

  function connect(provider) {
    window.location.assign(apiUrl(`/api/admin/google/${provider}/connect`));
  }

  async function logout() {
    try {
      await requestJson("/api/admin/session/logout", { method: "POST" });
    } finally {
      navigate("/admin/login", { replace: true });
    }
  }

  async function inspectUrl(event) {
    event.preventDefault();
    setSearchError("");
    setInspectionResult(null);
    try {
      const result = await requestJson("/api/admin/google/search-console/inspect", {
        method: "POST",
        body: JSON.stringify({ url: inspectionUrl }),
      });
      setInspectionResult(result);
    } catch (error) {
      setSearchError(error.message);
    }
  }

  if (loading) {
    return (
      <main className="flex min-h-screen items-center justify-center text-muted">
        <h1 className="sr-only">Admin dashboard</h1>
        <LoaderCircle className="animate-spin" size={26} aria-label="Loading admin dashboard" />
      </main>
    );
  }

  const searchMetrics = searchReport?.metrics;
  const analyticsMetrics = analyticsReport?.metrics;

  return (
    <main className="min-h-screen pb-16">
      <header className="border-b border-line bg-surface/85 backdrop-blur">
        <Container className="flex min-h-20 flex-wrap items-center justify-between gap-4 py-3">
          <Link className="flex items-center gap-3" to="/">
            <span className="flex size-10 items-center justify-center rounded-xl bg-brand-gradient text-white">
              <ShieldCheck size={20} aria-hidden="true" />
            </span>
            <span>
              <span className="block text-sm font-extrabold text-ink">Qordic Admin</span>
              <span className="block text-xs text-muted">{session?.email || "Private dashboard"}</span>
            </span>
          </Link>
          <div className="flex flex-wrap items-center gap-2">
            <Button size="small" to="/admin/content/blog">
              <FileText size={16} aria-hidden="true" />
              Website content
            </Button>
            <label className="sr-only" htmlFor="date-range">Report date range</label>
            <select
              className="min-h-11 rounded-full border border-line bg-surface px-4 text-sm font-semibold text-ink"
              id="date-range"
              onChange={(event) => setRange(event.target.value)}
              value={range}
            >
              <option value="7">Last 7 days</option>
              <option value="28">Last 28 days</option>
              <option value="90">Last 3 months</option>
              <option value="180">Last 6 months</option>
              <option value="custom">Custom range</option>
            </select>
            <Button onClick={() => loadDashboard(true)} size="small" variant="secondary">
              <RefreshCw className={refreshing ? "animate-spin" : ""} size={16} aria-hidden="true" />
              Refresh
            </Button>
            <Button onClick={logout} size="small" variant="quiet">
              <LogOut size={16} aria-hidden="true" />
              Log out
            </Button>
          </div>
        </Container>
      </header>

      <Container className="pt-8">
        <div className="mb-7 flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.18em] text-violet-strong">Performance overview</p>
            <h1 className="mt-2 text-3xl font-extrabold tracking-tight text-ink sm:text-4xl">Website intelligence</h1>
            <p className="mt-2 text-sm text-muted">Google Search Console clicks and GA4 sessions are reported separately.</p>
          </div>
          {range === "custom" && (
            <div className="flex flex-wrap items-end gap-3">
              <label className="grid gap-1 text-xs font-semibold text-muted">Start date
                <input className="min-h-10 rounded-lg border border-line bg-surface px-3 text-ink" type="date" value={customRange.start} onChange={(event) => setCustomRange((current) => ({ ...current, start: event.target.value }))} />
              </label>
              <label className="grid gap-1 text-xs font-semibold text-muted">End date
                <input className="min-h-10 rounded-lg border border-line bg-surface px-3 text-ink" type="date" value={customRange.end} onChange={(event) => setCustomRange((current) => ({ ...current, end: event.target.value }))} />
              </label>
            </div>
          )}
        </div>

        {dashboardError && (
          <p className="mb-5 rounded-xl border border-red-500/30 bg-red-500/10 px-4 py-3 text-sm text-danger" role="alert">
            {dashboardError}
          </p>
        )}

        <section className="mb-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4" aria-label="Lead overview">
          <MetricCard icon={Activity} label="Successful submissions · 30 days" value={formatNumber(summary?.successful_form_submissions_30_days)} note="Counted only after a form send succeeds." />
          <MetricCard icon={Users} label="Stored project inquiries" value={formatNumber(summary?.project_inquiries_total)} note="Legacy database records only; new forms are not stored." />
          <MetricCard icon={Search} label="Search Console clicks" value={formatNumber(searchMetrics?.clicks)} note="Google Search clicks in selected range." />
          <MetricCard icon={BarChart3} label="GA4 sessions" value={formatNumber(analyticsMetrics?.sessions)} note="Analytics sessions, not Search Console clicks." />
        </section>

        <div className="mb-8 grid gap-4 lg:grid-cols-2">
          <GoogleConnectionCard
            icon={Search}
            onConnect={connect}
            onPropertyChange={changeProperty}
            properties={properties["search-console"]}
            provider="search-console"
            reportError={searchError}
            status={googleStatus?.["search-console"]}
            title="Google Search Console"
          />
          <GoogleConnectionCard
            icon={BarChart3}
            onConnect={connect}
            onPropertyChange={changeProperty}
            properties={properties.analytics}
            provider="analytics"
            reportError={analyticsError}
            status={googleStatus?.analytics}
            title="Google Analytics 4"
          />
        </div>

        <div className="mb-8 grid gap-4 lg:grid-cols-2">
          <Panel title="Search performance" description={searchReport?.property || "Connect Search Console and select a verified property."}>
            {searchReport ? (
              <>
                {!searchReport.has_data && <p className="mb-3 text-sm text-muted">Google returned no data for this date range.</p>}
                <div className="mb-4 grid grid-cols-2 gap-3">
                  <MetricCard icon={Search} label="Clicks" value={formatNumber(searchMetrics?.clicks)} />
                  <MetricCard icon={Globe2} label="Impressions" value={formatNumber(searchMetrics?.impressions)} />
                  <MetricCard icon={Activity} label="Average CTR" value={formatPercent(searchMetrics?.ctr)} />
                  <MetricCard icon={BarChart3} label="Average position" value={formatNumber(searchMetrics?.average_position, 1)} />
                </div>
                <TrendChart label="Search clicks" rows={searchReport.performance} valueKey="clicks" />
                <p className="mt-3 text-xs text-muted">Last successful update: {formatUpdated(searchReport.last_successful_update)}</p>
              </>
            ) : (
              <p className="rounded-xl bg-surface-soft px-4 py-8 text-center text-sm text-muted">
                {googleStatus?.["search-console"]?.connected
                  ? "Select a Search Console property to load real data."
                  : "No Search Console data is shown until an account is connected."}
              </p>
            )}
          </Panel>
          <Panel title="Website traffic" description={analyticsReport?.property_label || "Connect GA4 and select the correct property."}>
            {analyticsReport ? (
              <>
                {!analyticsReport.has_data && <p className="mb-3 text-sm text-muted">Google returned no data for this date range.</p>}
                <div className="mb-4 grid grid-cols-2 gap-3">
                  <MetricCard icon={Users} label="Active users" value={formatNumber(analyticsMetrics?.active_users)} />
                  <MetricCard icon={Users} label="Total users" value={formatNumber(analyticsMetrics?.total_users)} />
                  <MetricCard icon={Activity} label="Sessions" value={formatNumber(analyticsMetrics?.sessions)} />
                  <MetricCard icon={BarChart3} label="Page views" value={formatNumber(analyticsMetrics?.page_views)} />
                  <MetricCard icon={Search} label="Organic Search sessions" value={formatNumber(analyticsMetrics?.organic_sessions)} />
                  <MetricCard icon={Activity} label="Engagement rate" value={formatPercent(analyticsMetrics?.engagement_rate)} />
                </div>
                <TrendChart color="#0891b2" label="GA4 sessions" rows={analyticsReport.trend} valueKey="sessions" />
                <p className="mt-3 text-xs text-muted">Last successful update: {formatUpdated(analyticsReport.last_successful_update)}</p>
              </>
            ) : (
              <p className="rounded-xl bg-surface-soft px-4 py-8 text-center text-sm text-muted">
                {googleStatus?.analytics?.connected
                  ? "Select a GA4 property to load real data."
                  : "No GA4 data is shown until an account is connected."}
              </p>
            )}
          </Panel>
        </div>

        <div className="mb-8 grid gap-4">
          <Panel title="Top search queries" description="Queries and metrics returned by Search Console for the selected range.">
            <DataTable
              columns={[
                { key: "query", label: "Query" },
                { key: "clicks", label: "Clicks", render: (value) => formatNumber(value) },
                { key: "impressions", label: "Impressions", render: (value) => formatNumber(value) },
                { key: "ctr", label: "CTR", render: (value) => formatPercent(value) },
                { key: "position", label: "Position", render: (value) => formatNumber(value, 1) },
              ]}
              emptyText="Connect Search Console and select a property to see actual queries."
              rows={searchReport?.top_queries}
            />
          </Panel>
          <Panel title="Top Search Console pages" description="Pages receiving clicks from Google Search.">
            <DataTable
              columns={[
                { key: "page", label: "Page" },
                { key: "clicks", label: "Clicks", render: (value) => formatNumber(value) },
                { key: "impressions", label: "Impressions", render: (value) => formatNumber(value) },
                { key: "position", label: "Position", render: (value) => formatNumber(value, 1) },
              ]}
              emptyText="Connect Search Console and select a property to see top pages."
              rows={searchReport?.top_pages}
            />
          </Panel>
          <Panel title="Top GA4 landing pages" description="Landing pages and sessions reported by Google Analytics 4.">
            <DataTable
              columns={[
                { key: "landingPagePlusQueryString", label: "Landing page" },
                { key: "sessions", label: "Sessions", render: (value) => formatNumber(value) },
                { key: "activeUsers", label: "Active users", render: (value) => formatNumber(value) },
              ]}
              emptyText="Connect GA4 and select a property to see landing pages."
              rows={analyticsReport?.landing_pages}
            />
          </Panel>
        </div>

        <div className="mb-8 grid gap-4 lg:grid-cols-2">
          <Panel title="Search Console property & sitemap" description={searchReport?.property || "Property and sitemap details are available after connection."}>
            {sitemaps.length ? (
              <DataTable
                columns={[
                  { key: "path", label: "Sitemap URL" },
                  { key: "last_submitted", label: "Last submitted", render: (value) => value ? new Date(value).toLocaleDateString() : "—" },
                  { key: "errors", label: "Errors" },
                ]}
                emptyText="No sitemap was returned by Search Console."
                rows={sitemaps}
              />
            ) : (
              <p className="rounded-xl bg-surface-soft px-4 py-5 text-sm text-muted">
                {googleStatus?.["search-console"]?.connected && googleStatus["search-console"].property_id
                  ? "Search Console returned no sitemap entries."
                  : "Select a Search Console property to view its sitemap."}
              </p>
            )}
            <form className="mt-5 grid gap-3 sm:grid-cols-[1fr_auto]" onSubmit={inspectUrl}>
              <label className="grid gap-1 text-xs font-semibold text-muted">
                Inspect an exact page URL with Google's URL Inspection API
                <input className="min-h-11 rounded-lg border border-line bg-surface px-3 text-sm text-ink" onChange={(event) => setInspectionUrl(event.target.value)} type="url" value={inspectionUrl} />
              </label>
              <Button className="self-end" disabled={!googleStatus?.["search-console"]?.property_id} size="small" type="submit" variant="secondary">
                Inspect URL
              </Button>
            </form>
            {inspectionResult && (
              <p className="mt-3 rounded-xl bg-surface-soft p-4 text-sm text-ink">
                Google URL Inspection result: <strong>{inspectionResult.verdict}</strong> — {inspectionResult.coverage_state || inspectionResult.indexing_state || "No status detail returned"}.
                <span className="mt-1 block text-xs text-muted">Source: {inspectionResult.source}. This result applies only to the inspected URL.</span>
              </p>
            )}
          </Panel>
          <Panel title="Search Console countries & devices" description="Search clicks attributed by Google Search Console.">
            {searchReport ? (
              <div className="grid gap-5 sm:grid-cols-2">
                <Breakdown title="Countries by clicks" rows={searchReport.countries} nameKey="country" valueKey="clicks" />
                <Breakdown title="Devices by clicks" rows={searchReport.devices} nameKey="device" valueKey="clicks" />
              </div>
            ) : (
              <p className="rounded-xl bg-surface-soft px-4 py-8 text-center text-sm text-muted">Connect Search Console to view country and device data.</p>
            )}
          </Panel>
        </div>

        <div className="mb-8 grid gap-4">
          <Panel title="GA4 traffic breakdowns" description="Actual Analytics traffic sources, countries, and devices.">
            {analyticsReport ? (
              <div className="grid gap-5">
                <div className="grid gap-5 sm:grid-cols-3">
                  <Breakdown title="Traffic sources" rows={analyticsReport.traffic_sources} nameKey="sessionSourceMedium" valueKey="sessions" />
                  <Breakdown title="Countries" rows={analyticsReport.countries} nameKey="country" valueKey="sessions" />
                  <Breakdown title="Devices" rows={analyticsReport.devices} nameKey="deviceCategory" valueKey="sessions" />
                </div>
              </div>
            ) : (
              <p className="rounded-xl bg-surface-soft px-4 py-8 text-center text-sm text-muted">Connect GA4 to view its traffic breakdowns.</p>
            )}
          </Panel>
        </div>

        <Panel title="Recent stored project inquiries" description="Personal inquiry records are shown only in this authenticated admin area. New EmailJS form submissions are counted in aggregate and their messages are not retained here.">
          <DataTable
            columns={[
              { key: "created_at", label: "Received", render: (value) => value ? new Date(value).toLocaleString() : "—" },
              { key: "full_name", label: "Name" },
              { key: "email", label: "Email" },
              { key: "project_type", label: "Project type" },
            ]}
            emptyText="No stored project inquiry records are available."
            rows={summary?.recent_project_inquiries}
          />
        </Panel>

        <p className="mt-8 text-center text-xs text-muted">
          <Link className="inline-flex items-center gap-1 hover:text-ink" to="/">
            Return to Qordic Technologies <ArrowUpRight size={13} aria-hidden="true" />
          </Link>
          <span className="mx-2">·</span>
          Google data is shown only when the connected account authorizes access.
        </p>
      </Container>
    </main>
  );
}

function Breakdown({ title, rows, nameKey, valueKey }) {
  return (
    <div>
      <h3 className="mb-2 text-sm font-bold text-ink">{title}</h3>
      {rows?.length ? (
        <ul className="grid gap-2">
          {rows.slice(0, 5).map((row, index) => (
            <li className="flex items-center justify-between gap-3 text-sm" key={`${row[nameKey]}-${index}`}>
              <span className="truncate text-muted">{row[nameKey] || "(not set)"}</span>
              <span className="shrink-0 font-semibold text-ink">{formatNumber(row[valueKey])}</span>
            </li>
          ))}
        </ul>
      ) : <p className="text-sm text-muted">No data for this range.</p>}
    </div>
  );
}
