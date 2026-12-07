import { ScrambleText } from "../components/sections/shared/ScrambleText.jsx";
import { SplitWords } from "../components/sections/shared/SplitWords.jsx";
import { ArrowUpRight, Check, Clock } from "lucide-react";
import { Helmet } from "react-helmet-async";
import { Link } from "react-router-dom";
import { Accordion } from "../components/sections/shared/Accordion.jsx";
import { CTASection } from "../components/sections/shared/CTASection.jsx";
import { FeatureGrid } from "../components/sections/shared/FeatureGrid.jsx";
import { PageHero } from "../components/sections/shared/PageHero.jsx";
import { Container } from "../components/ui/Container.jsx";
import { Section } from "../components/ui/Section.jsx";
import { blogPostPath, blogPosts } from "../data/blog-posts.js";
import { businessInfo } from "../data/business.js";
import { getMarketPage, marketPagePath, marketPages } from "../data/market-pages.js";
import { siteUrl } from "../data/pages.js";
import { getServicePage, servicePagePath } from "../data/service-pages.js";
import { servicesLeadForm } from "../data/services.js";

function SectionHeading({ eyebrow, title, description, id }) {
  return (
    <div className="mb-8 max-w-3xl md:mb-10">
      <p className="mb-3 text-xs font-extrabold uppercase tracking-[0.14em] text-violet-strong">
        <ScrambleText text={eyebrow} />
      </p>
      <h2
        className="text-3xl font-extrabold leading-tight tracking-tight text-ink sm:text-4xl"
        id={id}
      >
        <SplitWords text={title} />
      </h2>
      {description && <p className="mt-4 max-w-prose text-muted">{description}</p>}
    </div>
  );
}

