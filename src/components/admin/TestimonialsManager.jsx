import { MessageSquareQuote, Plus, Star, Trash2 } from "lucide-react";
import { useEffect, useState } from "react";
import { moveItem, newId, useContentCollection, useUnsavedChangesWarning } from "../../lib/adminApi.js";
import { TestimonialCard } from "../sections/showcase/Testimonials.jsx";
import {
  Badge,
  Card,
  EmptyState,
  Field,
  ImageField,
  ItemListEditor,
  LoadState,
  PageHeader,
  SaveBar,
  TextArea,
  TextInput,
  Toggle,
  useSaveHandler,
} from "./AdminUI.jsx";

function newTestimonial() {
  return { id: newId(), name: "", role: "", company: "", quote: "", rating: 5, photo: null, published: false };
}

function RatingInput({ value, onChange }) {
  return (
    <Field hint="Choose 0 to hide the stars." label="Rating">
      <div className="flex items-center gap-1" role="radiogroup" aria-label="Rating">
        {[1, 2, 3, 4, 5].map((star) => (
          <button
            aria-checked={value === star}
            aria-label={`${star} star${star > 1 ? "s" : ""}`}
            className={`admin-star ${star <= value ? "is-on" : ""}`}
            key={star}
            onClick={() => onChange(value === star ? 0 : star)}
            role="radio"
            type="button"
          >
            <Star size={22} aria-hidden="true" />
          </button>
        ))}
        <span className="ml-2 text-sm text-muted">{value ? `${value}/5` : "No stars"}</span>
      </div>
    </Field>
  );
}

function TestimonialForm({ item, onChange, onDelete }) {
  const update = (patch) => onChange({ ...item, ...patch });
  return (
    <div className="grid gap-6">
      <Card title="Preview" actions={<Badge tone={item.published ? "success" : "warning"}>{item.published ? "Published" : "Hidden"}</Badge>}>
        <div className="max-w-md">
          <TestimonialCard item={{ ...item, name: item.name || "Client name", quote: item.quote || "The client's words appear here." }} />
        </div>
      </Card>
      <Card title="Testimonial">
        <div className="grid gap-4">
          <TextArea hint="Use the client's own words. Shorter quotes (2-4 sentences) read best." label="Quote" max={1000} onChange={(quote) => update({ quote })} required rows={5} value={item.quote} />
          <div className="grid gap-4 sm:grid-cols-3">
            <TextInput label="Client name" max={80} onChange={(name) => update({ name })} required value={item.name} />
            <TextInput label="Job title" max={80} onChange={(role) => update({ role })} placeholder="e.g. Founder" value={item.role} />
            <TextInput label="Company" max={100} onChange={(company) => update({ company })} value={item.company} />
          </div>
          <RatingInput onChange={(rating) => update({ rating })} value={item.rating} />
          <div className="max-w-[220px]">
            <ImageField aspect="square" folder="testimonials" hint="Optional. Square photo or logo; initials are shown otherwise." label="Photo" onChange={(photo) => update({ photo })} value={item.photo} />
          </div>
          <Toggle checked={item.published} description="Only publish real feedback the client has agreed to share." label="Show on the website" onChange={(published) => update({ published })} />
        </div>
      </Card>
      <div>
        <button className="admin-button admin-button-ghost text-danger" onClick={onDelete} type="button">
          <Trash2 size={15} aria-hidden="true" /> Delete testimonial
        </button>
      </div>
    </div>
  );
}

export default function TestimonialsManager() {
  const collection = useContentCollection("testimonials");
  const handleSave = useSaveHandler(collection, "Testimonials");
  const [selectedId, setSelectedId] = useState(null);
  const items = collection.data || [];
  useUnsavedChangesWarning(collection.dirty);

  useEffect(() => {
    if (!selectedId && items.length) setSelectedId(items[0].id);
  }, [items, selectedId]);

  function add() {
    const item = newTestimonial();
    collection.setData([item, ...items]);
    setSelectedId(item.id);
  }

  const published = items.filter((item) => item.published).length;

  return (
    <LoadState collection={collection}>
      <PageHeader
        eyebrow="Website content"
        title="Testimonials"
        description={`Client feedback shown on the home page and portfolio. ${published} of ${items.length} published. The section stays hidden until at least one is published.`}
        actions={items.length > 0 && (
          <button className="admin-button admin-button-primary" onClick={add} type="button">
            <Plus size={16} aria-hidden="true" /> Add testimonial
          </button>
        )}
      />
      <ItemListEditor
        addLabel="Add testimonial"
        emptyState={
          <EmptyState
            action={<button className="admin-button admin-button-primary" onClick={add} type="button"><Plus size={16} aria-hidden="true" /> Add the first testimonial</button>}
            description="Ask happy clients for a few sentences about working with you, and their permission to publish them."
            icon={MessageSquareQuote}
            title="No testimonials yet"
          />
        }
        items={items}
        onAdd={add}
        onMove={(index, delta) => collection.setData(moveItem(items, index, delta))}
        onSelect={setSelectedId}
        renderForm={(item) => (
          <TestimonialForm
            item={item}
            key={item.id}
            onChange={(next) => collection.setData(items.map((entry) => (entry.id === item.id ? next : entry)))}
            onDelete={() => {
              if (!window.confirm("Delete this testimonial?")) return;
              const rest = items.filter((entry) => entry.id !== item.id);
              collection.setData(rest);
              setSelectedId(rest[0]?.id || null);
            }}
          />
        )}
        renderSummary={(item) => (
          <>
            <span className="block truncate text-sm font-semibold text-ink">{item.name || "New testimonial"}</span>
            <span className="mt-1 flex items-center gap-2 text-xs text-muted">
              <Badge tone={item.published ? "success" : "warning"}>{item.published ? "Published" : "Hidden"}</Badge>
              <span className="truncate">{item.company || item.quote.slice(0, 40)}</span>
            </span>
          </>
        )}
        selectedId={selectedId}
      />
      <SaveBar collection={collection} onSave={() => handleSave()} />
    </LoadState>
  );
}
