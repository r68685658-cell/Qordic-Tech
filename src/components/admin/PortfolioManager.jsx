import { BriefcaseBusiness, Plus, Trash2 } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { moveItem, newId, slugify, useContentCollection, useUnsavedChangesWarning } from "../../lib/adminApi.js";
import { PortfolioCard } from "../sections/showcase/PortfolioCard.jsx";
import {
  Badge,
  Card,
  EmptyState,
  ImageField,
  ItemListEditor,
  LinesInput,
  LoadState,
  PageHeader,
  SaveBar,
  TagInput,
  TextArea,
  TextInput,
  Toggle,
  useSaveHandler,
} from "./AdminUI.jsx";

function newProject() {
  return {
    id: newId(),
    slug: "",
    title: "",
    client: "",
    category: "",
    year: new Date().getFullYear(),
    summary: "",
    challenge: "",
    solution: "",
    results: [],
    tags: [],
    image: null,
    imageAlt: "",
    liveUrl: null,
    featured: false,
    published: false,
  };
}

function ProjectForm({ item, categories, onChange, onDelete }) {
  const [slugTouched, setSlugTouched] = useState(Boolean(item.slug));
  const update = (patch) => onChange({ ...item, ...patch });

  return (
    <div className="grid gap-6">
      <Card
        actions={
          <span className="flex gap-2">
            {item.featured && <Badge tone="info">Featured</Badge>}
            <Badge tone={item.published ? "success" : "warning"}>{item.published ? "Published" : "Hidden"}</Badge>
          </span>
        }
        title="Card preview"
      >
        <div className="pointer-events-none relative max-w-sm">
          <PortfolioCard project={{ ...item, title: item.title || "Project title", summary: item.summary || "A one-line summary of the project." }} />
        </div>
      </Card>

      <Card title="Project">
        <div className="grid gap-4">
          <TextInput
            label="Project title"
            max={150}
            onChange={(title) => update({ title, ...(slugTouched ? {} : { slug: slugify(title) }) })}
            required
            value={item.title}
          />
          <div className="grid gap-4 sm:grid-cols-2">
            <TextInput
              hint={`qordictech.com/portfolio/${item.slug || "…"}`}
              label="URL slug"
              onChange={(value) => {
                setSlugTouched(true);
                update({ slug: slugify(value) });
              }}
              value={item.slug}
            />
            <TextInput label="Client" max={120} onChange={(client) => update({ client })} placeholder="Client or company name" value={item.client} />
            <div>
              <TextInput label="Category" list="portfolio-categories" max={60} onChange={(category) => update({ category })} placeholder="e.g. Real Estate Software" value={item.category} />
              <datalist id="portfolio-categories">
                {categories.map((category) => <option key={category} value={category} />)}
              </datalist>
            </div>
            <TextInput label="Year" onChange={(value) => update({ year: value ? Number(value.replace(/\D/g, "")) || null : null })} type="number" value={item.year ?? ""} />
          </div>
          <TextArea hint="One or two sentences. Used on cards and in Google results." label="Summary" max={400} onChange={(summary) => update({ summary })} required rows={3} value={item.summary} />
        </div>
      </Card>

      <Card description="Leave an empty line between paragraphs." title="Case study">
        <div className="grid gap-4">
          <TextArea label="The challenge" max={6000} onChange={(challenge) => update({ challenge })} placeholder="What problem did the client have?" rows={5} value={item.challenge} />
          <TextArea label="What we built" max={6000} onChange={(solution) => update({ solution })} placeholder="The solution and how it works." rows={5} value={item.solution} />
          <LinesInput hint="One result per line, e.g. “Bookings handled 3× faster”." key={`results-${item.id}`} label="Results" onChange={(results) => update({ results })} rows={4} value={item.results} />
          <TagInput hint="Press Enter after each one." label="Services & technologies" onChange={(tags) => update({ tags })} placeholder="e.g. React, Mobile app, SEO" value={item.tags} />
          <TextInput hint="Optional https:// link to the live website or app store page." label="Live project link" onChange={(liveUrl) => update({ liveUrl: liveUrl.trim() || null })} type="url" value={item.liveUrl || ""} />
        </div>
      </Card>

      <Card title="Image">
        <div className="max-w-xl">
          <ImageField folder="portfolio" hint="A screenshot or mockup, landscape, at least 1200×675 px." label="Cover image" onChange={(image) => update({ image })} value={item.image} />
        </div>
        <TextInput className="mt-4" label="Image description (alt text)" max={300} onChange={(imageAlt) => update({ imageAlt })} value={item.imageAlt} />
      </Card>

      <Card title="Visibility">
        <div className="grid gap-3">
          <Toggle checked={item.published} description="Adds the project to /portfolio, the menu and the sitemap." label="Published" onChange={(published) => update({ published })} />
          <Toggle checked={item.featured} description="Featured projects appear on the home page (up to 3)." label="Feature on home page" onChange={(featured) => update({ featured })} />
        </div>
      </Card>

      <div>
        <button className="admin-button admin-button-ghost text-danger" onClick={onDelete} type="button">
          <Trash2 size={15} aria-hidden="true" /> Delete project
        </button>
      </div>
    </div>
  );
}

