import { ArrowLeft, ArrowUpRight, CheckCircle2 } from "lucide-react";
import { Helmet } from "react-helmet-async";
import { Link } from "react-router-dom";
import { PortfolioGrid } from "../components/sections/showcase/PortfolioCard.jsx";
import { Button } from "../components/ui/Button.jsx";
import { Container } from "../components/ui/Container.jsx";
import { Section } from "../components/ui/Section.jsx";
import { siteUrl } from "../data/pages.js";
import { getPortfolioProject, portfolioPath, portfolioProjects } from "../data/showcase.js";

function Paragraphs({ text }) {
  return text
    .split(/\n{2,}/)
    .map((paragraph) => paragraph.trim())
    .filter(Boolean)
    .map((paragraph) => <p key={paragraph}>{paragraph}</p>);
}

export default function PortfolioProjectPage({ slug }) {
  const project = getPortfolioProject(slug);
  if (!project) return null;

  const pageUrl = `${siteUrl}${portfolioPath(project.slug)}`;
  const moreProjects = portfolioProjects.filter((item) => item.slug !== project.slug).slice(0, 3);
  const schema = {
    "@context": "https://schema.org",
    "@type": "CreativeWork",
    "@id": `${pageUrl}#work`,
    name: project.title,
    description: project.summary,
    url: pageUrl,
    ...(project.image ? { image: `${siteUrl}${project.image}` } : {}),
    ...(project.year ? { dateCreated: String(project.year) } : {}),
    genre: project.category,
    keywords: project.tags?.join(", "),
    creator: { "@id": `${siteUrl}/#organization` },
  };

  return (
    <main id="main">
      <Helmet>
        <script type="application/ld+json">{JSON.stringify(schema)}</script>
      </Helmet>
      <article>
        <header className="border-b border-line/60 pb-10 pt-14 sm:pt-20">
          <Container className="max-w-[900px]">
            <Link className="inline-flex min-h-11 items-center gap-2 text-sm font-semibold text-violet-strong" to="/portfolio">
              <ArrowLeft aria-hidden="true" size={16} /> All projects
            </Link>
            <p className="mt-4 text-xs font-extrabold uppercase tracking-[0.14em] text-violet-strong">
              {[project.category, project.year].filter(Boolean).join(" · ")}
            </p>
            <h1 className="mt-3 text-3xl font-extrabold leading-tight tracking-tight text-ink sm:text-5xl">
              {project.title}
            </h1>
            <p className="mt-5 text-lg leading-relaxed text-muted">{project.summary}</p>
            <dl className="portfolio-facts mt-7">
              {project.client && (
                <div><dt>Client</dt><dd>{project.client}</dd></div>
              )}
              {project.category && (
                <div><dt>Category</dt><dd>{project.category}</dd></div>
              )}
              {project.year && (
                <div><dt>Year</dt><dd>{project.year}</dd></div>
              )}
            </dl>
            {project.liveUrl && (
              <Button className="mt-7" href={project.liveUrl} rel="noopener noreferrer" target="_blank" variant="secondary">
                Visit live project <ArrowUpRight aria-hidden="true" size={16} />
              </Button>
            )}
          </Container>
        </header>

        <Container className="max-w-[900px]">
          {project.image && (
            <figure className="service-image-frame mt-10">
              <img
                alt={project.imageAlt || project.title}
                className="service-image"
                decoding="async"
                height="800"
                src={project.image}
                width="1200"
              />
            </figure>
          )}

          <div className="blog-prose mt-10">
            {project.challenge && (
              <>
                <h2>The challenge</h2>
                <Paragraphs text={project.challenge} />
              </>
            )}
            {project.solution && (
              <>
                <h2>What we built</h2>
                <Paragraphs text={project.solution} />
              </>
            )}
          </div>

          {project.results?.length > 0 && (
            <section aria-labelledby="project-results" className="mt-12">
              <h2 className="text-2xl font-extrabold text-ink" id="project-results">Results</h2>
              <ul className="mt-5 grid gap-3 sm:grid-cols-2">
                {project.results.map((result) => (
                  <li className="portfolio-result" key={result}>
                    <CheckCircle2 aria-hidden="true" size={19} />
                    <span>{result}</span>
                  </li>
                ))}
              </ul>
            </section>
          )}

          {project.tags?.length > 0 && (
            <section aria-labelledby="project-stack" className="mt-12">
              <h2 className="text-2xl font-extrabold text-ink" id="project-stack">Services & technologies</h2>
              <ul className="mt-5 flex flex-wrap gap-2">
                {project.tags.map((tag) => <li className="portfolio-tag" key={tag}>{tag}</li>)}
              </ul>
            </section>
          )}

          <aside className="blog-cta mt-14">
            <p>Want results like these for your business? Share your requirements and get a tailored scope and quote.</p>
            <Button to="/start-project">Start your project <ArrowUpRight aria-hidden="true" size={16} /></Button>
          </aside>
        </Container>
      </article>

      {moreProjects.length > 0 && (
        <Section as="section" aria-labelledby="more-projects-title">
          <Container>
            <h2 className="mb-8 text-2xl font-extrabold text-ink" id="more-projects-title">More projects</h2>
            <PortfolioGrid projects={moreProjects} />
          </Container>
        </Section>
      )}
    </main>
  );
}
