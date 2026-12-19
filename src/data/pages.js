import { businessInfo } from "./business.js";
import { blogPostPath, blogPosts } from "./blog-posts.js";
import { marketPagePath, marketPages } from "./market-pages.js";
import { servicePagePath, servicePages } from "./service-pages.js";
import { portfolioPath, portfolioProjects } from "./showcase.js";

export const siteUrl = "https://qordictech.com";
// Bump when site-wide content changes; used as <lastmod> for static pages in the sitemap.
export const siteLastModified = "2026-12-05";

export const organizationSchema = {
  "@context": "https://schema.org",
  "@type": "Organization",
  "@id": "https://qordictech.com/#organization",
  name: businessInfo.name,
  legalName: businessInfo.name,
  alternateName: [businessInfo.alternateName, "Qordic", "QordicTech", "Qordic Technologies Pakistan"],
  url: businessInfo.website,
  logo: {
    "@type": "ImageObject",
    "@id": "https://qordictech.com/#logo",
    url: "https://qordictech.com/assets/brand/qordic-mark.png",
    contentUrl: "https://qordictech.com/assets/brand/qordic-mark.png",
    width: 512,
    height: 512,
    caption: "Qordic Technologies",
  },
  image: { "@id": "https://qordictech.com/#logo" },
  description: businessInfo.description,
  telephone: businessInfo.telephone,
  ...(businessInfo.email ? { email: businessInfo.email } : {}),
  contactPoint: [
    {
      "@type": "ContactPoint",
      telephone: businessInfo.telephone,
      contactType: "customer service",
      areaServed: "Worldwide",
      availableLanguage: businessInfo.languages,
    },
    {
      "@type": "ContactPoint",
      telephone: businessInfo.telephone,
      contactType: "sales",
      areaServed: "Worldwide",
      availableLanguage: businessInfo.languages,
    },
  ],
  address: {
    "@type": "PostalAddress",
    addressCountry: businessInfo.country,
  },
  foundingLocation: { "@type": "Place", name: businessInfo.countryName },
  areaServed: businessInfo.areaServedSchema,
  slogan: "Software that fits how you work",
  knowsAbout: businessInfo.knowsAbout,
  ...(businessInfo.socialProfiles.length
    ? { sameAs: businessInfo.socialProfiles }
    : {}),
};

export const websiteSchema = {
  "@context": "https://schema.org",
  "@type": "WebSite",
  "@id": "https://qordictech.com/#website",
  url: businessInfo.website,
  name: "Qordic Technologies",
  alternateName: ["Qordic Tech", "Qordic", "QordicTech", "qordictech", "qordictech.com"],
  inLanguage: "en",
  publisher: { "@id": "https://qordictech.com/#organization" },
};

const servicesCrumb = { name: "Services", path: "/services" };
const blogCrumb = { name: "Blog", path: "/blog" };
const globalCrumb = { name: "Global", path: "/global" };
const portfolioCrumb = { name: "Portfolio", path: "/portfolio" };

const corePages = [
  {
    path: "/",
    label: "Home",
    title: "Qordic Technologies (Qordic Tech) | Software Company in Pakistan",
    description: businessInfo.metaDescription,
    changefreq: "weekly",
    priority: "1.0",
  },
  {
    path: "/services",
    label: "Services",
    title: "Software Development & Digital Services | Qordic Technologies",
    description:
      "Custom software, website and mobile app development, AI chatbots, real estate software, BPO, SEO, graphic design and video editing services by Qordic Technologies.",
    priority: "0.9",
  },
  {
    path: "/solutions",
    label: "Solutions",
    title: "Industry Software Solutions | Qordic Technologies",
    description:
      "Software solutions for real estate, healthcare, e-commerce, AI agents and more: see how Qordic Technologies shapes systems around each industry's workflow.",
    priority: "0.7",
  },
  {
    path: "/process",
    label: "Process",
    title: "Our Software Development Process | Qordic Technologies",
    description:
      "How Qordic Technologies delivers software: discovery, design, development, deployment and ongoing support, in clear stages with regular check-ins.",
    priority: "0.6",
  },
  {
    path: "/global",
    label: "Global",
    title: "Offshore Software Development for US, UK, EU & Gulf | Qordic Technologies",
    description:
      "Remote, timezone-aware software development from Qordic Technologies for clients in the United States, United Kingdom, Europe, UAE and Saudi Arabia.",
    priority: "0.6",
  },
  {
    path: "/about",
    label: "About",
    title: "About Qordic Technologies (Qordic Tech)",
    description:
      "About Qordic Technologies (Qordic Tech): a software company serving clients in the US, UK, Europe and the Gulf with software, web, mobile, AI, design and SEO services.",
    priority: "0.8",
  },
  {
    path: "/blog",
    label: "Blog",
    title: "Blog: Software, AI & Digital Growth Guides | Qordic Technologies",
    description:
      "Practical guides from Qordic Technologies on custom software, website and app development, AI chatbots, SEO and choosing the right technology partner.",
    changefreq: "weekly",
    priority: "0.7",
  },
  {
    path: "/faq",
    label: "FAQ",
    title: "Software Development FAQs | Qordic Technologies",
    description:
      "Answers about pricing, timelines, security, support, code ownership, NDAs and communication when working with Qordic Technologies.",
    priority: "0.6",
  },
  {
    path: "/estimate",
    label: "Estimate",
    title: "Estimate | Qordic Technologies",
    description:
      "Share project requirements with Qordic Technologies for custom software, real estate platforms, websites, mobile apps and AI chatbot projects.",
    noindex: true,
  },
  {
    path: "/contact",
    label: "Contact",
    title: "Contact Qordic Technologies | Get a Software Project Quote",
    description:
      `Contact Qordic Technologies by form or WhatsApp (${businessInfo.whatsappDisplay}) about custom software, websites, mobile apps, AI chatbots, SEO or business support.`,
    priority: "0.8",
  },
  {
    path: "/start-project",
    label: "Start a Project",
    title: "Start a Software Project | Qordic Technologies",
    description:
      "Tell Qordic Technologies about your software, website, mobile app, AI chatbot, design, SEO or video project and get a tailored scope and quote.",
    priority: "0.7",
  },
  {
    path: "/privacy",
    title: "Privacy Policy | Qordic Technologies",
    description: "Learn how Qordic Technologies describes handling information submitted through this website.",
    changefreq: "yearly",
    priority: "0.2",
  },
  {
    path: "/terms",
    title: "Terms & Conditions | Qordic Technologies",
    description: "Review the terms that govern use of the Qordic Technologies website.",
    changefreq: "yearly",
    priority: "0.2",
  },
];

