import { ScrambleText } from "../components/sections/shared/ScrambleText.jsx";
import { SplitWords } from "../components/sections/shared/SplitWords.jsx";
import { ArrowUpRight, Check } from "lucide-react";
import { Helmet } from "react-helmet-async";
import { Link } from "react-router-dom";
import { Accordion } from "../components/sections/shared/Accordion.jsx";
import { CTASection } from "../components/sections/shared/CTASection.jsx";
import { FeatureGrid } from "../components/sections/shared/FeatureGrid.jsx";
import { PageHero } from "../components/sections/shared/PageHero.jsx";
import { Reveal } from "../components/sections/shared/Reveal.jsx";
import { StepsTimeline } from "../components/sections/shared/StepsTimeline.jsx";
import { Container } from "../components/ui/Container.jsx";
import { Section } from "../components/ui/Section.jsx";
import { blogPostPath, blogPosts } from "../data/blog-posts.js";
import { businessInfo } from "../data/business.js";
import { siteUrl } from "../data/pages.js";
import {
  defaultServiceProcess,
  getServicePage,
  servicePagePath,
} from "../data/service-pages.js";
import { serviceAreas, serviceDetails, servicesLeadForm } from "../data/services.js";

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

export default function ServiceLandingPage({ slug }) {
  const service = getServicePage(slug);
  if (!service) return null;

  const details = serviceDetails.find((item) => item.id === service.detailsId);
  const pageUrl = `${siteUrl}${servicePagePath(service.slug)}`;
  const quoteLink = `/start-project?service=${encodeURIComponent(service.need)}`;
  const related = service.related
    .map((relatedSlug) => getServicePage(relatedSlug))
    .filter(Boolean);
  const relatedPosts = blogPosts.filter((post) =>
    post.relatedServices.includes(service.slug),
  );
  const areaFor = (relatedSlug) => {
    const relatedPage = getServicePage(relatedSlug);
    const relatedDetails = serviceDetails.find((item) => item.id === relatedPage?.detailsId);
    return serviceAreas.find((area) => area.href === relatedDetails?.id);
  };

  const serviceSchema = {
    "@context": "https://schema.org",
    "@type": "Service",
    "@id": `${pageUrl}#service`,
    name: service.navLabel,
    serviceType: service.serviceType,
    description: service.description,
    url: pageUrl,
    ...(details?.image ? { image: `${siteUrl}${details.image}` } : {}),
    provider: { "@id": `${siteUrl}/#organization` },
    brand: { "@id": `${siteUrl}/#organization` },
    areaServed: businessInfo.areaServedSchema,
    availableChannel: {
      "@type": "ServiceChannel",
      serviceUrl: `${siteUrl}/contact`,
      servicePhone: { "@type": "ContactPoint", telephone: businessInfo.telephone },
    },
    hasOfferCatalog: {
      "@type": "OfferCatalog",
      name: `${service.navLabel} services`,
      itemListElement: service.includes.map((item) => ({
        "@type": "Offer",
        itemOffered: {
          "@type": "Service",
          name: item.title,
          description: item.description,
        },
      })),
    },
  };
  const faqSchema = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    "@id": `${pageUrl}#faq`,
    mainEntity: service.faqs.map((item) => ({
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
        eyebrow={service.eyebrow}
        title={service.heading}
        accent={service.accent}
        description={service.intro}
        primaryAction={{ label: "Get a tailored quote", to: quoteLink }}
        secondaryAction={{ label: "What's included", href: "#included" }}
        note="Scope, timeline and pricing are agreed with you in writing before work begins."
      />

      <Section as="section" aria-labelledby="overview-title">
        <Container>
          <div className="grid items-center gap-10 lg:grid-cols-[1.05fr_0.95fr] lg:gap-14">
            <Reveal>
              <SectionHeading
                eyebrow="Overview"
                id="overview-title"
                title={`${service.navLabel} at Qordic Technologies`}
              />
              {service.overview.map((paragraph) => (
                <p className="mt-4 max-w-prose leading-relaxed text-muted" key={paragraph.slice(0, 32)}>
                  {paragraph}
                </p>
              ))}
            </Reveal>
            {details?.image && (
              <Reveal delay={0.05}>
                <figure className="service-image-frame">
                  <img
                    alt={details.imageAlt}
                    className="service-image"
                    decoding="async"
                    height="800"
                    loading="lazy"
                    src={details.image}
                    width="1200"
                  />
                </figure>
              </Reveal>
            )}
          </div>
        </Container>
      </Section>

      <Section as="section" className="bg-surface/55" id="included" aria-labelledby="included-title">
        <Container>
          <SectionHeading
            eyebrow="What's included"
            id="included-title"
            title={`What our ${service.navLabel.toLowerCase()} service covers`}
            description="Every engagement is scoped to your needs. These are the areas most projects draw from."
          />
          <FeatureGrid items={service.includes} columns={3} />
        </Container>
      </Section>

      <Section as="section" aria-labelledby="ideal-title">
        <Container>
          <div className="grid gap-10 lg:grid-cols-2 lg:gap-16">
            <div>
              <SectionHeading
                eyebrow="Who it's for"
                id="ideal-title"
                title="Is this service a good fit?"
                description={`${service.navLabel} from Qordic Technologies is a strong fit for:`}
              />
              <ul className="grid gap-3">
                {service.idealFor.map((item) => (
                  <li className="flex items-start gap-3 text-ink" key={item}>
                    <span className="mt-0.5 grid size-6 shrink-0 place-items-center rounded-full bg-violet/10 text-violet-strong">
                      <Check aria-hidden="true" size={14} />
                    </span>
                    <span className="leading-relaxed">{item}</span>
                  </li>
                ))}
              </ul>
            </div>
            <div>
              <SectionHeading
                eyebrow="How we work"
                id="process-title"
                title="From first call to launch"
              />
              <StepsTimeline className="lg:!grid-cols-2" items={defaultServiceProcess} />
              <p className="mt-5 text-sm text-muted">
                Read more about <Link className="font-semibold text-violet-strong hover:underline" to="/process">our delivery process</Link>.
              </p>
            </div>
          </div>
        </Container>
      </Section>

      <Section as="section" className="bg-surface/55" aria-labelledby="service-faq-title">
        <Container className="max-w-content">
          <SectionHeading
            eyebrow="FAQs"
            id="service-faq-title"
            title={`${service.navLabel}: frequently asked questions`}
          />
          <Accordion items={service.faqs} defaultOpen={0} />
          <p className="mt-6 text-sm text-muted">
            More answers on our <Link className="font-semibold text-violet-strong hover:underline" to="/faq">FAQ page</Link>, or{" "}
            <a className="font-semibold text-violet-strong hover:underline" href={businessInfo.whatsappUrl} rel="noopener noreferrer" target="_blank">
              message us on WhatsApp
            </a>.
          </p>
        </Container>
      </Section>

      <Section as="section" aria-labelledby="related-title">
        <Container>
          <SectionHeading
            eyebrow="Related services"
            id="related-title"
            title="Often combined with"
          />
          <FeatureGrid
            columns={3}
            linked
            items={related.map((item) => ({
              icon: areaFor(item.slug)?.icon || "sparkles",
              title: item.navLabel,
              description: item.description,
              link: { label: "View service", to: servicePagePath(item.slug) },
            }))}
          />
          {relatedPosts.length > 0 && (
            <div className="mt-12">
              <h3 className="text-xl font-bold text-ink">Helpful guides</h3>
              <ul className="mt-4 grid gap-3 sm:grid-cols-2">
                {relatedPosts.map((post) => (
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

      <CTASection
        eyebrow="Start with a conversation"
        title={`Ready to discuss your ${service.navLabel.toLowerCase()} project?`}
        description="Share what you're trying to improve. We'll clarify the scope, answer your questions and explain what a quote would involve."
        form={servicesLeadForm}
        id="service-contact"
      />
    </main>
  );
}
