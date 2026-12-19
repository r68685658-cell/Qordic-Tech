// Generates public/sitemap.xml and public/llms.txt from the route data, so every
// new service page or blog post is automatically discoverable. Runs before `vite build`.
import { writeFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { blogPostPath, blogPosts } from "../src/data/blog-posts.js";
import { businessInfo } from "../src/data/business.js";
import { marketPagePath, marketPages } from "../src/data/market-pages.js";
import { pages, siteLastModified, siteUrl } from "../src/data/pages.js";
import { servicePagePath, servicePages } from "../src/data/service-pages.js";
import { serviceDetails } from "../src/data/services.js";

const publicDirectory = fileURLToPath(new URL("../public/", import.meta.url));

function xmlEscape(value) {
  return String(value)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");
}

function pageUrl(page) {
  return `${siteUrl}${page.path === "/" ? "/" : page.path}`;
}

function imagesFor(page) {
  if (page.kind === "service") {
    const service = servicePages.find((item) => item.slug === page.slug);
    const details = serviceDetails.find((item) => item.id === service?.detailsId);
    return details?.image ? [{ loc: details.image, title: details.imageAlt }] : [];
  }
  if ((page.kind === "post" || page.kind === "portfolio") && page.image) {
    return [{ loc: page.image, title: page.imageAlt }];
  }
  if (page.path === "/") {
    return [{ loc: "/assets/brand/qordic-mark.png", title: "Qordic Technologies logo" }];
  }
  return [];
}

const indexable = pages.filter((page) => !page.noindex);

const sitemap = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">
${indexable
  .map((page) => {
    const images = imagesFor(page)
      .map(
        (image) =>
          `\n    <image:image><image:loc>${xmlEscape(`${siteUrl}${image.loc}`)}</image:loc><image:title>${xmlEscape(image.title)}</image:title></image:image>`,
      )
      .join("");
    return `  <url>
    <loc>${xmlEscape(pageUrl(page))}</loc>
    <lastmod>${page.lastmod || siteLastModified}</lastmod>
    <changefreq>${page.changefreq || "monthly"}</changefreq>
    <priority>${page.priority || "0.5"}</priority>${images}
  </url>`;
  })
  .join("\n")}
</urlset>
`;

const llms = `# ${businessInfo.name} (${businessInfo.alternateName})

> ${businessInfo.description}

- Website: ${siteUrl}/
- Based in: ${businessInfo.countryName}; serves clients in the United States, United Kingdom, Europe, UAE and Saudi Arabia (remote delivery)
- Phone / WhatsApp: ${businessInfo.telephoneDisplay}
- Contact: ${siteUrl}/contact
- Start a project: ${siteUrl}/start-project
${businessInfo.socialLinks.map((link) => `- ${link.name}: ${link.url}`).join("\n")}

${businessInfo.name} is also known as "${businessInfo.alternateName}" and "Qordic". Pricing is quoted per project after a scoping conversation.

## Services

${servicePages
  .map((service) => `- [${service.navLabel}](${siteUrl}${servicePagePath(service.slug)}): ${service.description}`)
  .join("\n")}

## Markets served

${marketPages
  .map((market) => `- [${market.market}](${siteUrl}${marketPagePath(market.slug)}): ${market.description}`)
  .join("\n")}

## Company

- [About](${siteUrl}/about): Who Qordic Technologies is and what it offers.
- [Process](${siteUrl}/process): How projects move from discovery to launch and support.
- [Solutions](${siteUrl}/solutions): Industry solutions for real estate, healthcare, e-commerce and AI agents.
- [Global delivery](${siteUrl}/global): Remote, timezone-aware delivery for international clients.
- [FAQ](${siteUrl}/faq): Pricing, timelines, security, code ownership and support.

## Guides

${blogPosts
  .map((post) => `- [${post.title}](${siteUrl}${blogPostPath(post.slug)}): ${post.description}`)
  .join("\n")}
`;

await writeFile(path.join(publicDirectory, "sitemap.xml"), sitemap, "utf8");
await writeFile(path.join(publicDirectory, "llms.txt"), llms, "utf8");
console.log(`Generated sitemap.xml (${indexable.length} URLs) and llms.txt.`);
