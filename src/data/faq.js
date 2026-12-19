// FAQ questions are edited in the admin console (src/content/faqs.json).
import faqContent from "../content/faqs.json" with { type: "json" };

export const faqPageHero = {
  eyebrow: "Questions we hear often",
  title: "A few clear answers",
  accent: "before the project starts.",
  description:
    "Good projects move faster when expectations are clear. These are common questions clients ask before discussing their next step.",
};

export const frequentlyAskedQuestions = faqContent.faqPage;

export const faqSectionContent = {
  eyebrow: "FAQs",
  title: "Common questions,",
  accent: "clear answers.",
  action: "Ask your question",
};
