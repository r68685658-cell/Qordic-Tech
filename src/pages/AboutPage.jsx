import { CTASection } from "../components/sections/shared/CTASection.jsx";
import { FeatureGrid } from "../components/sections/shared/FeatureGrid.jsx";
import { PageHero } from "../components/sections/shared/PageHero.jsx";
import { Reveal } from "../components/sections/shared/Reveal.jsx";
import { Link } from "react-router-dom";
import { Button } from "../components/ui/Button.jsx";
import { Container } from "../components/ui/Container.jsx";
import { Section } from "../components/ui/Section.jsx";
import { ConnectSection } from "../components/sections/shared/ConnectSection.jsx";
import { serviceAreas } from "../data/services.js";
import { servicePageByAreaId } from "../data/service-pages.js";
import {
  aboutPageHero,
  aboutSections,
  companyStory,
  companyValues,
} from "../data/about.js";
import { businessInfo } from "../data/business.js";

export default function AboutPage() {
  return (
    <main id="main">
      <PageHero {...aboutPageHero} />
      <Section as="section" id="company-story">
        <Container className="grid min-w-0 grid-cols-1 items-stretch gap-6 lg:grid-cols-[minmax(0,1.05fr)_minmax(0,.95fr)]">
          <div className="min-w-0">
            <div className="h-full rounded-panel border border-violet/35 bg-violet/10 p-6 sm:p-8">
              <p className="mb-3 text-xs font-extrabold uppercase tracking-[0.14em] text-violet-strong">
                {companyStory.eyebrow}
              </p>
              <h2 className="text-2xl font-extrabold leading-tight tracking-tight text-ink sm:text-4xl">
                {companyStory.title}
              </h2>
              <p className="mt-4 leading-relaxed text-muted">
                {businessInfo.description}
              </p>
              <p className="mt-3 leading-relaxed text-muted">
                {companyStory.description}
              </p>
              <p className="mt-3 leading-relaxed text-muted">
                Qordic Tech started with a simple observation: many growing
                businesses still run on spreadsheets, paper registers and chat
                groups, because the software they’ve tried doesn’t fit the way
                they actually work. We build the tools that do, and we keep
                supporting them after launch.
              </p>
              <p className="mt-3 leading-relaxed text-muted">
                We work remotely with clients in {businessInfo.countryName} and
                abroad. Projects start with a conversation, usually on WhatsApp
                or a call, followed by a written scope and quote.
              </p>
              <nav className="mt-5" aria-label="Qordic Technologies service details">
                <p className="mb-2 text-sm font-bold text-ink">Explore service details:</p>
                <ul className="flex flex-wrap gap-2">
                  {serviceAreas.map((service) => (
                    <li key={service.id}>
                      <Link
                        className="inline-flex rounded-full border border-line px-3 py-1.5 text-sm font-semibold text-ink transition-colors hover:border-violet hover:text-violet-strong"
                        to={servicePageByAreaId[service.id] ? `/services/${servicePageByAreaId[service.id]}` : `/services#${service.href}`}
                      >
                        {service.title}
                      </Link>
                    </li>
                  ))}
                </ul>
              </nav>
              <div className="mt-6 flex flex-wrap gap-3">
                <Button to="/contact" variant="secondary">Contact Qordic Tech</Button>
                <Button to="/services" variant="secondary">View all services</Button>
              </div>
            </div>
          </div>
          <Reveal className="min-w-0" delay={0.08}>
            <figure className="service-image-frame about-story-image w-full min-w-0">
              <img
                className="service-image"
                src="/assets/company/about-collaboration.webp"
                alt="People collaborating around a laptop in a professional workspace."
                width="1400"
                height="900"
                loading="lazy"
                decoding="async"
              />
              <figcaption className="about-story-caption">
                Practical technology, shaped around people and their work
              </figcaption>
            </figure>
          </Reveal>
        </Container>
      </Section>
      <Section as="section" className="bg-surface/55" id="company-video">
        <Container className="grid min-w-0 items-center gap-8 min-[1280px]:grid-cols-[minmax(0,1.05fr)_minmax(0,.95fr)] min-[1280px]:gap-12">
          <div className="relative isolate min-w-0 overflow-hidden rounded-panel border border-violet/25 bg-page/80 p-6 shadow-card sm:p-8 lg:p-9">
            <span
              aria-hidden="true"
              className="pointer-events-none absolute -left-16 -top-20 -z-10 size-48 rounded-full bg-violet/15 blur-3xl"
            />
            <p className="mb-3 text-xs font-extrabold uppercase tracking-[0.14em] text-violet-strong">
              ABOUT QORDIC
            </p>
            <h2
              id="company-video-heading"
              className="text-3xl font-extrabold leading-tight tracking-tight text-ink sm:text-4xl"
            >
              Technology that moves your{" "}
              <span className="bg-brand-gradient bg-clip-text text-transparent">
                business forward.
              </span>
            </h2>
            <p className="mt-4 max-w-prose leading-relaxed text-muted">
              From a first website to a full business system, we help
              companies get online properly and spend less time on manual
              work. Design, development, SEO and video all happen in one
              team, so nothing gets lost between freelancers.
            </p>
            <ul
              className="mt-6 flex flex-wrap gap-2"
              aria-label="Qordic services"
            >
              {[
                "Website Development",
                "Software Solutions",
                "Graphic Designing",
                "SEO",
                "Video Editing",
              ].map((service) => (
                <li
                  key={service}
                  className="rounded-full border border-line bg-surface px-3 py-1.5 text-sm font-semibold text-ink"
                >
                  {service}
                </li>
              ))}
            </ul>
            <div className="mt-7 flex flex-col gap-3 sm:flex-row sm:flex-wrap">
              <Button to="/services" className="w-full sm:w-auto">
                Explore Our Services
              </Button>
              <Button
                to="/start-project"
                variant="secondary"
                className="w-full sm:w-auto"
              >
                Start a Project
              </Button>
            </div>
          </div>
          <div className="mx-0 w-full max-w-[calc(100vw-8rem)] rounded-[2rem] border border-violet/35 bg-page p-2 shadow-[0_24px_70px_rgb(37_99_235/12%)] sm:mx-auto sm:max-w-[26rem]">
            <video
              className="block h-auto w-full rounded-[1.5rem] bg-black"
              controls
              playsInline
              preload="metadata"
              poster="/assets/video/qordic-company-poster.jpg"
              aria-labelledby="company-video-heading"
            >
              <source src="/assets/video/qordic-company.webm" type="video/webm" />
              <source src="/assets/video/qordic-company.mp4" type="video/mp4" />
              <source src="/Qordic.mp4" type="video/mp4" />
              Your browser does not support HTML video.
            </video>
          </div>
        </Container>
      </Section>
      <Section as="section" className="bg-surface/55" id="company-values">
        <Container>
          <div className="mb-9 text-center">
            <p className="mb-3 text-xs font-extrabold uppercase tracking-[0.14em] text-violet-strong">
              {aboutSections.values.eyebrow}
            </p>
            <h2 className="text-3xl font-extrabold leading-tight tracking-tight text-ink sm:text-4xl">
              {aboutSections.values.title}{" "}
              <span className="bg-brand-gradient bg-clip-text text-transparent">
                {aboutSections.values.accent}
              </span>
            </h2>
          </div>
          <FeatureGrid items={companyValues} columns={4} />
        </Container>
      </Section>
      <ConnectSection
        eyebrow="Get in touch"
        title="Talk to the Qordic team"
        description="The quickest way to reach us is WhatsApp. You can also call, or follow us on Instagram and LinkedIn to see what we’re working on."
      />
    </main>
  );
}
