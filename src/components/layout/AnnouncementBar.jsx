import { ArrowRight, X } from "lucide-react";
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { activeAnnouncement } from "../../data/announcements.js";

const DISMISS_PREFIX = "qordic-announcement-dismissed:";

function dismissKey(item) {
  return `${DISMISS_PREFIX}${item.id}:${item.updatedAt || ""}`;
}

function isDismissed(item) {
  try {
    return window.localStorage.getItem(dismissKey(item)) === "1";
  } catch {
    return false;
  }
}

export function AnnouncementLink({ item, className = "" }) {
  if (!item.linkUrl || !item.linkLabel) return null;
  const content = (
    <>
      {item.linkLabel}
      <ArrowRight aria-hidden="true" size={14} />
    </>
  );
  return item.linkUrl.startsWith("/") ? (
    <Link className={className} to={item.linkUrl}>{content}</Link>
  ) : (
    <a className={className} href={item.linkUrl} rel="noopener noreferrer" target="_blank">{content}</a>
  );
}

// Presentational bar, shared by the live site and the admin preview.
export function AnnouncementBarView({ item, onDismiss }) {
  return (
    <div className={`announcement-bar announcement-${item.tone || "brand"}`} role="region" aria-label="Announcement">
      <div className="announcement-inner">
        <p className="announcement-text">
          {item.label && <span className="announcement-badge">{item.label}</span>}
          <span>{item.message}</span>
        </p>
        <AnnouncementLink className="announcement-link" item={item} />
      </div>
      {item.dismissible !== false && onDismiss && (
        <button aria-label="Dismiss announcement" className="announcement-close" onClick={onDismiss} type="button">
          <X aria-hidden="true" size={16} />
        </button>
      )}
    </div>
  );
}

// The schedule is checked in the visitor's browser (not at build time), so a message
// appears at its start time and disappears at its end time without a redeploy.
export function AnnouncementBar() {
  const [item, setItem] = useState(null);

  useEffect(() => {
    function refresh() {
      const next = activeAnnouncement();
      setItem(next && !isDismissed(next) ? next : null);
    }
    refresh();
    const timer = window.setInterval(refresh, 60_000);
    return () => window.clearInterval(timer);
  }, []);

  if (!item) return null;

  function dismiss() {
    try {
      window.localStorage.setItem(dismissKey(item), "1");
    } catch {
      // Storage can be unavailable (private mode); hiding for this visit is enough.
    }
    setItem(null);
  }

  return <AnnouncementBarView item={item} onDismiss={dismiss} />;
}