export default function MarketLandingPage({ slug }) {
  const market = getMarketPage(slug);
  if (!market) return null;

  const pageUrl = `${siteUrl}${marketPagePath(market.slug)}`;
  const quoteLink = `/start-project?message=${encodeURIComponent(`We are based in ${market.shortName} and would like to discuss a project.`)}`;
  const services = market.services.map(getServicePage).filter(Boolean);
  const otherMarkets = marketPages.filter((item) => item.slug !== market.slug);
  const guides = blogPosts.filter((post) => post.markets?.includes(market.slug));

  const serviceSchema = {
    "@context": "https://schema.org",
    "@type": "Service",
    "@id": `${pageUrl}#service`,
    name: `Software development for ${market.shortName}`,
    serviceType: "Software development",
    description: market.description,
    url: pageUrl,
    provider: { "@id": `${siteUrl}/#organization` },
    areaServed: market.areaServed,
    availableChannel: {
      "@type": "ServiceChannel",
      serviceUrl: `${siteUrl}/contact`,
      servicePhone: { "@type": "ContactPoint", telephone: businessInfo.telephone },
    },
    hasOfferCatalog: {
      "@type": "OfferCatalog",
      name: `Services for clients in ${market.shortName}`,
      itemListElement: services.map((service) => ({
        "@type": "Offer",
        itemOffered: {
          "@type": "Service",
          name: service.navLabel,
          url: `${siteUrl}${servicePagePath(service.slug)}`,
        },
      })),
    },
  };
  const faqSchema = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    "@id": `${pageUrl}#faq`,
    mainEntity: market.faqs.map((item) => ({
      "@type": "Question",
      name: item.question,
      acceptedAnswer: { "@type": "Answer", text: item.answer },
    })),
  };

  return (
    <main id="main">
      <Helmet>
        <script type="application/ld+json">{JSON.stringify([serviceSchema, faqSchema])}</script>
      </Helmet>

      <PageHero
        eyebrow={market.eyebrow}
        title={market.heading}
        accent={market.accent}
        description={market.intro}
        primaryAction={{ label: "Get a tailored quote", to: quoteLink }}
        secondaryAction={{ label: "See working hours", href: "#hours" }}
        note="Scope, timeline and pricing are agreed with you in writing before work begins."
      />

      <Section as="section" aria-labelledby="market-overview-title">
        <Container className="max-w-content">
          <SectionHeading
            eyebrow="Overview"
            id="market-overview-title"
            title={`Why companies in ${market.shortName} work with Qordic Technologies`}
          />
          {market.overview.map((paragraph) => (
            <p className="mt-4 max-w-prose leading-relaxed text-muted" key={paragraph.slice(0, 32)}>
              {paragraph}
            </p>
          ))}
        </Container>
      </Section>

      <Section as="section" className="bg-surface/55" id="hours" aria-labelledby="hours-title">
        <Container>
          <SectionHeading
            eyebrow="Time zones"
            id="hours-title"
            title={market.timezone.title}
            description={market.timezone.description}
          />
          <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {market.timezone.rows.map((row) => (
              <li className="rounded-card border border-line bg-surface p-5" key={row.zone}>
                <p className="flex items-center gap-2 font-semibold text-ink">
                  <Clock aria-hidden="true" className="text-violet-strong" size={18} />
                  {row.zone}
                </p>
                <p className="mt-2 text-sm leading-relaxed text-muted">{row.overlap}</p>
              </li>
            ))}
          </ul>
        </Container>
      </Section>

      <Section as="section" aria-labelledby="benefits-title">
        <Container>
          <SectionHeading
            eyebrow="How we work with you"
            id="benefits-title"
            title={`What clients in ${market.shortName} get`}
          />
          <FeatureGrid items={market.benefits} columns={3} />
        </Container>
      </Section>

      <Section as="section" className="bg-surface/55" aria-labelledby="considerations-title">
        <Container className="max-w-content">
          <SectionHeading
            eyebrow="Planned in from the start"
            id="considerations-title"
            title={`Requirements we plan for in ${market.shortName}`}
          />
          <ul className="grid gap-3">
            {market.considerations.map((item) => (
              <li className="flex items-start gap-3 text-ink" key={item}>
                <span className="mt-0.5 grid size-6 shrink-0 place-items-center rounded-full bg-violet/10 text-violet-strong">
                  <Check aria-hidden="true" size={14} />
                </span>
                <span className="leading-relaxed">{item}</span>
              </li>
            ))}
          </ul>
        </Container>
      </Section>

      <Section as="section" aria-labelledby="market-services-title">
        <Container>
          <SectionHeading
            eyebrow="Services"
            id="market-services-title"
            title={`Popular services for clients in ${market.shortName}`}
          />
          <FeatureGrid
            columns={3}
            linked
            items={services.map((service) => ({
              icon: "sparkles",
              title: service.navLabel,
              description: service.description,
              link: { label: "View service", to: servicePagePath(service.slug) },
            }))}
          />
          {guides.length > 0 && (
            <div className="mt-12">
              <h3 className="text-xl font-bold text-ink">Helpful guides</h3>
              <ul className="mt-4 grid gap-3 sm:grid-cols-2">
                {guides.map((post) => (
                  <li key={post.slug}>
                    <Link
                      className="flex h-full items-start justify-between gap-3 rounded-card border border-line bg-surface p-5 font-semibold text-ink transition-colors hover:border-violet"
                      to={blogPostPath(post.slug)}
                    >
                      <span>{post.title}</span>
                      <ArrowUpRight aria-hidden="true" className="shrink-0 text-violet-strong" size={18} />
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </Container>
      </Section>

      <Section as="section" className="bg-surface/55" aria-labelledby="market-faq-title">
        <Container className="max-w-content">
          <SectionHeading
            eyebrow="FAQs"
            id="market-faq-title"
            title={`Working with Qordic Tech from ${market.shortName}: FAQs`}
          />
          <Accordion items={market.faqs} defaultOpen={0} />
          <p className="mt-6 text-sm text-muted">
            Also serving:{" "}
            {otherMarkets.map((item, index) => (
              <span key={item.slug}>
                <Link className="font-semibold text-violet-strong hover:underline" to={marketPagePath(item.slug)}>
                  {item.navLabel}
                </Link>
                {index < otherMarkets.length - 1 ? ", " : "."}
              </span>
            ))}
          </p>
        </Container>
      </Section>

      <CTASection
        eyebrow="Start with a conversation"
        title={`Planning a project in ${market.shortName}?`}
        description="Share what you're trying to build or improve. We'll clarify the scope, agree meeting times that suit your time zone and explain what a quote would involve."
        form={servicesLeadForm}
        id="market-contact"
      />
    </main>
  );
}
