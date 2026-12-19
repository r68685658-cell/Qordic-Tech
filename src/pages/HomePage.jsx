import { ScrambleText } from "../components/sections/shared/ScrambleText.jsx";
import { SplitWords } from "../components/sections/shared/SplitWords.jsx";
import { ConnectSection } from "../components/sections/shared/ConnectSection.jsx";
import { ArrowUpRight } from "lucide-react";
import { Link } from "react-router-dom";
import { Accordion } from "../components/sections/shared/Accordion.jsx";
import { CTASection } from "../components/sections/shared/CTASection.jsx";
import { FeatureGrid } from "../components/sections/shared/FeatureGrid.jsx";
import { Marquee } from "../components/sections/shared/Marquee.jsx";
import { PageHero } from "../components/sections/shared/PageHero.jsx";
import { Reveal } from "../components/sections/shared/Reveal.jsx";
import { WorkflowPreview } from "../components/sections/home/WorkflowPreview.jsx";
import { ServiceOrbit } from "../components/sections/home/ServiceOrbit.jsx";
import {
  ConceptExperiences,
  PremiumProjectCTA,
  SoftwareDemo,
  TechnologyEcosystem,
  TechnologyUniverse,
  VisionTimeline,
  WhyQordic,
} from "../components/sections/home/PremiumHomeExperience.jsx";
import { PortfolioGrid } from "../components/sections/showcase/PortfolioCard.jsx";
import { TestimonialGrid } from "../components/sections/showcase/Testimonials.jsx";
import { Button } from "../components/ui/Button.jsx";
import { Container } from "../components/ui/Container.jsx";
import { Section } from "../components/ui/Section.jsx";
import { businessInfo } from "../data/business.js";
import {
  capabilityItems,
  challengeFeatures,
  engagementModels,
  homeFaqs,
  homeLeadForm,
  homePageHero,
  homeSections,
  homeWorkflow,
  supportedIndustries,
} from "../data/home.js";
import { featuredProjects, portfolioProjects, testimonials } from "../data/showcase.js";

