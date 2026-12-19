// Testimonials and portfolio projects are edited in the admin console
// (src/content/testimonials.json and src/content/portfolio.json).
// Only items marked as published reach the public site.
import portfolioItems from "../content/portfolio.json" with { type: "json" };
import testimonialItems from "../content/testimonials.json" with { type: "json" };

export const testimonials = testimonialItems.filter((item) => item.published);

export const portfolioProjects = portfolioItems.filter((item) => item.published);

export const featuredProjects = portfolioProjects.filter((item) => item.featured);

export function portfolioPath(slug) {
  return slug ? `/portfolio/${slug}` : "/portfolio";
}

export function getPortfolioProject(slug) {
  return portfolioProjects.find((item) => item.slug === slug);
}
