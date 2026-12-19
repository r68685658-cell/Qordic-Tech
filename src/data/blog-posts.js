// Blog articles live in src/content/blog-posts.json so the admin console can publish
// them (it commits that file to GitHub, which redeploys the site). Unpublished drafts
// are kept in blog-drafts.json, which the public site never imports.
// Body blocks: { type: "p" | "h2" | "h3" | "ul" | "ol" | "cta", ... }
// Routes, sitemap, schema and chatbot knowledge update automatically.
import posts from "../content/blog-posts.json" with { type: "json" };

export const blogPosts = posts;

export function getBlogPost(slug) {
  return blogPosts.find((post) => post.slug === slug);
}

export function blogPostPath(slug) {
  return `/blog/${slug}`;
}

const dateFormatter = new Intl.DateTimeFormat("en-GB", {
  day: "numeric",
  month: "long",
  year: "numeric",
  timeZone: "UTC",
});

export function formatPostDate(value) {
  return dateFormatter.format(new Date(`${value}T00:00:00Z`));
}
