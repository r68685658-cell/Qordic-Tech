import { Helmet } from "react-helmet-async";
import { useTheme } from "./ThemeProvider.jsx";
import { businessInfo } from "../../data/business.js";
import { organizationSchema, siteUrl, websiteSchema } from "../../data/pages.js";

const defaultSocialImage = `${siteUrl}/assets/brand/qordic-social-share.png`;
const defaultSocialImageAlt = "Qordic Technologies wordmark on a dark blue and violet background.";

function absoluteUrl(path) {
  if (!path) return null;
  return /^https?:\/\//.test(path) ? path : `${siteUrl}${path}`;
}

export function PageMeta({ page }) {
  const { theme } = useTheme();
  const canonicalUrl = page.path
    ? `${siteUrl}${page.path === "/" ? "/" : page.path}`
    : null;
  const schemaNodes = Array.isArray(page.schema) ? page.schema : page.schema ? [page.schema] : [];
  const breadcrumbLabel = page.label || page.title.replace(/\s*\|.*$/, "").trim();
  const crumbs = [
    { name: "Home", path: "/" },
    ...(page.breadcrumbs || []),
    { name: breadcrumbLabel, path: page.path },
  ];
  const breadcrumbSchema = canonicalUrl && page.path !== "/" && {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    "@id": `${canonicalUrl}#breadcrumb`,
    itemListElement: crumbs.map((crumb, index) => ({
      "@type": "ListItem",
      position: index + 1,
      name: crumb.name,
      item: absoluteUrl(crumb.path === "/" ? "/" : crumb.path),
    })),
  };
  const socialImage = page.image ? absoluteUrl(page.image) : defaultSocialImage;
  const socialImageAlt = page.image ? page.imageAlt || page.title : defaultSocialImageAlt;
  const webPageSchema = canonicalUrl && {
    "@context": "https://schema.org",
    "@type": page.path === "/about" ? "AboutPage" : page.path === "/contact" ? "ContactPage" : "WebPage",
    "@id": `${canonicalUrl}#webpage`,
    url: canonicalUrl,
    name: page.title,
    description: page.description,
    inLanguage: "en",
    isPartOf: { "@id": `${siteUrl}/#website` },
    about: { "@id": `${siteUrl}/#organization` },
    primaryImageOfPage: { "@type": "ImageObject", url: socialImage },
    ...(breadcrumbSchema ? { breadcrumb: { "@id": breadcrumbSchema["@id"] } } : {}),
    ...(page.article
      ? { datePublished: page.article.published, dateModified: page.article.modified }
      : {}),
  };
  const schema = canonicalUrl
    ? [
        websiteSchema,
        organizationSchema,
        webPageSchema,
        ...(breadcrumbSchema ? [breadcrumbSchema] : []),
        ...schemaNodes,
      ]
    : [];
  const robots = page.noindex
    ? "noindex, follow"
    : "index, follow";
  const ogType = page.ogType || "website";

  return (
    <Helmet>
      <title>{page.title}</title>
      <meta name="description" content={page.description} />
      <meta name="robots" content={robots} />
      {!page.noindex && (
        <meta
          name="googlebot"
          content="index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1"
        />
      )}
      {canonicalUrl && <link rel="canonical" href={canonicalUrl} />}
      {canonicalUrl && <link rel="alternate" hrefLang="en" href={canonicalUrl} />}
      {canonicalUrl && <link rel="alternate" hrefLang="x-default" href={canonicalUrl} />}
      {canonicalUrl && <meta property="og:url" content={canonicalUrl} />}
      <meta property="og:type" content={ogType} />
      <meta property="og:locale" content="en_US" />
      <meta property="og:title" content={page.title} />
      <meta property="og:description" content={page.description} />
      <meta property="og:site_name" content={businessInfo.name} />
      <meta property="og:image" content={socialImage} />
      <meta property="og:image:secure_url" content={socialImage} />
      {!page.image && <meta property="og:image:type" content="image/png" />}
      {!page.image && <meta property="og:image:width" content="1200" />}
      {!page.image && <meta property="og:image:height" content="630" />}
      <meta property="og:image:alt" content={socialImageAlt} />
      {page.article && <meta property="article:published_time" content={page.article.published} />}
      {page.article && <meta property="article:modified_time" content={page.article.modified} />}
      {page.article?.section && <meta property="article:section" content={page.article.section} />}
      {page.article && <meta property="article:publisher" content={siteUrl} />}
      <meta name="twitter:card" content="summary_large_image" />
      <meta name="twitter:title" content={page.title} />
      <meta name="twitter:description" content={page.description} />
      <meta name="twitter:image" content={socialImage} />
      <meta name="twitter:image:alt" content={socialImageAlt} />
      <meta
        name="theme-color"
        content={theme === "dark" ? "#06111f" : "#f7fbff"}
      />
      {schema.length > 0 && (
        <script type="application/ld+json">{JSON.stringify(schema)}</script>
      )}
    </Helmet>
  );
}
