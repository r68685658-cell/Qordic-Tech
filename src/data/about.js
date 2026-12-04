import { businessInfo } from "./business.js";

export const aboutPageHero = {
  eyebrow: "About Qordic Tech",
  title: "What Qordic Technologies",
  accent: "does.",
  description:
    "We’re a young software and digital services company from Pakistan. We build software, websites, apps and AI chatbots for businesses here and abroad, and we look after them once they’re live.",
};

export const companyStory = {
  eyebrow: "Who we are",
  title: "A small team that builds, then stays.",
  description: businessInfo.audience,
};

export const companyValues = [
  {
    icon: "message",
    title: "Clear communication",
    description:
      "You hear from us regularly, in plain language. If something will take longer, we tell you early.",
  },
  {
    icon: "activity",
    title: "Business-first thinking",
    description:
      "We ask how your business runs before suggesting technology. Sometimes the answer is a smaller project than you expected.",
  },
  {
    icon: "check",
    title: "Built for trust",
    description:
      "Scope, ownership and costs are written down before work begins. No hidden extras halfway through.",
  },
  {
    icon: "layers",
    title: "Practical progress",
    description:
      "Work ships in stages, so you see something real early and can change direction while it’s still cheap to.",
  },
];

export const aboutSections = {
  values: {
    eyebrow: "Values",
    title: "How we like",
    accent: "to work.",
  },
  contact: {
    eyebrow: "Contact",
    title: "Discuss your requirements",
    accent: "with Qordic Tech.",
    action: "Start a project",
  },
};
