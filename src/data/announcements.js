// Site-wide announcement bar messages, edited in the admin console
// (src/content/announcements.json). Each one can have a start and end time, so a
// message can be scheduled ahead and disappears by itself when it expires.
import announcementItems from "../content/announcements.json" with { type: "json" };

export const announcements = announcementItems;

export function announcementState(item, now = Date.now()) {
  if (!item.enabled) return "off";
  const starts = item.startsAt ? Date.parse(item.startsAt) : null;
  const ends = item.endsAt ? Date.parse(item.endsAt) : null;
  if (starts && now < starts) return "scheduled";
  if (ends && now >= ends) return "expired";
  return "live";
}

export function activeAnnouncement(now = Date.now()) {
  return announcements.find((item) => announcementState(item, now) === "live") || null;
}
