import { useMemo, useState } from "react";
import { Helmet } from "react-helmet-async";
import { PageHero } from "../components/sections/shared/PageHero.jsx";
import { PortfolioGrid } from "../components/sections/showcase/PortfolioCard.jsx";
import { TestimonialGrid } from "../components/sections/showcase/Testimonials.jsx";
import { Button } from "../components/ui/Button.jsx";
import { Container } from "../components/ui/Container.jsx";
import { Section } from "../components/ui/Section.jsx";
import { siteUrl } from "../data/pages.js";
import { portfolioPath, portfolioProjects, testimonials } from "../data/showcase.js";

const ALL = "All";

export default function PortfolioPage() {
  const [category, setCategory] = useState(ALL);
  const categories = useMemo(
    () => [ALL, ...new Set(portfolioProjects.map((item) => item.category).filter(Boolean))],
    [],
  );
  const visible = category === ALL
    ? portfolioProjects
    : portfolioProjects.filter((item) => item.category === category);

  const schema = {
    "@context": "https://schema.org",
    "@type": "CollectionPage",
    "@id": `${siteUrl}/portfolio#page`,
    name: "Qordic Technologies portfolio",
    url: `${siteUrl}/portfolio`,
    publisher: { "@id": `${siteUrl}/#organization` },
    hasPart: portfolioProjects.map((project) => ({
      "@type": "CreativeWork",
      name: project.title,
      url: `${siteUrl}${portfolioPath(project.slug)}`,
    })),
  };

  return (
    <main id="main">
      <Helmet>
        <script type="application/ld+json">{JSON.stringify(schema)}</script>
      </Helmet>
      <PageHero
        eyebrow="Our work"
        title="Projects built around"
        accent="real business problems."
        description="Each case study explains what the client needed, what we built and what changed after launch."
      />
      <Section as="section" aria-labelledby="portfolio-title">
        <Container>
          <h2 className="sr-only" id="portfolio-title">Case studies</h2>
          {categories.length > 2 && (
            <div className="mb-8 flex flex-wrap gap-2" role="group" aria-label="Filter projects by category">
              {categories.map((item) => (
                <button
                  aria-pressed={category === item}
                  className={`portfolio-filter ${category === item ? "is-active" : ""}`}
                  key={item}
                  onClick={() => setCategory(item)}
                  type="button"
                >
                  {item}
                </button>
              ))}
            </div>
          )}
          <PortfolioGrid projects={visible} />
        </Container>
      </Section>
      {testimonials.length > 0 && (
        <Section as="section" className="bg-surface/55" aria-labelledby="portfolio-testimonials-title">
          <Container>
            <h2 className="mb-8 text-3xl font-extrabold tracking-tight text-ink sm:text-4xl" id="portfolio-testimonials-title">
              What clients say
            </h2>
            <TestimonialGrid items={testimonials} />
          </Container>
        </Section>
      )}
      <Section as="section">
        <Container className="text-center">
          <h2 className="text-3xl font-extrabold tracking-tight text-ink">Have a similar project in mind?</h2>
          <p className="mx-auto mt-3 max-w-prose text-muted">Tell us what you need and we will reply with a written scope and quote.</p>
          <Button className="mt-6" to="/start-project">Start your project</Button>
        </Container>
      </Section>
    </main>
  );
}
