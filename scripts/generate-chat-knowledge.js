// Builds the AI chatbot's knowledge base from the website's own content, so the
// assistant always knows exactly what the site says (services, FAQs, process,
// solutions, guides, contact details). Output: backend/app/site_knowledge.json
// Runs as part of `npm run build`, or on its own with `npm run knowledge`.
// Commit the generated file: the backend is deployed separately and reads it at startup.
import { writeFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import { blogPostPath, blogPosts } from "../src/data/blog-posts.js";
import { businessInfo } from "../src/data/business.js";
import { frequentlyAskedQuestions } from "../src/data/faq.js";
import { globalBenefits } from "../src/data/global.js";
import { engagementModels, homeFaqs, supportedIndustries } from "../src/data/home.js";
import { siteUrl } from "../src/data/pages.js";
import { processStages } from "../src/data/process.js";
import { defaultServiceProcess, servicePagePath, servicePages } from "../src/data/service-pages.js";
import { solutionWorkflows } from "../src/data/solutions.js";

const outputPath = fileURLToPath(new URL("../backend/app/site_knowledge.json", import.meta.url));
const lines = (items) => items.filter(Boolean).join("\n");
const bullet = (items) => items.map((item) => `- ${item}`).join("\n");
const qa = (faqs) => faqs.map((item) => `Q: ${item.question}\nA: ${item.answer}`).join("\n");

const servicesList = servicePages
  .map((service) => `- ${service.navLabel} (${siteUrl}${servicePagePath(service.slug)}): ${service.description}`)
  .join("\n");

// Always sent to the model: short, high-value facts.
const core = lines([
  `Company: ${businessInfo.name}, also known as ${businessInfo.alternateName} or Qordic. Website: ${siteUrl}/`,
  `About: ${businessInfo.description}`,
  `Location: based in ${businessInfo.countryName}; works remotely with clients in ${businessInfo.countryName} and worldwide.`,
  `Contact: WhatsApp and phone ${businessInfo.telephoneDisplay} (${businessInfo.whatsappUrl}); contact page ${siteUrl}/contact; start a project ${siteUrl}/start-project.`,
  `Social media: ${businessInfo.socialLinks.map((link) => `${link.name} ${link.url}`).join("; ")}.`,
  "Pricing: quoted per project after a discovery conversation and a written scope. No fixed public price list.",
  "Services:",
  servicesList,
  `Ways to work together: ${engagementModels.map((model) => `${model.title} (${model.description})`).join(" ")}`,
  `Delivery process: ${processStages.map((stage) => `${stage.title}: ${stage.description}`).join(" ")}`,
]);

const sections = [];
const add = (id, title, url, text, keywords = "") => sections.push({ id, title, url, keywords, text: text.trim() });

for (const service of servicePages) {
  add(
    `service:${service.slug}`,
    service.navLabel,
    `${siteUrl}${servicePagePath(service.slug)}`,
    lines([
      `${service.navLabel}. ${service.intro}`,
      ...service.overview,
      "What it includes:",
      bullet(service.includes.map((item) => `${item.title}: ${item.description}`)),
      "A good fit for:",
      bullet(service.idealFor),
      `How the project runs: ${defaultServiceProcess.map((step) => `${step.title}: ${step.description}`).join(" ")}`,
      "Frequently asked questions:",
      qa(service.faqs),
    ]),
    `${service.serviceType} ${service.eyebrow} ${service.title}`,
  );
}

add("faq:general", "General FAQs: pricing, timelines, security, ownership, NDA", `${siteUrl}/faq`,
  qa([...frequentlyAskedQuestions, ...homeFaqs]), "price cost quote timeline how long security code ownership nda revisions communication support");

add("process", "Development process", `${siteUrl}/process`,
  lines([
    bullet(processStages.map((stage) => `${stage.number} ${stage.title}: ${stage.description}`)),
    "Work is delivered in stages with regular check-ins so clients can review progress and give feedback early.",
  ]), "process steps stages discover design develop deploy support how do you work");

add("engagement", "Engagement models", `${siteUrl}/start-project`,
  bullet(engagementModels.map((model) => `${model.title} (${model.kicker}): ${model.description}`)),
  "hire dedicated team monthly retainer project based fixed price contract model");

add("solutions", "Industry solutions", `${siteUrl}/solutions`,
  lines([
    ...solutionWorkflows.map((solution) =>
      `${solution.title}: ${solution.description} Typical workflow: ${solution.steps.join(" > ")}. Typical modules: ${solution.tags.join(", ")}.`),
    `Industries supported: ${supportedIndustries.map((item) => item.title).join(", ")}.`,
  ]), "industry healthcare clinic hospital ecommerce online store retail real estate ai agents finance education logistics");

add("global", "Remote and international delivery", `${siteUrl}/global`,
  lines([
    `${businessInfo.name} is based in ${businessInfo.countryName} and works remotely with clients worldwide.`,
    bullet(globalBenefits.map((item) => `${item.title}: ${item.description}`)),
  ]), "international overseas usa uk uae europe time zone remote outsource abroad");

add("contact", "Contact and starting a project", `${siteUrl}/contact`,
  lines([
    `WhatsApp / phone: ${businessInfo.telephoneDisplay} (${businessInfo.whatsappUrl}).`,
    `Project inquiry form: ${siteUrl}/start-project. Contact form: ${siteUrl}/contact.`,
    `Social media: ${businessInfo.socialLinks.map((link) => `${link.name}: ${link.url}`).join("; ")}.`,
    "To start: share what you want to build or improve, who will use it, any existing tools, and your timeline. The team replies with questions, then a written scope and quote.",
  ]), "contact phone number whatsapp email reach call instagram linkedin social start project hire quote consultation meeting");

for (const post of blogPosts) {
  const text = post.body
    .filter((block) => block.type !== "cta")
    .map((block) => (block.items ? bullet(block.items) : block.type === "h2" ? `${block.text}:` : block.text))
    .join("\n");
  add(`guide:${post.slug}`, `Guide: ${post.title}`, `${siteUrl}${blogPostPath(post.slug)}`,
    lines([text, post.faqs?.length ? qa(post.faqs) : ""]), post.category);
}

await writeFile(outputPath, `${JSON.stringify({ generated: new Date().toISOString().slice(0, 10), core, sections }, null, 2)}\n`, "utf8");
console.log(`Generated chatbot knowledge: ${sections.length} sections, core ${core.length} chars.`);
