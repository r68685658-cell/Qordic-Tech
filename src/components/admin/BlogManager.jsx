import {
  ArrowLeft,
  Archive,
  Eye,
  FilePen,
  Heading2,
  Heading3,
  List,
  ListOrdered,
  LoaderCircle,
  MousePointerClick,
  Newspaper,
  Plus,
  Rocket,
  Save,
  Search,
  Trash2,
} from "lucide-react";
import { useMemo, useRef, useState } from "react";
import { BlogBody } from "../sections/blog/BlogBlocks.jsx";
import { servicePages } from "../../data/service-pages.js";
import { slugify, todayIso, useContentCollection, useUnsavedChangesWarning } from "../../lib/adminApi.js";
import { blockProblems, blocksToText, readingMinutes, textToBlocks } from "../../lib/blogText.js";
import {
  Badge,
  Card,
  EmptyState,
  ImageField,
  LoadState,
  PageHeader,
  TextArea,
  TextInput,
  savedToast,
  useToast,
} from "./AdminUI.jsx";

const SITE = "qordictech.com";

function emptyPost() {
  return {
    slug: "",
    title: "",
    metaTitle: "",
    description: "",
    excerpt: "",
    category: "",
    datePublished: todayIso(),
    dateModified: todayIso(),
    readingMinutes: 1,
    image: null,
    imageAlt: "",
    relatedServices: [],
    body: [],
    faqs: [],
  };
}

function formatDate(value) {
  if (!value) return "";
  return new Date(`${value}T00:00:00Z`).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" });
}

/* ------------------------------------------------------------------ list */

function PostList({ posts, drafts, onOpen, onNew }) {
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState("all");
  const rows = useMemo(() => {
    const all = [
      ...drafts.map((post) => ({ post, state: "draft" })),
      ...posts.map((post) => ({ post, state: "published" })),
    ].sort((a, b) => (b.post.dateModified || "").localeCompare(a.post.dateModified || ""));
    const needle = query.trim().toLowerCase();
    return all.filter(
      ({ post, state }) =>
        (filter === "all" || filter === state) &&
        (!needle || `${post.title} ${post.category}`.toLowerCase().includes(needle)),
    );
  }, [posts, drafts, query, filter]);

  return (
    <>
      <PageHeader
        eyebrow="Website content"
        title="Blog"
        description="Write, edit and publish articles. Published articles get their own page, appear in the sitemap and are added to the chatbot's knowledge automatically."
        actions={
          <button className="admin-button admin-button-primary" onClick={onNew} type="button">
            <Plus size={16} aria-hidden="true" /> New article
          </button>
        }
      />
      <div className="mb-4 flex flex-wrap items-center gap-3">
        <label className="admin-input flex min-h-11 flex-1 items-center gap-2 sm:max-w-sm">
          <Search size={16} className="text-muted" aria-hidden="true" />
          <span className="sr-only">Search articles</span>
          <input className="w-full bg-transparent outline-none" onChange={(event) => setQuery(event.target.value)} placeholder="Search articles" value={query} />
        </label>
        <div className="admin-segment" role="group" aria-label="Filter by status">
          {[
            ["all", `All (${posts.length + drafts.length})`],
            ["published", `Published (${posts.length})`],
            ["draft", `Drafts (${drafts.length})`],
          ].map(([value, label]) => (
            <button aria-pressed={filter === value} className={filter === value ? "is-active" : ""} key={value} onClick={() => setFilter(value)} type="button">
              {label}
            </button>
          ))}
        </div>
      </div>

      {rows.length === 0 ? (
        <EmptyState
          action={<button className="admin-button admin-button-primary" onClick={onNew} type="button"><Plus size={16} aria-hidden="true" /> Write the first one</button>}
          description="Nothing matches. Try another search, or start a new article."
          icon={Newspaper}
          title="No articles found"
        />
      ) : (
        <ul className="grid gap-3">
          {rows.map(({ post, state }) => (
            <li key={`${state}-${post.slug}`}>
              <button className="admin-post-row" onClick={() => onOpen(post, state)} type="button">
                {post.image ? <img alt="" src={post.image} /> : <span className="admin-post-thumb"><Newspaper size={18} aria-hidden="true" /></span>}
                <span className="min-w-0 flex-1">
                  <span className="block truncate font-bold text-ink">{post.title || "Untitled article"}</span>
                  <span className="mt-1 flex flex-wrap items-center gap-2 text-xs text-muted">
                    <Badge tone={state === "published" ? "success" : "warning"}>{state === "published" ? "Published" : "Draft"}</Badge>
                    {post.category && <span>{post.category}</span>}
                    <span>Updated {formatDate(post.dateModified)}</span>
                    <span>{post.readingMinutes} min read</span>
                  </span>
                </span>
                <FilePen className="shrink-0 text-muted" size={18} aria-hidden="true" />
              </button>
            </li>
          ))}
        </ul>
      )}
    </>
  );
}