export default function HomePage() {
  return (
    <main id="main">
      <PageHero {...homePageHero} />

      <Section as="section" className="bg-surface/55" id="company-introduction">
        <Container>
          <div className="mx-auto max-w-4xl text-center">
            <p className="mb-3 text-xs font-extrabold uppercase tracking-[0.14em] text-violet-strong">
              About Qordic Tech
            </p>
            <h2 className="text-3xl font-extrabold leading-tight tracking-tight text-ink sm:text-4xl">
              What is Qordic Technologies?
            </h2>
            <p className="mx-auto mt-4 max-w-prose text-base leading-relaxed text-muted">
              {businessInfo.description}
            </p>
            <p className="mx-auto mt-3 max-w-prose text-base leading-relaxed text-muted">
              {businessInfo.audience}
            </p>
            <div className="mt-6 flex flex-wrap justify-center gap-3">
              <Button to="/about" variant="secondary">About the company</Button>
              <Button to="/services" variant="secondary">Explore services</Button>
              <Button to="/contact">Contact Qordic Tech</Button>
            </div>
          </div>
        </Container>
      </Section>

      <Section className="orbit-section" id="service-orbit">
        <Container>
          <SectionTitle
            eyebrow="Our universe"
            title="Everything we build, in one orbit"
            description="Spin through what we build. Drag the ring, scroll past it, or pick a card to open that service."
            center
          />
          <ServiceOrbit />
        </Container>
      </Section>

      <section
        className="trust-strip border-y border-line py-8"
        id="trust"
        aria-label={homeSections.trust.ariaLabel}
      >
        <Container>
          <div className="flex flex-col items-center gap-5 text-center">
            <p className="text-xs font-extrabold uppercase tracking-[0.16em] text-white/70">
              Connected capabilities
            </p>
            <p className="max-w-2xl text-lg font-bold text-white sm:text-xl">
              One team for software, operations and ongoing support.
            </p>
          </div>
        </Container>
        <div className="mt-7">
          <Marquee items={capabilityItems} label={homeSections.trust.marqueeLabel} />
        </div>
        <div className="mt-5 flex justify-center px-4">
          <Button to="/start-project" size="small" variant="secondary">
            {homeSections.trust.buttonLabel}
            <ArrowUpRight aria-hidden="true" size={16} />
          </Button>
        </div>
      </section>

      <Section as="section">
        <Container>
          <div className="mb-9 max-w-3xl">
            <p className="mb-3 text-xs font-extrabold uppercase tracking-[0.14em] text-violet-strong">
              {homeSections.challenges.eyebrow}
            </p>
            <h2 className="text-3xl font-extrabold leading-tight tracking-tight text-ink sm:text-4xl">
              {homeSections.challenges.title}{" "}
              <span className="bg-brand-gradient bg-clip-text text-transparent">
                {homeSections.challenges.accent}
              </span>
            </h2>
            <p className="mt-4 max-w-prose text-muted">
              {homeSections.challenges.description}
            </p>
          </div>
          <FeatureGrid items={challengeFeatures} columns={3} />
          <div className="mt-8 flex justify-center">
            <Button to="/start-project" variant="secondary">
              {homeSections.challenges.buttonLabel}
              <ArrowUpRight aria-hidden="true" size={16} />
            </Button>
          </div>
        </Container>
      </Section>

      <Section className="bg-surface/55 phase8-ambient" id="technology-universe">
        <Container>
          <SectionTitle
            eyebrow="What we build"
            title="Everything your business needs online, under one roof"
            description="Software, websites, apps, design, SEO and video from one team, so you don’t have to manage five different freelancers."
          />
          <TechnologyUniverse />
          <div className="mt-8 flex justify-center">
            <Button to="/start-project">{homeSections.services.buttonLabel}</Button>
          </div>
        </Container>
      </Section>

      <Section id="industry-workflows">
        <Container>
          <SectionTitle
            {...homeSections.workflows}
          />
          <WorkflowPreview workflow={homeWorkflow} />
          <div className="mt-8 flex justify-center">
            <Button to="/start-project" variant="secondary">
              {homeSections.workflows.buttonLabel}
              <ArrowUpRight aria-hidden="true" size={16} />
            </Button>
          </div>
        </Container>
      </Section>

      <Section className="bg-surface/55 phase8-ambient" id="selected-work">
        <Container>
          {portfolioProjects.length > 0 ? (
            <>
              <SectionTitle
                {...homeSections.portfolio}
                sectionAction={{ label: "View all projects", to: "/portfolio" }}
              />
              <PortfolioGrid
                projects={(featuredProjects.length ? featuredProjects : portfolioProjects).slice(0, 3)}
              />
            </>
          ) : (
            <>
              <SectionTitle
                eyebrow="Concept work"
                title="A look at how we design and build"
                description="Concept projects that show our approach. Published client case studies will be added here."
              />
              <ConceptExperiences />
            </>
          )}
        </Container>
      </Section>

      <Section className="phase8-ambient" id="digital-demo">
        <Container>
          <SectionTitle
            eyebrow="Try it yourself"
            title="Click around a sample dashboard"
            description="A small working concept of the kind of internal tool we build. The data inside is made up."
          />
          <SoftwareDemo />
        </Container>
      </Section>

      <Section className="bg-surface/55 phase8-ambient" id="why-qordic">
        <Container>
          <SectionTitle
            eyebrow="Why Qordic"
            title="What working with us is like"
            description="You talk to the people building your project, you get the scope in writing, and you see progress along the way instead of a surprise at the end."
          />
          <WhyQordic />
          <div className="mt-8 flex justify-center">
            <Button to="/start-project">Discuss a project</Button>
          </div>
        </Container>
      </Section>

      <Section className="phase8-ambient" id="process-preview">
        <Container>
          <SectionTitle
            eyebrow="How we work"
            title="From first call to launch, step by step"
            description="Each stage ends with something you can review before we move on."
          />
          <VisionTimeline />
          <div className="mt-8 flex justify-center">
            <Button to="/start-project" variant="secondary">
              {homeSections.process.buttonLabel}
              <ArrowUpRight aria-hidden="true" size={16} />
            </Button>
          </div>
        </Container>
      </Section>

      <Section className="bg-surface/55 phase8-ambient" id="technology-ecosystem">
        <Container>
          <SectionTitle
            eyebrow="Technology"
            title="The tools behind our work"
            description="We choose the stack for each project based on what it needs, not on what’s fashionable."
          />
          <TechnologyEcosystem />
        </Container>
      </Section>

      <Section className="bg-surface/55">
        <Container>
          <SectionTitle
            {...homeSections.engagement}
            center
          />
          <FeatureGrid items={engagementModels} columns={3} linked />
          <div className="mt-8 flex justify-center">
            <Button to="/start-project" variant="secondary">
              {homeSections.engagement.buttonLabel}
              <ArrowUpRight aria-hidden="true" size={16} />
            </Button>
          </div>
        </Container>
      </Section>

      <Section id="industries">
        <Container>
          <SectionTitle
            {...homeSections.industries}
          />
          <FeatureGrid items={supportedIndustries} columns={3} />
          <div className="mt-8 flex justify-center">
            <Button to="/start-project">{homeSections.industries.buttonLabel}</Button>
          </div>
        </Container>
      </Section>

      {testimonials.length > 0 && (
        <Section className="bg-surface/55" id="testimonials">
          <Container>
            <SectionTitle {...homeSections.testimonials} center />
            <TestimonialGrid items={testimonials.slice(0, 6)} />
          </Container>
        </Section>
      )}

      <Section id="faq-preview">
        <Container className="max-w-content">
          <SectionTitle
            {...homeSections.faq}
            center
          />
          <Accordion items={homeFaqs} defaultOpen={-1} />
          <div className="mt-7 flex justify-center">
            <Button to="/faq" variant="secondary">{homeSections.faq.buttonLabel}</Button>
          </div>
        </Container>
      </Section>

      <ConnectSection className="bg-surface/55" id="home-connect" />

      <CTASection
        {...homeSections.finalCta}
        id="home-contact"
        form={homeLeadForm}
      />
      <PremiumProjectCTA />
    </main>
  );
}

function SectionTitle({ eyebrow, title, description, sectionAction, center = false }) {
  return (
    <Reveal className={`mb-8 flex flex-col gap-5 md:mb-10 md:flex-row md:items-end md:justify-between ${center ? "mx-auto text-center" : ""}`}>
      <div className={center ? "mx-auto max-w-3xl" : "max-w-3xl"}>
        <p className="mb-3 text-xs font-extrabold uppercase tracking-[0.14em] text-violet-strong">
          <ScrambleText text={eyebrow} />
        </p>
        <h2 className="text-3xl font-extrabold leading-tight tracking-tight text-ink sm:text-4xl lg:text-5xl">
          <SplitWords text={title} />
        </h2>
        {description && <p className={`mt-4 max-w-prose text-base leading-relaxed text-muted ${center ? "mx-auto" : ""}`}>{description}</p>}
      </div>
      {sectionAction && (
        <Link
          className="inline-flex min-h-11 shrink-0 items-center gap-2 rounded-full border border-line bg-surface px-4 py-2 text-sm font-bold text-ink transition-colors hover:border-violet focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus"
          to={sectionAction.to}
        >
          {sectionAction.label}
          <ArrowUpRight aria-hidden="true" size={16} />
        </Link>
      )}
    </Reveal>
  );
}