export default function PortfolioManager() {
  const collection = useContentCollection("portfolio");
  const handleSave = useSaveHandler(collection, "Portfolio");
  const [selectedId, setSelectedId] = useState(null);
  const items = collection.data || [];
  useUnsavedChangesWarning(collection.dirty);
  const categories = useMemo(() => [...new Set(items.map((item) => item.category).filter(Boolean))].sort(), [items]);

  useEffect(() => {
    if (!selectedId && items.length) setSelectedId(items[0].id);
  }, [items, selectedId]);

  function add() {
    const item = newProject();
    collection.setData([item, ...items]);
    setSelectedId(item.id);
  }

  function save() {
    const broken = items.find((item) => !item.slug || item.title.trim().length < 3 || item.summary.trim().length < 20);
    if (broken) setSelectedId(broken.id);
    return handleSave();
  }

  return (
    <LoadState collection={collection}>
      <PageHeader
        eyebrow="Website content"
        title="Portfolio"
        description="Case studies of delivered projects. Each published project gets its own page; the Portfolio menu link appears once at least one is published."
        actions={items.length > 0 && (
          <button className="admin-button admin-button-primary" onClick={add} type="button">
            <Plus size={16} aria-hidden="true" /> Add project
          </button>
        )}
      />
      <ItemListEditor
        addLabel="Add project"
        emptyState={
          <EmptyState
            action={<button className="admin-button admin-button-primary" onClick={add} type="button"><Plus size={16} aria-hidden="true" /> Add the first project</button>}
            description="Until a project is published, the home page keeps showing the concept work section."
            icon={BriefcaseBusiness}
            title="No projects yet"
          />
        }
        items={items}
        onAdd={add}
        onMove={(index, delta) => collection.setData(moveItem(items, index, delta))}
        onSelect={setSelectedId}
        renderForm={(item) => (
          <ProjectForm
            categories={categories}
            item={item}
            key={item.id}
            onChange={(next) => collection.setData(items.map((entry) => (entry.id === item.id ? next : entry)))}
            onDelete={() => {
              if (!window.confirm("Delete this project?")) return;
              const rest = items.filter((entry) => entry.id !== item.id);
              collection.setData(rest);
              setSelectedId(rest[0]?.id || null);
            }}
          />
        )}
        renderSummary={(item) => (
          <>
            <span className="block truncate text-sm font-semibold text-ink">{item.title || "New project"}</span>
            <span className="mt-1 flex items-center gap-2 text-xs text-muted">
              <Badge tone={item.published ? "success" : "warning"}>{item.published ? "Published" : "Hidden"}</Badge>
              {item.featured && <Badge tone="info">Featured</Badge>}
              <span className="truncate">{item.client}</span>
            </span>
          </>
        )}
        selectedId={selectedId}
      />
      <SaveBar collection={collection} onSave={save} />
    </LoadState>
  );
}
