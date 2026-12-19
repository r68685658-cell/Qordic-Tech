import { ChevronDown, CircleHelp, Plus, Trash2 } from "lucide-react";
import { useState } from "react";
import { moveItem, newId, useContentCollection, useUnsavedChangesWarning } from "../../lib/adminApi.js";
import { EmptyState, LoadState, PageHeader, ReorderButtons, SaveBar, TextArea, TextInput, useSaveHandler } from "./AdminUI.jsx";

const GROUPS = [
  { key: "faqPage", label: "FAQ page", description: "The full list on /faq. Also published as FAQ structured data for Google.", max: 100 },
  { key: "home", label: "Home page", description: "The shorter list near the bottom of the home page.", max: 30 },
];

function FaqRow({ item, index, length, open, onToggle, onChange, onMove, onDelete }) {
  return (
    <li className={`admin-faq ${open ? "is-open" : ""}`}>
      <div className="flex items-center gap-2">
        <button aria-expanded={open} className="flex min-h-12 min-w-0 flex-1 items-center gap-3 text-left" onClick={onToggle} type="button">
          <span className="admin-faq-number">{index + 1}</span>
          <span className="truncate font-semibold text-ink">{item.question || "New question"}</span>
          <ChevronDown className={`ml-auto shrink-0 text-muted transition-transform ${open ? "rotate-180" : ""}`} size={17} aria-hidden="true" />
        </button>
        <ReorderButtons index={index} length={length} onMove={onMove} />
      </div>
      {open && (
        <div className="grid gap-4 pb-2 pt-3">
          <TextInput label="Question" max={300} onChange={(question) => onChange({ ...item, question })} required value={item.question} />
          <TextArea label="Answer" max={3000} onChange={(answer) => onChange({ ...item, answer })} required rows={4} value={item.answer} />
          <div>
            <button className="admin-button admin-button-ghost text-danger" onClick={onDelete} type="button">
              <Trash2 size={14} aria-hidden="true" /> Delete question
            </button>
          </div>
        </div>
      )}
    </li>
  );
}

export default function FaqManager() {
  const collection = useContentCollection("faqs");
  const handleSave = useSaveHandler(collection, "FAQs");
  const [group, setGroup] = useState("faqPage");
  const [openId, setOpenId] = useState(null);
  useUnsavedChangesWarning(collection.dirty);

  const current = GROUPS.find((item) => item.key === group);
  const items = collection.data?.[group] || [];
  const setItems = (next) => collection.setData((data) => ({ ...data, [group]: next }));

  function add() {
    const item = { id: newId(), question: "", answer: "" };
    setItems([...items, item]);
    setOpenId(item.id);
  }

  return (
    <LoadState collection={collection}>
      <PageHeader
        eyebrow="Website content"
        title="FAQs"
        description="Questions and answers shown on the website. The chatbot also learns from them after the next publish."
        actions={
          <button className="admin-button admin-button-primary" disabled={items.length >= current.max} onClick={add} type="button">
            <Plus size={16} aria-hidden="true" /> Add question
          </button>
        }
      />
      <div className="mb-5 flex flex-wrap items-center gap-3">
        <div className="admin-segment" role="group" aria-label="Which FAQ list">
          {GROUPS.map((item) => (
            <button aria-pressed={group === item.key} className={group === item.key ? "is-active" : ""} key={item.key} onClick={() => setGroup(item.key)} type="button">
              {item.label} ({collection.data?.[item.key]?.length || 0})
            </button>
          ))}
        </div>
        <p className="text-sm text-muted">{current.description}</p>
      </div>
      {items.length === 0 ? (
        <EmptyState
          action={<button className="admin-button admin-button-primary" onClick={add} type="button"><Plus size={16} aria-hidden="true" /> Add the first question</button>}
          icon={CircleHelp}
          title="No questions in this list"
        />
      ) : (
        <ul className="admin-card grid gap-1 p-3">
          {items.map((item, index) => (
            <FaqRow
              index={index}
              item={item}
              key={item.id}
              length={items.length}
              onChange={(next) => setItems(items.map((entry) => (entry.id === item.id ? next : entry)))}
              onDelete={() => {
                if (window.confirm("Delete this question?")) setItems(items.filter((entry) => entry.id !== item.id));
              }}
              onMove={(position, delta) => setItems(moveItem(items, position, delta))}
              onToggle={() => setOpenId(openId === item.id ? null : item.id)}
              open={openId === item.id}
            />
          ))}
        </ul>
      )}
      <SaveBar collection={collection} onSave={() => handleSave()} />
    </LoadState>
  );
}
