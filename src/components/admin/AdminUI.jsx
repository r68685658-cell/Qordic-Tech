import {
  ArrowDown,
  ArrowUp,
  CheckCircle2,
  CircleAlert,
  ExternalLink,
  ImagePlus,
  LoaderCircle,
  Plus,
  RotateCcw,
  Save,
  Trash2,
  X,
} from "lucide-react";
import { createContext, useContext, useId, useRef, useState } from "react";
import { adminRequest } from "../../lib/adminApi.js";

/* ------------------------------------------------------------------ toasts */

const ToastContext = createContext(() => {});

export function ToastProvider({ children }) {
  const [toast, setToast] = useState(null);
  const timer = useRef();

  function notify(next) {
    window.clearTimeout(timer.current);
    setToast({ ...next, key: Date.now() });
    timer.current = window.setTimeout(() => setToast(null), next.type === "error" ? 9000 : 7000);
  }

  return (
    <ToastContext.Provider value={notify}>
      {children}
      {toast && (
        <div className={`admin-toast admin-toast-${toast.type || "success"}`} role={toast.type === "error" ? "alert" : "status"} key={toast.key}>
          {toast.type === "error" ? <CircleAlert size={18} aria-hidden="true" /> : <CheckCircle2 size={18} aria-hidden="true" />}
          <div className="min-w-0 flex-1">
            <p className="font-bold">{toast.title}</p>
            {toast.message && <p className="mt-0.5 text-sm opacity-90">{toast.message}</p>}
            {toast.link && (
              <a className="mt-1 inline-flex items-center gap-1 text-sm font-bold underline" href={toast.link} rel="noopener noreferrer" target="_blank">
                View commit <ExternalLink size={13} aria-hidden="true" />
              </a>
            )}
          </div>
          <button aria-label="Dismiss" className="admin-icon-button" onClick={() => setToast(null)} type="button">
            <X size={16} aria-hidden="true" />
          </button>
        </div>
      )}
    </ToastContext.Provider>
  );
}

export function useToast() {
  return useContext(ToastContext);
}

export function savedToast(result, what) {
  if (result.mode === "github") {
    return {
      title: `${what} saved and published`,
      message: "The website is redeploying. Changes appear live in about 1-2 minutes.",
      link: result.commit_url,
    };
  }
  return {
    title: `${what} saved`,
    message: "Local mode: the file was updated on this computer. Commit and push it to publish.",
  };
}

/* ------------------------------------------------------------------ layout */

export function PageHeader({ eyebrow, title, description, actions }) {
  return (
    <div className="mb-7 flex flex-wrap items-end justify-between gap-4">
      <div className="max-w-2xl">
        {eyebrow && <p className="text-xs font-bold uppercase tracking-[0.18em] text-violet-strong">{eyebrow}</p>}
        <h1 className="mt-1 text-2xl font-extrabold tracking-tight text-ink sm:text-3xl">{title}</h1>
        {description && <p className="mt-2 text-sm leading-relaxed text-muted">{description}</p>}
      </div>
      {actions && <div className="flex flex-wrap items-center gap-2">{actions}</div>}
    </div>
  );
}

export function Card({ title, description, children, className = "", actions }) {
  return (
    <section className={`admin-card ${className}`}>
      {(title || actions) && (
        <div className="mb-5 flex flex-wrap items-start justify-between gap-3">
          <div>
            {title && <h2 className="text-base font-bold text-ink">{title}</h2>}
            {description && <p className="mt-1 text-sm text-muted">{description}</p>}
          </div>
          {actions}
        </div>
      )}
      {children}
    </section>
  );
}

export function LoadState({ collection, children }) {
  if (collection.status === "loading" && collection.data === null) {
    return (
      <div className="flex min-h-[40vh] items-center justify-center text-muted">
        <LoaderCircle className="animate-spin" size={24} aria-label="Loading" />
      </div>
    );
  }
  if (collection.status === "error" && collection.data === null) {
    return (
      <div className="admin-card">
        <p className="flex items-start gap-2 text-sm text-danger" role="alert">
          <CircleAlert className="mt-0.5 shrink-0" size={17} aria-hidden="true" /> {collection.error}
        </p>
        <button className="admin-button mt-4" onClick={collection.reload} type="button">
          <RotateCcw size={15} aria-hidden="true" /> Try again
        </button>
      </div>
    );
  }
  return children;
}

export function Badge({ tone = "neutral", children }) {
  return <span className={`admin-badge admin-badge-${tone}`}>{children}</span>;
}

export function EmptyState({ icon: Icon, title, description, action }) {
  return (
    <div className="admin-empty">
      {Icon && (
        <span className="admin-empty-icon">
          <Icon size={22} aria-hidden="true" />
        </span>
      )}
      <p className="mt-4 font-bold text-ink">{title}</p>
      {description && <p className="mx-auto mt-1 max-w-sm text-sm text-muted">{description}</p>}
      {action && <div className="mt-5 flex justify-center">{action}</div>}
    </div>
  );
}

/* ------------------------------------------------------------------ fields */