const serviceLandingPages = servicePages.map((service) => ({
  path: servicePagePath(service.slug),
  label: service.navLabel,
  title: service.title,
  description: service.description,
  kind: "service",
  slug: service.slug,
  breadcrumbs: [servicesCrumb],
  priority: "0.9",
}));

const blogPostPages = blogPosts.map((post) => ({
  path: blogPostPath(post.slug),
  label: post.title,
  title: post.metaTitle,
  description: post.description,
  kind: "post",
  slug: post.slug,
  breadcrumbs: [blogCrumb],
  ogType: "article",
  image: post.image,
  imageAlt: post.imageAlt,
  article: {
    published: post.datePublished,
    modified: post.dateModified,
    section: post.category,
  },
  lastmod: post.dateModified,
  changefreq: "monthly",
  priority: "0.7",
}));

// The portfolio only exists once at least one project is published in the admin console.
const hasPortfolio = portfolioProjects.length > 0;

const portfolioPages = hasPortfolio
  ? [
      {
        path: portfolioPath(),
        label: "Portfolio",
        title: "Portfolio & Case Studies | Qordic Technologies",
        description:
          "Software, website, mobile app and AI projects delivered by Qordic Technologies: the challenge, the solution and the results for each client.",
        changefreq: "weekly",
        priority: "0.8",
      },
      ...portfolioProjects.map((project) => ({
        path: portfolioPath(project.slug),
        label: project.title,
        title: `${project.title} | Qordic Technologies Portfolio`,
        description: project.summary,
        kind: "portfolio",
        slug: project.slug,
        breadcrumbs: [portfolioCrumb],
        image: project.image || undefined,
        imageAlt: project.imageAlt || project.title,
        changefreq: "monthly",
        priority: "0.7",
      })),
    ]
  : [];

const marketLandingPages = marketPages.map((market) => ({
  path: marketPagePath(market.slug),
  label: market.navLabel,
  title: market.title,
  description: market.description,
  kind: "market",
  slug: market.slug,
  breadcrumbs: [globalCrumb],
  priority: "0.8",
}));

export const pages = [
  ...corePages,
  ...serviceLandingPages,
  ...marketLandingPages,
  ...blogPostPages,
  ...portfolioPages,
];

export const marketLinks = marketPages.map((market) => ({
  label: market.navLabel,
  to: marketPagePath(market.slug),
}));

export const navigationLinks = [
  { path: "/", label: "Home" },
  { path: "/services", label: "Services" },
  { path: "/about", label: "About" },
  ...(hasPortfolio ? [{ path: "/portfolio", label: "Portfolio" }] : []),
  { path: "/blog", label: "Blog" },
  { path: "/contact", label: "Contact" },
];

export const footerServiceLinks = servicePages.map((service) => ({
  label: service.navLabel,
  to: servicePagePath(service.slug),
}));

export const exploreLinks = [
  { label: "All Services", to: "/services" },
  { label: "Solutions", to: "/solutions" },
  { label: "Our Process", to: "/process" },
  { label: "Global Delivery", to: "/global" },
  ...marketPages.map((market) => ({
    label: `Clients in ${market.navLabel}`,
    to: marketPagePath(market.slug),
  })),
  ...(hasPortfolio ? [{ label: "Portfolio", to: "/portfolio" }] : []),
  { label: "Blog", to: "/blog" },
  { label: "FAQ", to: "/faq" },
];

export const companyLinks = [
  { label: "About", to: "/about" },
  { label: "Contact", to: "/contact" },
  { label: "Start a Project", to: "/start-project" },
  { label: "Privacy Policy", to: "/privacy" },
  { label: "Terms & Conditions", to: "/terms" },
];
