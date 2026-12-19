import { Copy, Megaphone, Plus, Trash2 } from "lucide-react";
import { useEffect, useState } from "react";
import { announcementState } from "../../data/announcements.js";
import { isoToLocalInput, localInputToIso, moveItem, newId, useContentCollection, useUnsavedChangesWarning } from "../../lib/adminApi.js";
import { AnnouncementBarView } from "../layout/AnnouncementBar.jsx";
import {
  Badge,
  Card,
  EmptyState,
  Field,
  ItemListEditor,
  LoadState,
  PageHeader,
  SaveBar,
  TextInput,
  Toggle,
  useSaveHandler,
} from "./AdminUI.jsx";

const TONES = [
  { value: "brand", label: "Brand blue", swatch: "linear-gradient(115deg,#087fae,#2563eb 58%,#1749b5)" },
  { value: "amber", label: "Sunrise amber", swatch: "linear-gradient(115deg,#ffc15e,#ff9f43 55%,#ff7a3d)" },
  { value: "dark", label: "Midnight", swatch: "#0e1b36" },
];

const STATE_LABELS = {
  live: { tone: "success", label: "Live now" },
  scheduled: { tone: "info", label: "Scheduled" },
  expired: { tone: "neutral", label: "Ended" },
  off: { tone: "neutral", label: "Off" },
};

function describeWindow(item) {
  const format = (iso) => new Date(iso).toLocaleString(undefined, { dateStyle: "medium", timeStyle: "short" });
  if (item.startsAt && item.endsAt) return `${format(item.startsAt)} → ${format(item.endsAt)}`;
  if (item.startsAt) return `From ${format(item.startsAt)}`;
  if (item.endsAt) return `Until ${format(item.endsAt)}`;
  return "No time limit";
}

function newAnnouncement() {
  return {
    id: newId(),
    enabled: true,
    label: "New",
    message: "",
    linkLabel: "",
    linkUrl: null,
    tone: "brand",
    startsAt: null,
    endsAt: null,
    dismissible: true,
    updatedAt: new Date().toISOString(),
  };
}

function AnnouncementForm({ item, onChange, onDelete, onDuplicate }) {
  const update = (patch) => onChange({ ...item, ...patch, updatedAt: new Date().toISOString() });
  const state = STATE_LABELS[announcementState(item)];

  return (
    <div className="grid gap-6">
      <Card title="Preview" actions={<Badge tone={state.tone}>{state.label}</Badge>}>
        <div className="admin-announcement-preview">
          <AnnouncementBarView item={{ ...item, message: item.message || "Your announcement text appears here." }} onDismiss={() => {}} />
        </div>
        <p className="mt-3 text-xs text-muted">{describeWindow(item)}</p>
      </Card>

      <Card title="Message">
        <div className="grid gap-4">
          <TextInput hint="Short and specific works best, e.g. “Eid offer: 20% off websites until 15 April”." label="Announcement text" max={220} onChange={(message) => update({ message })} required value={item.message} />
          <div className="grid gap-4 sm:grid-cols-2">
            <TextInput hint="Optional small tag, e.g. New, Offer, Update." label="Badge" max={24} onChange={(label) => update({ label })} value={item.label} />
            <Field label="Colour">
              <div className="flex flex-wrap gap-2" role="radiogroup" aria-label="Colour">
                {TONES.map((tone) => (
                  <button
                    aria-checked={item.tone === tone.value}
                    className={`admin-swatch ${item.tone === tone.value ? "is-active" : ""}`}
                    key={tone.value}
                    onClick={() => update({ tone: tone.value })}
                    role="radio"
                    type="button"
                  >
                    <span style={{ background: tone.swatch }} aria-hidden="true" />
                    {tone.label}
                  </button>
                ))}
              </div>
            </Field>
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <TextInput label="Button text (optional)" max={40} onChange={(linkLabel) => update({ linkLabel })} placeholder="e.g. Claim offer" value={item.linkLabel} />
            <TextInput hint="A page on this site (/start-project) or a full https:// link." label="Button link" onChange={(linkUrl) => update({ linkUrl: linkUrl || null })} placeholder="/start-project" value={item.linkUrl || ""} />
          </div>
        </div>
      </Card>

      <Card description="Times are in your computer's timezone. Leave both empty to show it until you turn it off." title="Schedule">
        <div className="grid gap-4 sm:grid-cols-2">
          <TextInput label="Start showing" onChange={(value) => update({ startsAt: localInputToIso(value) })} type="datetime-local" value={isoToLocalInput(item.startsAt)} />
          <TextInput label="Stop showing" onChange={(value) => update({ endsAt: localInputToIso(value) })} type="datetime-local" value={isoToLocalInput(item.endsAt)} />
        </div>
        <div className="mt-5 grid gap-3">
          <Toggle checked={item.enabled} description="Turn off to hide it immediately, whatever the schedule." label="Enabled" onChange={(enabled) => update({ enabled })} />
          <Toggle checked={item.dismissible} description="Visitors can close it with ×. It stays closed for them until you edit it." label="Visitors can dismiss it" onChange={(dismissible) => update({ dismissible })} />
        </div>
      </Card>

      <div className="flex flex-wrap gap-2">
        <button className="admin-button admin-button-ghost" onClick={onDuplicate} type="button">
          <Copy size={15} aria-hidden="true" /> Duplicate
        </button>
        <button className="admin-button admin-button-ghost text-danger" onClick={onDelete} type="button">
          <Trash2 size={15} aria-hidden="true" /> Delete announcement
        </button>
      </div>
    </div>
  );
}