export function Field({ label, hint, counter, max, children, className = "", required }) {
  const over = max && counter > max;
  return (
    <div className={`grid min-w-0 grid-cols-1 gap-1.5 ${className}`}>
      <div className="flex items-baseline justify-between gap-3">
        <span className="text-sm font-semibold text-ink">
          {label}
          {required && <span className="text-danger" aria-hidden="true"> *</span>}
        </span>
        {max && (
          <span className={`text-xs tabular-nums ${over ? "font-bold text-danger" : "text-muted"}`}>
            {counter}/{max}
          </span>
        )}
      </div>
      {children}
      {hint && <p className="text-xs leading-relaxed text-muted">{hint}</p>}
    </div>
  );
}

export function TextInput({ label, hint, value, onChange, max, required, className, ...props }) {
  const id = useId();
  return (
    <Field className={className} counter={(value || "").length} hint={hint} label={<label htmlFor={id}>{label}</label>} max={max} required={required}>
      <input
        className="admin-input"
        id={id}
        onChange={(event) => onChange(event.target.value)}
        required={required}
        value={value ?? ""}
        {...props}
      />
    </Field>
  );
}

export function TextArea({ label, hint, value, onChange, max, rows = 4, required, className, ...props }) {
  const id = useId();
  return (
    <Field className={className} counter={(value || "").length} hint={hint} label={<label htmlFor={id}>{label}</label>} max={max} required={required}>
      <textarea
        className="admin-input admin-textarea"
        id={id}
        onChange={(event) => onChange(event.target.value)}
        required={required}
        rows={rows}
        value={value ?? ""}
        {...props}
      />
    </Field>
  );
}

export function Select({ label, hint, value, onChange, options, className }) {
  const id = useId();
  return (
    <Field className={className} hint={hint} label={<label htmlFor={id}>{label}</label>}>
      <select className="admin-input" id={id} onChange={(event) => onChange(event.target.value)} value={value}>
        {options.map((option) => (
          <option key={option.value} value={option.value}>{option.label}</option>
        ))}
      </select>
    </Field>
  );
}

export function Toggle({ label, description, checked, onChange }) {
  const id = useId();
  return (
    <label className="admin-toggle" htmlFor={id}>
      <input checked={Boolean(checked)} id={id} onChange={(event) => onChange(event.target.checked)} type="checkbox" />
      <span className="admin-toggle-track" aria-hidden="true"><span /></span>
      <span>
        <span className="block text-sm font-semibold text-ink">{label}</span>
        {description && <span className="block text-xs text-muted">{description}</span>}
      </span>
    </label>
  );
}

export function TagInput({ label, hint, value = [], onChange, placeholder, max = 15 }) {
  const id = useId();
  const [draft, setDraft] = useState("");

  function commit(text) {
    const parts = text.split(",").map((part) => part.trim()).filter(Boolean);
    if (!parts.length) return;
    const next = [...value];
    parts.forEach((part) => {
      if (!next.some((item) => item.toLowerCase() === part.toLowerCase()) && next.length < max) next.push(part);
    });
    onChange(next);
    setDraft("");
  }

  return (
    <Field hint={hint} label={<label htmlFor={id}>{label}</label>}>
      <div className="admin-input flex min-h-12 flex-wrap items-center gap-2 py-2">
        {value.map((tag) => (
          <span className="admin-chip" key={tag}>
            {tag}
            <button aria-label={`Remove ${tag}`} onClick={() => onChange(value.filter((item) => item !== tag))} type="button">
              <X size={12} aria-hidden="true" />
            </button>
          </span>
        ))}
        <input
          className="min-w-[8rem] flex-1 bg-transparent text-sm outline-none"
          id={id}
          onBlur={() => commit(draft)}
          onChange={(event) => setDraft(event.target.value)}
          onKeyDown={(event) => {
            if (event.key === "Enter" || event.key === ",") {
              event.preventDefault();
              commit(draft);
            } else if (event.key === "Backspace" && !draft && value.length) {
              onChange(value.slice(0, -1));
            }
          }}
          placeholder={value.length ? "" : placeholder}
          value={draft}
        />
      </div>
    </Field>
  );
}

export function LinesInput({ label, hint, value = [], onChange, rows = 4, placeholder }) {
  const [text, setText] = useState(() => value.join("\n"));
  return (
    <TextArea
      hint={hint}
      label={label}
      onChange={(next) => {
        setText(next);
        onChange(next.split("\n").map((line) => line.trim()).filter(Boolean));
      }}
      placeholder={placeholder}
      rows={rows}
      value={text}
    />
  );
}

// Images uploaded in GitHub mode only exist on the live site after the redeploy, so
// the admin keeps a local preview of each file it uploaded during this visit.
const localPreviews = new Map();