/* ------------------------------------------------------------------ editor */

const TOOLBAR = [
  { icon: Heading2, label: "Heading", insert: "## Section heading" },
  { icon: Heading3, label: "Sub-heading", insert: "### Sub-heading" },
  { icon: List, label: "Bullet list", insert: "- First point\n- Second point" },
  { icon: ListOrdered, label: "Numbered list", insert: "1. First step\n2. Second step" },
  { icon: MousePointerClick, label: "Call-to-action box", insert: "[cta] Planning a project? Get a tailored quote. | Get a quote | /start-project" },
];

function BodyEditor({ text, onChange }) {
  const ref = useRef(null);

  function insert(snippet) {
    const area = ref.current;
    const start = area?.selectionStart ?? text.length;
    const end = area?.selectionEnd ?? text.length;
    const before = text.slice(0, start).replace(/\n*$/, "");
    const after = text.slice(end).replace(/^\n*/, "");
    const next = `${before}${before ? "\n\n" : ""}${snippet}${after ? "\n\n" : ""}${after}`;
    onChange(next);
    requestAnimationFrame(() => {
      const position = (before ? before.length + 2 : 0) + snippet.length;
      area?.focus();
      area?.setSelectionRange(position, position);
    });
  }

  return (
    <div className="grid gap-2">
      <div className="admin-toolbar" role="toolbar" aria-label="Insert formatting">
        {TOOLBAR.map((tool) => (
          <button key={tool.label} onClick={() => insert(tool.insert)} title={tool.label} type="button">
            <tool.icon size={16} aria-hidden="true" />
            <span>{tool.label}</span>
          </button>
        ))}
      </div>
      <label className="sr-only" htmlFor="post-body">Article content</label>
      <textarea
        className="admin-input admin-textarea admin-writer"
        id="post-body"
        onChange={(event) => onChange(event.target.value)}
        placeholder={"Write your article here.\n\nLeave an empty line between paragraphs. Use the buttons above for headings, lists and a call-to-action box."}
        ref={ref}
        rows={22}
        value={text}
      />
      <p className="text-xs leading-relaxed text-muted">
        <code>## </code> heading · <code>### </code> sub-heading · <code>- </code> bullet · <code>1. </code> numbered ·{" "}
        <code>[cta] text | button | /link</code> call-to-action box. Leave an empty line between paragraphs.
      </p>
    </div>
  );
}

function SearchPreview({ post }) {
  return (
    <div className="admin-serp" aria-label="Google search preview">
      <p className="admin-serp-url">{SITE} › blog › {post.slug || "article-url"}</p>
      <p className="admin-serp-title">{post.metaTitle || post.title || "Article title"}</p>
      <p className="admin-serp-description">{post.description || "The meta description appears here in Google results."}</p>
    </div>
  );
}

function validate(post, blocks, takenSlugs) {
  const problems = [];
  if (post.title.trim().length < 5) problems.push("Add a title (at least 5 characters).");
  if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(post.slug)) problems.push("Add a URL slug using lowercase letters, numbers and dashes.");
  else if (takenSlugs.has(post.slug)) problems.push(`Another article already uses the URL /blog/${post.slug}.`);
  if (post.category.trim().length < 2) problems.push("Choose a category.");
  if (post.excerpt.trim().length < 10) problems.push("Write a short excerpt (shown on the blog list).");
  if (post.description.trim().length < 20) problems.push("Write a meta description (at least 20 characters) for Google.");
  if (post.description.length > 320) problems.push("Shorten the meta description to 320 characters or fewer.");
  if (!post.image) problems.push("Upload a cover image.");
  if (post.imageAlt.trim().length < 3) problems.push("Describe the cover image (alt text) for accessibility and SEO.");
  post.faqs.forEach((faq, index) => {
    if (faq.question.trim().length < 5 || faq.answer.trim().length < 5) problems.push(`Complete FAQ ${index + 1} (question and answer).`);
  });
  return [...problems, ...blockProblems(blocks)];
}

