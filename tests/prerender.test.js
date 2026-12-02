import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import path from "node:path";
import test from "node:test";
import { fileURLToPath } from "node:url";
import { businessInfo } from "../src/data/business.js";
import { pages } from "../src/data/pages.js";

const projectRoot = fileURLToPath(new URL("../", import.meta.url));
const outputDirectory = path.join(projectRoot, "dist");
const sitemap = await readFile(path.join(projectRoot, "public", "sitemap.xml"), "utf8");
const vercelConfig = JSON.parse(
  await readFile(path.join(projectRoot, "vercel.json"), "utf8"),
);

function routeHtml(routePath) {
  const routeDirectory = routePath === "/"
    ? outputDirectory
    : path.join(outputDirectory, routePath.slice(1));
  return readFile(path.join(routeDirectory, "index.html"), "utf8");
}

function decodeHtml(value) {
  return value
    .replace(/&amp;/g, "&")
    .replace(/&quot;/g, '"')
    .replace(/&#x27;/g, "'");
}

function getAttribute(tag, name) {
  const match = tag.match(new RegExp(`\\b${name}="([^"]*)"`, "i"));
  return match ? decodeHtml(match[1]) : null;
}

for (const page of pages) {
  test(`prerenders ${page.path} with unique metadata and content`, async () => {
    const html = await routeHtml(page.path);
    const titles = [...html.matchAll(/<title\b[^>]*>([\s\S]*?)<\/title>/gi)];
    const descriptions = [...html.matchAll(/<meta\b[^>]*>/gi)]
      .map(([tag]) => tag)
      .filter((tag) => getAttribute(tag, "name") === "description");
    const metaTags = [...html.matchAll(/<meta\b[^>]*>/gi)].map(([tag]) => tag);
    const openGraphTitle = metaTags.find(
      (tag) => getAttribute(tag, "property") === "og:title",
    );
    const twitterTitle = metaTags.find(
      (tag) => getAttribute(tag, "name") === "twitter:title",
    );
    const canonicals = [...html.matchAll(/<link\b[^>]*>/gi)]
      .map(([tag]) => tag)
      .filter((tag) => getAttribute(tag, "rel") === "canonical");
    const robots = [...html.matchAll(/<meta\b[^>]*>/gi)]
      .map(([tag]) => tag)
      .find((tag) => getAttribute(tag, "name") === "robots");
    const expectedCanonical = `https://qordictech.com${page.path === "/" ? "/" : page.path}`;
    const expectedRobots = page.noindex ? "noindex, follow" : "index, follow";

    assert.equal(titles.length, 1);
    assert.equal(decodeHtml(titles[0][1]), page.title);
    assert.equal(descriptions.length, 1);
    assert.equal(getAttribute(descriptions[0], "content"), page.description);
    assert.equal(getAttribute(openGraphTitle, "content"), page.title);
    assert.equal(getAttribute(twitterTitle, "content"), page.title);
    assert.equal(canonicals.length, 1);
    assert.equal(getAttribute(canonicals[0], "href"), expectedCanonical);
    assert.equal(getAttribute(robots, "content"), expectedRobots);
    assert.match(html, /<div id="root">[\s\S]*<h1\b/);
    assert.match(html, /application\/ld\+json/);
  });
}

test("sitemap contains every indexable route and excludes noindex routes", () => {
  const sitemapUrls = [...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)]
    .map(([, url]) => url);
  const expectedUrls = pages
    .filter((page) => !page.noindex)
    .map((page) => `https://qordictech.com${page.path === "/" ? "/" : page.path}`);

  assert.deepEqual(new Set(sitemapUrls), new Set(expectedUrls));
  assert.equal(sitemapUrls.length, expectedUrls.length);
});

test("Vercel maps each React route to its generated static HTML", () => {
  for (const page of pages.filter((route) => route.path !== "/")) {
    const rewrite = vercelConfig.services.app.rewrites.find(
      (item) => item.source === page.path,
    );
    assert.ok(rewrite, `Missing Vercel rewrite for ${page.path}`);
    assert.equal(rewrite.destination, `${page.path}/index.html`);
  }
});

test("Vercel serves admin routes from the app without indexing them", () => {
  const expectedDestinations = {
    "/admin/login": "/admin/login/index.html",
    "/admin/dashboard": "/admin/dashboard/index.html",
  };
  for (const [route, destination] of Object.entries(expectedDestinations)) {
    const rewrite = vercelConfig.services.app.rewrites.find(
      (item) => item.source === route,
    );
    assert.ok(rewrite, `Missing app rewrite for ${route}`);
    assert.equal(rewrite.destination, destination);
  }
  assert.ok(vercelConfig.redirects.some(
    (item) => item.source === "/admin" && item.destination === "/admin/login",
  ));
  assert.ok(vercelConfig.headers.some(
    (item) => item.source === "/admin"
      && item.headers.some((header) => header.key === "X-Robots-Tag" && header.value === "noindex, nofollow"),
  ));
  assert.ok(vercelConfig.headers.some(
    (item) => item.source === "/admin/(.*)"
      && item.headers.some((header) => header.key === "X-Robots-Tag" && header.value === "noindex, nofollow"),
  ));
});

for (const routePath of ["/admin/login", "/admin/dashboard"]) {
  test(`prerenders ${routePath} as private, route-specific HTML`, async () => {
    const routeDirectory = path.join(outputDirectory, routePath.slice(1));
    const html = await readFile(path.join(routeDirectory, "index.html"), "utf8");
    assert.match(html, /<meta\b[^>]*name="robots"[^>]*content="noindex, follow"/);
    assert.match(html, /<h1\b/);
    assert.doesNotMatch(html, /rel="canonical"/);
  });
}

test("homepage Organization JSON-LD matches visible company content and logo", async () => {
  const html = await routeHtml("/");
  const jsonLdBlocks = [...html.matchAll(
    /<script\b[^>]*type="application\/ld\+json"[^>]*>([\s\S]*?)<\/script>/gi,
  )].map(([, content]) => JSON.parse(content));
  const organization = jsonLdBlocks
    .flat()
    .find((schema) => schema["@type"] === "Organization");

  assert.ok(organization);
  assert.equal(organization.name, businessInfo.name);
  assert.equal(organization.alternateName, businessInfo.alternateName);
  assert.equal(organization.url, businessInfo.website);
  assert.equal(organization.logo.url, "https://qordictech.com/assets/brand/qordic-mark.png");
  assert.equal(organization.logo.width, 512);
  assert.equal(organization.logo.height, 512);
  assert.ok(html.includes(businessInfo.description));
});

test("About video uses optimized sources and a poster without autoplay", async () => {
  const html = await routeHtml("/about");

  assert.match(html, /poster="\/assets\/video\/qordic-company-poster\.jpg"/);
  assert.match(html, /src="\/assets\/video\/qordic-company\.webm" type="video\/webm"/);
  assert.match(html, /src="\/assets\/video\/qordic-company\.mp4" type="video\/mp4"/);
  assert.match(html, /preload="metadata"/);
  assert.doesNotMatch(html, /<video\b[^>]*\bautoplay\b/i);
});