export function ImageField({ label, hint, value, onChange, folder = "general", aspect = "wide" }) {
  const inputRef = useRef(null);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState("");
  const preview = value ? localPreviews.get(value) || value : "";

  async function upload(file) {
    if (!file) return;
    setError("");
    if (file.size > 4 * 1024 * 1024) {
      setError("This image is larger than 4 MB. Compress it (for example with squoosh.app) and try again.");
      return;
    }
    setUploading(true);
    try {
      const body = new FormData();
      body.append("file", file);
      body.append("folder", folder);
      const result = await adminRequest("/api/admin/content/upload", { method: "POST", body });
      localPreviews.set(result.url, URL.createObjectURL(file));
      onChange(result.url);
    } catch (uploadError) {
      setError(uploadError.message);
    } finally {
      setUploading(false);
      if (inputRef.current) inputRef.current.value = "";
    }
  }

  return (
    <Field hint={hint} label={label}>
      <div className={`admin-image ${aspect === "square" ? "admin-image-square" : ""}`}>
        {preview ? (
          <img alt="" src={preview} />
        ) : (
          <span className="flex flex-col items-center gap-2 text-sm text-muted">
            <ImagePlus size={24} aria-hidden="true" />
            No image yet
          </span>
        )}
        {uploading && (
          <span className="admin-image-busy">
            <LoaderCircle className="animate-spin" size={22} aria-label="Uploading" />
          </span>
        )}
      </div>
      <div className="mt-2 flex flex-wrap gap-2">
        <button className="admin-button" disabled={uploading} onClick={() => inputRef.current?.click()} type="button">
          <ImagePlus size={15} aria-hidden="true" /> {value ? "Replace image" : "Upload image"}
        </button>
        {value && (
          <button className="admin-button admin-button-ghost" onClick={() => onChange(null)} type="button">
            <Trash2 size={15} aria-hidden="true" /> Remove
          </button>
        )}
        <input
          accept="image/jpeg,image/png,image/webp,image/gif"
          className="sr-only"
          onChange={(event) => upload(event.target.files?.[0])}
          ref={inputRef}
          tabIndex={-1}
          type="file"
        />
      </div>
      {error && <p className="text-xs font-semibold text-danger" role="alert">{error}</p>}
    </Field>
  );
}

/* ------------------------------------------------------------------ list editor */

export function ReorderButtons({ index, length, onMove }) {
  return (
    <span className="flex shrink-0 gap-1">
      <button aria-label="Move up" className="admin-icon-button" disabled={index === 0} onClick={() => onMove(index, -1)} type="button">
        <ArrowUp size={15} aria-hidden="true" />
      </button>
      <button aria-label="Move down" className="admin-icon-button" disabled={index === length - 1} onClick={() => onMove(index, 1)} type="button">
        <ArrowDown size={15} aria-hidden="true" />
      </button>
    </span>
  );
}

// A master/detail editor: the list on the left, the selected item's form on the right.
export function ItemListEditor({ items, selectedId, onSelect, onAdd, addLabel, renderSummary, renderForm, onMove, emptyState }) {
  const selected = items.find((item) => item.id === selectedId) || null;
  if (!items.length) return emptyState;

  return (
    <div className="grid grid-cols-1 gap-5 lg:grid-cols-[minmax(0,330px)_minmax(0,1fr)]">
      <div className="admin-card p-3 lg:sticky lg:top-24 lg:self-start">
        <ul className="grid grid-cols-1 gap-1.5">
          {items.map((item, index) => (
            <li key={item.id}>
              <div className={`admin-list-item ${item.id === selectedId ? "is-active" : ""}`}>
                <button className="min-w-0 flex-1 text-left" onClick={() => onSelect(item.id)} type="button">
                  {renderSummary(item)}
                </button>
                {onMove && <ReorderButtons index={index} length={items.length} onMove={onMove} />}
              </div>
            </li>
          ))}
        </ul>
        <button className="admin-button mt-3 w-full justify-center" onClick={onAdd} type="button">
          <Plus size={15} aria-hidden="true" /> {addLabel}
        </button>
      </div>
      <div className="min-w-0">
        {selected ? (
          renderForm(selected)
        ) : (
          <div className="admin-card text-sm text-muted">Select an item on the left to edit it.</div>
        )}
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ save bar */

export function SaveBar({ collection, onSave, label = "Save & publish" }) {
  if (!collection.dirty && !collection.saving) return null;
  return (
    <div className="admin-savebar" role="region" aria-label="Unsaved changes">
      <p className="text-sm font-semibold">You have unsaved changes</p>
      <div className="flex gap-2">
        <button className="admin-button admin-button-ghost" disabled={collection.saving} onClick={collection.discard} type="button">
          <RotateCcw size={15} aria-hidden="true" /> Discard
        </button>
        <button className="admin-button admin-button-primary" disabled={collection.saving} onClick={onSave} type="button">
          {collection.saving ? <LoaderCircle className="animate-spin" size={15} aria-hidden="true" /> : <Save size={15} aria-hidden="true" />}
          {collection.saving ? "Saving..." : label}
        </button>
      </div>
    </div>
  );
}

export function useSaveHandler(collection, what) {
  const notify = useToast();
  return async function handleSave(nextData) {
    try {
      const result = await collection.save(nextData);
      notify(savedToast(result, what));
      return result;
    } catch (error) {
      notify({ type: "error", title: "Could not save", message: error.message });
      if (error.status === 409) collection.reload();
      return null;
    }
  };
}
