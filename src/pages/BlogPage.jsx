import { ArrowUpRight, Clock } from "lucide-react";
import { Helmet } from "react-helmet-async";
import { Link } from "react-router-dom";
import { PageHero } from "../components/sections/shared/PageHero.jsx";
import { Container } from "../components/ui/Container.jsx";
import { Section } from "../components/ui/Section.jsx";
import { blogPageHero, blogSectionContent } from "../data/blog.js";
import { blogPostPath, blogPosts, formatPostDate } from "../data/blog-posts.js";
import { siteUrl } from "../data/pages.js";

export default function BlogPage() {
  const posts = [...blogPosts].sort((a, b) => b.datePublished.localeCompare(a.datePublished));
  const blogSchema = {
    "@context": "https://schema.org",
    "@type": "Blog",
    "@id": `${siteUrl}/blog#blog`,
    name: "Qordic Technologies Blog",
    url: `${siteUrl}/blog`,
    publisher: { "@id": `${siteUrl}/#organization` },
    blogPost: posts.map((post) => ({
      "@type": "BlogPosting",
      headline: post.title,
      url: `${siteUrl}${blogPostPath(post.slug)}`,
      datePublished: post.datePublished,
      dateModified: post.dateModified,
    })),
  };

  return (
    <main id="main">
      <Helmet>
        <script type="application/ld+json">{JSON.stringify(blogSchema)}</script>
      </Helmet>
      <PageHero {...blogPageHero} />
      <Section as="section" id="articles" aria-labelledby="blog-title">
        <Container>
          <div className="mb-9">
            <p className="mb-3 text-xs font-extrabold uppercase tracking-[0.14em] text-violet-strong">
              {blogSectionContent.eyebrow}
            </p>
            <h2
              className="text-3xl font-extrabold leading-tight tracking-tight text-ink sm:text-4xl"
              id="blog-title"
            >
              {blogSectionContent.title}{" "}
              <span className="bg-brand-gradient bg-clip-text text-transparent">
                {blogSectionContent.accent}
              </span>
            </h2>
          </div>
          <ul className="grid gap-6 sm:grid-cols-2">
            {posts.map((post) => (
              <li key={post.slug}>
                <article className="group relative flex h-full flex-col overflow-hidden rounded-card border border-line bg-surface shadow-card transition-colors hover:border-violet">
                  <img
                    alt={post.imageAlt}
                    className="aspect-[16/9] w-full object-cover"
                    decoding="async"
                    height="675"
                    loading="lazy"
                    src={post.image}
                    width="1200"
                  />
                  <div className="flex flex-1 flex-col p-6">
                    <p className="text-xs font-extrabold uppercase tracking-[0.12em] text-violet-strong">
                      {post.category}
                    </p>
                    <h3 className="mt-2 text-xl font-bold leading-snug text-ink">
                      <Link className="after:absolute after:inset-0 focus-visible:outline-none" to={blogPostPath(post.slug)}>
                        {post.title}
                      </Link>
                    </h3>
                    <p className="mt-3 flex-1 text-sm leading-relaxed text-muted">{post.excerpt}</p>
                    <div className="mt-5 flex items-center justify-between text-xs text-muted">
                      <span className="inline-flex items-center gap-3">
                        <time dateTime={post.datePublished}>{formatPostDate(post.datePublished)}</time>
                        <span className="inline-flex items-center gap-1"><Clock aria-hidden="true" size={13} />{post.readingMinutes} min</span>
                      </span>
                      <span className="inline-flex items-center gap-1 font-bold text-violet-strong">
                        Read article <ArrowUpRight aria-hidden="true" size={15} />
                      </span>
                    </div>
                  </div>
                </article>
              </li>
            ))}
          </ul>
        </Container>
      </Section>
    </main>
  );
}