function PostEditor({ initial, state, posts, drafts, onClose }) {
  const notify = useToast();
  const [post, setPost] = useState(() => ({ ...emptyPost(), ...initial }));
  const [text, setText] = useState(() => blocksToText(initial.body || []));
  const [slugTouched, setSlugTouched] = useState(Boolean(initial.slug));
  const [view, setView] = useState("write");
  const [busy, setBusy] = useState("");
  const [problems, setProblems] = useState([]);
  const blocks = useMemo(() => textToBlocks(text), [text]);
  const originalSlug = initial.slug || null;
  const categories = useMemo(
    () => [...new Set([...posts.data, ...drafts.data].map((item) => item.category).filter(Boolean))].sort(),
    [posts.data, drafts.data],
  );
  const dirty = JSON.stringify({ ...post, body: blocks }) !== JSON.stringify({ ...emptyPost(), ...initial, body: initial.body || [] });
  useUnsavedChangesWarning(dirty);

  const update = (patch) => setPost((current) => ({ ...current, ...patch }));

  function setTitle(title) {
    update({ title, ...(slugTouched ? {} : { slug: slugify(title) }) });
  }

  function finalPost() {
    const clean = {
      ...post,
      title: post.title.trim(),
      metaTitle: (post.metaTitle || "").trim() || `${post.title.trim()} | Qordic Technologies`,
      body: blocks,
      readingMinutes: readingMinutes(blocks),
      dateModified: todayIso(),
      faqs: post.faqs.filter((faq) => faq.question.trim() || faq.answer.trim()),
    };
    if (clean.dateModified < clean.datePublished) clean.dateModified = clean.datePublished;
    if (!clean.markets?.length) delete clean.markets;
    return clean;
  }

  // Writes the post into one collection and removes it from the other, so an
  // article is always either published or a draft, never both.
  async function persist(target) {
    const clean = finalPost();
    const own = (item) => item.slug === originalSlug || item.slug === clean.slug;
    const otherPosts = posts.data.filter((item) => !own(item));
    const otherDrafts = drafts.data.filter((item) => !own(item));
    const taken = new Set([...otherPosts, ...otherDrafts].map((item) => item.slug));
    const found = validate(clean, blocks, taken);
    setProblems(found);
    if (found.length) {
      notify({ type: "error", title: "Please fix a few things first", message: found[0] });
      return;
    }

    setBusy(target);
    try {
      const destination = target === "published" ? posts : drafts;
      const source = target === "published" ? drafts : posts;
      const destinationList = target === "published" ? otherPosts : otherDrafts;
      const existingIndex = destination.data.findIndex(own);
      const nextList = [...destinationList];
      nextList.splice(existingIndex >= 0 ? existingIndex : 0, 0, clean);
      const result = await destination.save(nextList);
      if (source.data.some(own)) await source.save(source.data.filter((item) => !own(item)));
      notify(
        target === "published"
          ? savedToast(result, state === "published" ? "Article updated" : "Article")
          : { ...savedToast(result, "Draft"), message: "Drafts are not visible on the website." },
      );
      onClose();
    } catch (error) {
      notify({ type: "error", title: "Could not save", message: error.message });
      if (error.status === 409) {
        posts.reload();
        drafts.reload();
      }
    } finally {
      setBusy("");
    }
  }

  async function remove() {
    if (!originalSlug) return onClose();
    if (!window.confirm(`Delete "${post.title || "this article"}" permanently?`)) return;
    setBusy("delete");
    try {
      const collection = state === "published" ? posts : drafts;
      const result = await collection.save(collection.data.filter((item) => item.slug !== originalSlug));
      notify(savedToast(result, "Article deleted"));
      onClose();
    } catch (error) {
      notify({ type: "error", title: "Could not delete", message: error.message });
    } finally {
      setBusy("");
    }
  }

  function close() {
    if (dirty && !window.confirm("Discard your unsaved changes to this article?")) return;
    onClose();
  }

  const slugChanged = state === "published" && originalSlug && post.slug !== originalSlug;

  return (
    <div className="pb-24">
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <button className="admin-button admin-button-ghost" onClick={close} type="button">
          <ArrowLeft size={16} aria-hidden="true" /> All articles
        </button>
        <div className="flex flex-wrap items-center gap-2">
          <Badge tone={state === "published" ? "success" : "warning"}>{state === "published" ? "Published" : state === "draft" ? "Draft" : "New"}</Badge>
          {originalSlug && (
            <button className="admin-button admin-button-ghost text-danger" disabled={Boolean(busy)} onClick={remove} type="button">
              <Trash2 size={15} aria-hidden="true" /> Delete
            </button>
          )}
        </div>
      </div>

      <h1 className="sr-only">{originalSlug ? "Edit article" : "New article"}</h1>
      <label className="sr-only" htmlFor="post-title">Article title</label>
      <textarea
        className="admin-title-input"
        id="post-title"
        onChange={(event) => setTitle(event.target.value.replace(/\n/g, " "))}
        placeholder="Article title"
        rows={2}
        value={post.title}
      />

      {problems.length > 0 && (
        <div className="admin-card mt-4 border-red-500/40" role="alert">
          <p className="text-sm font-bold text-danger">Fix these before saving:</p>
          <ul className="mt-2 list-disc pl-5 text-sm text-muted">
            {problems.map((problem) => <li key={problem}>{problem}</li>)}
          </ul>
        </div>
      )}

      <div className="mt-6 grid gap-6 xl:grid-cols-[minmax(0,1fr)_360px]">
        <div className="grid min-w-0 gap-6 self-start">
          <Card
            actions={
              <div className="admin-segment" role="group" aria-label="Editor view">
                {[["write", "Write"], ["preview", "Preview"]].map(([value, label]) => (
                  <button aria-pressed={view === value} className={view === value ? "is-active" : ""} key={value} onClick={() => setView(value)} type="button">
                    {value === "preview" && <Eye size={14} aria-hidden="true" />} {label}
                  </button>
                ))}
              </div>
            }
            title="Content"
            description={`${readingMinutes(blocks)} min read · ${blocks.filter((block) => block.type === "h2").length} sections`}
          >
            {view === "write" ? (
              <BodyEditor onChange={setText} text={text} />
            ) : blocks.length ? (
              <div className="admin-preview">
                <BlogBody blocks={blocks} />
              </div>
            ) : (
              <p className="text-sm text-muted">Nothing to preview yet.</p>
            )}
          </Card>

          <Card
            actions={
              <button className="admin-button" onClick={() => update({ faqs: [...post.faqs, { question: "", answer: "" }] })} type="button">
                <Plus size={15} aria-hidden="true" /> Add question
              </button>
            }
            description="Optional. Shown at the end of the article and marked up for Google's FAQ results."
            title="Article FAQs"
          >
            {post.faqs.length === 0 ? (
              <p className="text-sm text-muted">No questions added.</p>
            ) : (
              <div className="grid gap-4">
                {post.faqs.map((faq, index) => (
                  <div className="admin-subcard" key={index}>
                    <TextInput
                      label={`Question ${index + 1}`}
                      onChange={(question) => update({ faqs: post.faqs.map((item, i) => (i === index ? { ...item, question } : item)) })}
                      value={faq.question}
                    />
                    <TextArea
                      className="mt-3"
                      label="Answer"
                      onChange={(answer) => update({ faqs: post.faqs.map((item, i) => (i === index ? { ...item, answer } : item)) })}
                      rows={3}
                      value={faq.answer}
                    />
                    <button className="admin-button admin-button-ghost mt-3 text-danger" onClick={() => update({ faqs: post.faqs.filter((_, i) => i !== index) })} type="button">
                      <Trash2 size={14} aria-hidden="true" /> Remove question
                    </button>
                  </div>
                ))}
              </div>
            )}
          </Card>
        </div>

        <div className="grid gap-6 self-start">
          <Card title="Cover image">
            <ImageField folder="blog" label="Image" hint="Landscape, at least 1200×675 px. JPG or WebP keeps it fast." onChange={(image) => update({ image })} value={post.image} />
            <TextInput className="mt-4" label="Image description (alt text)" max={300} onChange={(imageAlt) => update({ imageAlt })} placeholder="What the image shows" value={post.imageAlt} />
          </Card>

          <Card title="Details">
            <div className="grid gap-4">
              <TextInput
                hint={slugChanged ? "Changing the URL of a published article breaks links people already shared." : `qordictech.com/blog/${post.slug || "…"}`}
                label="URL slug"
                onChange={(value) => {
                  setSlugTouched(true);
                  update({ slug: slugify(value) });
                }}
                value={post.slug}
              />
              <div className="grid gap-1.5">
                <TextInput label="Category" list="blog-categories" onChange={(category) => update({ category })} placeholder="e.g. Software Development" value={post.category} />
                <datalist id="blog-categories">
                  {categories.map((category) => <option key={category} value={category} />)}
                </datalist>
              </div>
              <TextInput label="Publish date" onChange={(datePublished) => update({ datePublished })} type="date" value={post.datePublished} />
              <TextArea hint="Shown under the title and on the blog list." label="Excerpt" max={600} onChange={(excerpt) => update({ excerpt })} rows={3} value={post.excerpt} />
            </div>
          </Card>

          <Card description="How the article appears in Google." title="Search engine (SEO)">
            <div className="grid gap-4">
              <SearchPreview post={post} />
              <TextInput hint="Aim for 50-60 characters. Leave empty to use the title." label="SEO title" max={60} onChange={(metaTitle) => update({ metaTitle })} placeholder={`${post.title || "Title"} | Qordic Technologies`} value={post.metaTitle} />
              <TextArea hint="Aim for 140-160 characters." label="Meta description" max={160} onChange={(description) => update({ description })} rows={3} value={post.description} />
            </div>
          </Card>

          <Card description="Linked at the end of the article." title="Related services">
            <div className="grid gap-2">
              {servicePages.map((service) => {
                const checked = post.relatedServices.includes(service.slug);
                return (
                  <label className="flex items-center gap-2 text-sm text-ink" key={service.slug}>
                    <input
                      checked={checked}
                      className="size-4 accent-[#2563eb]"
                      disabled={!checked && post.relatedServices.length >= 6}
                      onChange={() =>
                        update({
                          relatedServices: checked
                            ? post.relatedServices.filter((slug) => slug !== service.slug)
                            : [...post.relatedServices, service.slug],
                        })
                      }
                      type="checkbox"
                    />
                    {service.navLabel}
                  </label>
                );
              })}
            </div>
          </Card>
        </div>
      </div>

      <div className="admin-savebar" role="region" aria-label="Article actions">
        <p className="hidden text-sm font-semibold sm:block">{dirty ? "Unsaved changes" : "No unsaved changes"}</p>
        <div className="flex flex-wrap gap-2">
          {state === "published" ? (
            <button className="admin-button admin-button-ghost" disabled={Boolean(busy)} onClick={() => persist("draft")} type="button">
              {busy === "draft" ? <LoaderCircle className="animate-spin" size={15} aria-hidden="true" /> : <Archive size={15} aria-hidden="true" />} Unpublish
            </button>
          ) : (
            <button className="admin-button admin-button-ghost" disabled={Boolean(busy)} onClick={() => persist("draft")} type="button">
              {busy === "draft" ? <LoaderCircle className="animate-spin" size={15} aria-hidden="true" /> : <Save size={15} aria-hidden="true" />} Save draft
            </button>
          )}
          <button className="admin-button admin-button-primary" disabled={Boolean(busy)} onClick={() => persist("published")} type="button">
            {busy === "published" ? <LoaderCircle className="animate-spin" size={15} aria-hidden="true" /> : <Rocket size={15} aria-hidden="true" />}
            {state === "published" ? "Update article" : "Publish"}
          </button>
        </div>
      </div>
    </div>
  );
}

export default function BlogManager() {
  const posts = useContentCollection("blog-posts");
  const drafts = useContentCollection("blog-drafts");
  const [editing, setEditing] = useState(null);

  return (
    <LoadState collection={posts}>
      <LoadState collection={drafts}>
        {posts.data && drafts.data && (
          editing ? (
            <PostEditor
              drafts={drafts}
              initial={editing.post}
              key={`${editing.state}-${editing.post.slug || "new"}`}
              onClose={() => setEditing(null)}
              posts={posts}
              state={editing.state}
            />
          ) : (
            <PostList
              drafts={drafts.data}
              onNew={() => setEditing({ post: emptyPost(), state: "new" })}
              onOpen={(post, state) => setEditing({ post, state })}
              posts={posts.data}
            />
          )
        )}
      </LoadState>
    </LoadState>
  );
}
