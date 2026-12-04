import { ArrowLeft, ArrowUpRight, CalendarDays, Clock } from "lucide-react";
import { Helmet } from "react-helmet-async";
import { Link } from "react-router-dom";
import { Accordion } from "../components/sections/shared/Accordion.jsx";
import { Button } from "../components/ui/Button.jsx";
import { Container } from "../components/ui/Container.jsx";
import { Section } from "../components/ui/Section.jsx";
import { blogPostPath, blogPosts, formatPostDate, getBlogPost } from "../data/blog-posts.js";
import { siteUrl } from "../data/pages.js";
import { getServicePage, servicePagePath } from "../data/service-pages.js";

function slugify(text) {
  return text.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
}

function Block({ block }) {
  switch (block.type) {
    case "h2":
      return <h2 id={slugify(block.text)}>{block.text}</h2>;
    case "h3":
      return <h3>{block.text}</h3>;
    case "ul":
      return <ul>{block.items.map((item) => <li key={item}>{item}</li>)}</ul>;
    case "ol":
      return <ol>{block.items.map((item) => <li key={item}>{item}</li>)}</ol>;
    case "cta":
      return (
        <aside className="blog-cta">
          <p>{block.text}</p>
          <Button to={block.to}>
            {block.label}
            <ArrowUpRight aria-hidden="true" size={16} />
          </Button>
        </aside>
      );
    default:
      return <p>{block.text}</p>;
  }
}

export default function BlogPostPage({ slug }) {
  const post = getBlogPost(slug);
  if (!post) return null;

  const pageUrl = `${siteUrl}${blogPostPath(post.slug)}`;
  const headings = post.body.filter((block) => block.type === "h2");
  const services = post.relatedServices.map(getServicePage).filter(Boolean);
  const morePosts = blogPosts.filter((item) => item.slug !== post.slug).slice(0, 3);
  const wordCount = post.body
    .map((block) => [block.text, ...(block.items || [])].join(" "))
    .join(" ")
    .split(/\s+/)
    .filter(Boolean).length;

  const articleSchema = {
    "@context": "https://schema.org",
    "@type": "BlogPosting",
    "@id": `${pageUrl}#article`,
    mainEntityOfPage: { "@id": `${pageUrl}#webpage` },
    headline: post.title,
    description: post.description,
    image: [`${siteUrl}${post.image}`],
    datePublished: post.datePublished,
    dateModified: post.dateModified,
    articleSection: post.category,
    wordCount,
    inLanguage: "en",
    author: {
      "@type": "Organization",
      "@id": `${siteUrl}/#organization`,
      name: "Qordic Technologies",
      url: `${siteUrl}/`,
    },
    publisher: { "@id": `${siteUrl}/#organization` },
  };
  const faqSchema = post.faqs?.length && {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    "@id": `${pageUrl}#faq`,
    mainEntity: post.faqs.map((item) => ({
      "@type": "Question",
      name: item.question,
      acceptedAnswer: { "@type": "Answer", text: item.answer },
    })),
  };

  return (
    <main id="main">
      <Helmet>
        <script type="application/ld+json">
          {JSON.stringify(faqSchema ? [articleSchema, faqSchema] : [articleSchema])}
        </script>
      </Helmet>

      <article>
        <header className="border-b border-line/60 pb-10 pt-14 sm:pt-20">
          <Container className="max-w-[860px]">
            <Link className="inline-flex min-h-11 items-center gap-2 text-sm font-semibold text-violet-strong" to="/blog">
              <ArrowLeft aria-hidden="true" size={16} /> All articles
            </Link>
            <p className="mt-4 text-xs font-extrabold uppercase tracking-[0.14em] text-violet-strong">
              {post.category}
            </p>
            <h1 className="mt-3 text-3xl font-extrabold leading-tight tracking-tight text-ink sm:text-5xl">
              {post.title}
            </h1>
            <p className="mt-5 text-lg leading-relaxed text-muted">{post.excerpt}</p>
            <div className="mt-6 flex flex-wrap items-center gap-x-6 gap-y-2 text-sm text-muted">
              <span>By <Link className="font-semibold text-ink hover:text-violet-strong" to="/about">Qordic Technologies</Link></span>
              <span className="inline-flex items-center gap-1.5">
                <CalendarDays aria-hidden="true" size={15} />
                <time dateTime={post.dateModified}>
                  {post.dateModified !== post.datePublished ? "Updated " : ""}
                  {formatPostDate(post.dateModified)}
                </time>
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Clock aria-hidden="true" size={15} /> {post.readingMinutes} min read
              </span>
            </div>
          </Container>
        </header>

        <Container className="max-w-[860px]">
          <figure className="service-image-frame mt-10">
            <img
              alt={post.imageAlt}
              className="service-image"
              decoding="async"
              height="800"
              src={post.image}
              width="1200"
            />
          </figure>

          <nav aria-label="Table of contents" className="blog-toc mt-10">
            <h2>In this article</h2>
            <ul>
              {headings.map((heading) => (
                <li key={heading.text}>
                  <a href={`#${slugify(heading.text)}`}>{heading.text}</a>
                </li>
              ))}
            </ul>
          </nav>

          <div className="blog-prose mt-10">
            {post.body.map((block, index) => (
              <Block block={block} key={`${block.type}-${index}`} />
            ))}
          </div>

          {post.faqs?.length > 0 && (
            <section aria-labelledby="post-faq-title" className="mt-14">
              <h2 className="mb-6 text-2xl font-extrabold text-ink" id="post-faq-title">
                Frequently asked questions
              </h2>
              <Accordion items={post.faqs} defaultOpen={-1} />
            </section>
          )}
        </Container>
      </article>

      <Section as="section" aria-labelledby="post-related-title">
        <Container className="max-w-[860px]">
          <h2 className="text-2xl font-extrabold text-ink" id="post-related-title">
            Related services
          </h2>
          <ul className="mt-5 grid gap-3 sm:grid-cols-3">
            {services.map((service) => (
              <li key={service.slug}>
                <Link
                  className="flex h-full items-start justify-between gap-3 rounded-card border border-line bg-surface p-5 font-semibold text-ink transition-colors hover:border-violet"
                  to={servicePagePath(service.slug)}
                >
                  <span>{service.navLabel}</span>
                  <ArrowUpRight aria-hidden="true" className="shrink-0 text-violet-strong" size={18} />
                </Link>
              </li>
            ))}
          </ul>

          {morePosts.length > 0 && (
            <>
              <h2 className="mt-14 text-2xl font-extrabold text-ink">More from the blog</h2>
              <ul className="mt-5 grid gap-3">
                {morePosts.map((item) => (
                  <li key={item.slug}>
                    <Link
                      className="flex items-start justify-between gap-3 rounded-card border border-line bg-surface p-5 font-semibold text-ink transition-colors hover:border-violet"
                      to={blogPostPath(item.slug)}
                    >
                      <span>{item.title}</span>
                      <ArrowUpRight aria-hidden="true" className="shrink-0 text-violet-strong" size={18} />
                    </Link>
                  </li>
                ))}
              </ul>
            </>
          )}
        </Container>
      </Section>
    </main>
  );
}
