import { ArrowUpRight } from "lucide-react";
import { Link } from "react-router-dom";
import { portfolioPath } from "../../../data/showcase.js";

export function PortfolioCard({ project, headingLevel = "h3" }) {
  const Heading = headingLevel;
  return (
    <article className="portfolio-card group">
      <div className="portfolio-card-media">
        {project.image ? (
          <img
            alt={project.imageAlt || project.title}
            decoding="async"
            height="675"
            loading="lazy"
            src={project.image}
            width="1200"
          />
        ) : (
          <span aria-hidden="true" className="portfolio-card-placeholder">{project.title.slice(0, 1)}</span>
        )}
      </div>
      <div className="flex flex-1 flex-col p-6">
        <p className="text-xs font-extrabold uppercase tracking-[0.12em] text-violet-strong">
          {[project.category, project.year].filter(Boolean).join(" · ")}
        </p>
        <Heading className="mt-2 text-xl font-bold leading-snug text-ink">
          <Link className="after:absolute after:inset-0 focus-visible:outline-none" to={portfolioPath(project.slug)}>
            {project.title}
          </Link>
        </Heading>
        {project.client && <p className="mt-1 text-sm font-semibold text-muted">{project.client}</p>}
        <p className="mt-3 flex-1 text-sm leading-relaxed text-muted">{project.summary}</p>
        {project.tags?.length > 0 && (
          <ul className="mt-4 flex flex-wrap gap-2" aria-label="Services and technologies">
            {project.tags.slice(0, 4).map((tag) => (
              <li className="portfolio-tag" key={tag}>{tag}</li>
            ))}
          </ul>
        )}
        <span className="mt-5 inline-flex items-center gap-1 text-sm font-bold text-violet-strong">
          View case study <ArrowUpRight aria-hidden="true" size={15} />
        </span>
      </div>
    </article>
  );
}

export function PortfolioGrid({ projects, headingLevel }) {
  return (
    <ul className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
      {projects.map((project) => (
        <li className="flex" key={project.id}>
          <PortfolioCard headingLevel={headingLevel} project={project} />
        </li>
      ))}
    </ul>
  );
}