export default function AnnouncementsManager() {
  const collection = useContentCollection("announcements");
  const handleSave = useSaveHandler(collection, "Announcements");
  const [selectedId, setSelectedId] = useState(null);
  const items = collection.data || [];
  useUnsavedChangesWarning(collection.dirty);

  useEffect(() => {
    if (!selectedId && items.length) setSelectedId(items[0].id);
  }, [items, selectedId]);

  function add() {
    const item = newAnnouncement();
    collection.setData([item, ...items]);
    setSelectedId(item.id);
  }

  function validateAndSave() {
    // Jump to the first incomplete announcement; the server explains what is missing.
    const broken = items.find((item) => item.message.trim().length < 3);
    if (broken) setSelectedId(broken.id);
    return handleSave();
  }

  return (
    <LoadState collection={collection}>
      <PageHeader
        eyebrow="Website content"
        title="Announcement bar"
        description="A message across the top of every page, for offers, news or holidays. Schedule it ahead and it appears and disappears on its own. If several are live, the one highest in the list is shown."
        actions={items.length > 0 && (
          <button className="admin-button admin-button-primary" onClick={add} type="button">
            <Plus size={16} aria-hidden="true" /> New announcement
          </button>
        )}
      />
      <ItemListEditor
        addLabel="New announcement"
        emptyState={
          <EmptyState
            action={<button className="admin-button admin-button-primary" onClick={add} type="button"><Plus size={16} aria-hidden="true" /> Create an announcement</button>}
            description="Nothing is showing at the top of the website right now."
            icon={Megaphone}
            title="No announcements yet"
          />
        }
        items={items}
        onAdd={add}
        onMove={(index, delta) => collection.setData(moveItem(items, index, delta))}
        onSelect={setSelectedId}
        renderForm={(item) => (
          <AnnouncementForm
            item={item}
            key={item.id}
            onChange={(next) => collection.setData(items.map((entry) => (entry.id === item.id ? next : entry)))}
            onDelete={() => {
              if (!window.confirm("Delete this announcement?")) return;
              const rest = items.filter((entry) => entry.id !== item.id);
              collection.setData(rest);
              setSelectedId(rest[0]?.id || null);
            }}
            onDuplicate={() => {
              const copy = { ...item, id: newId(), enabled: false, updatedAt: new Date().toISOString() };
              collection.setData([copy, ...items]);
              setSelectedId(copy.id);
            }}
          />
        )}
        renderSummary={(item) => {
          const state = STATE_LABELS[announcementState(item)];
          return (
            <>
              <span className="block truncate text-sm font-semibold text-ink">{item.message || "Untitled announcement"}</span>
              <span className="mt-1 flex items-center gap-2 text-xs text-muted">
                <Badge tone={state.tone}>{state.label}</Badge>
                <span className="truncate">{describeWindow(item)}</span>
              </span>
            </>
          );
        }}
        selectedId={selectedId}
      />
      <SaveBar collection={collection} onSave={validateAndSave} />
    </LoadState>
  );
}
