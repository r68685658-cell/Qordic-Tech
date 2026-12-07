// International market landing pages (/global/:slug). Pure data (no JSX) so Node
// scripts can build the sitemap and llms.txt. Each page must stay genuinely specific
// to its market (time zones, working week, data rules, local needs): thin
// "city-name swap" pages are treated as doorway pages by Google.
//
// Pakistan Standard Time (PKT) is UTC+5 all year (no daylight saving).

export const marketPages = [
  {
    slug: "usa",
    market: "United States",
    shortName: "the US",
    navLabel: "United States",
    areaServed: [{ "@type": "Country", name: "United States" }],
    title: "Software Development Company for US Businesses | Qordic Technologies",
    description:
      "Offshore software, web, mobile app and AI chatbot development for US businesses, with agreed overlap hours for Eastern and Pacific time zones. Qordic Technologies.",
    eyebrow: "For companies in the United States",
    heading: "Offshore software development",
    accent: "for US businesses.",
    intro:
      "Qordic Technologies builds custom software, websites, mobile apps and AI chatbots for US startups and small and mid-sized businesses, with written scopes, US-friendly meeting times and clear ownership of everything we build for you.",
    overview: [
      "Hiring locally in the United States is expensive and slow for many small and mid-sized companies. Working with a remote development partner lets you start sooner and spend your budget on the product itself, as long as communication, scope and ownership are handled properly.",
      "We work in English, agree a fixed weekly rhythm of calls and written updates, and keep your project in tools you can access at any time: your repository, your hosting account and your project board.",
    ],
    timezone: {
      title: "Working hours that overlap with US time zones",
      description:
        "Pakistan is 9 to 10 hours ahead of US Eastern Time and 12 to 13 hours ahead of Pacific Time. In practice that means we finish work while you sleep, and we hold calls in your morning.",
      rows: [
        { zone: "US Eastern (New York)", overlap: "Calls 8:00 to 11:00 a.m. ET" },
        { zone: "US Central (Chicago)", overlap: "Calls 8:00 to 10:00 a.m. CT" },
        { zone: "US Pacific (Los Angeles)", overlap: "Calls by arrangement, early morning PT or async video updates" },
      ],
    },
    benefits: [
      { icon: "calendar", title: "Overnight progress", description: "Share feedback at the end of your day and wake up to the changes, so review cycles move quickly." },
      { icon: "message", title: "Written, async-first updates", description: "Short written and video updates mean you never have to stay late for a status meeting." },
      { icon: "code", title: "Your code, your accounts", description: "Work happens in a repository and hosting account you own, so you are never locked in." },
      { icon: "layers", title: "MVP-first delivery", description: "Launch a smaller first version quickly, then extend it based on what your users actually do." },
      { icon: "check", title: "Written scope and quote", description: "Features, exclusions, milestones and payment terms are agreed in writing before work starts." },
      { icon: "headset", title: "Support after launch", description: "Bug fixes, updates and improvements arranged monthly or as needed." },
    ],
    considerations: [
      "Contracts, NDAs and IP assignment can be signed before you share confidential details.",
      "Payment can be milestone-based, so you pay as working features are delivered.",
      "Healthcare and finance projects: tell us about HIPAA, SOC 2 or PCI requirements at the start so they are designed in and priced in.",
      "Integrations commonly used by US companies, such as Stripe, QuickBooks, HubSpot, Salesforce and Twilio, are scoped like any other integration.",
    ],
    services: ["custom-software-development", "website-development", "mobile-app-development", "ai-chatbot-development", "seo-services", "software-maintenance-support"],
    faqs: [
      { question: "Can an offshore team work well with a US company?", answer: "Yes, when the process is set up for it: a written scope, a shared project board, a fixed weekly call in your morning and written updates in between. The time difference becomes an advantage because work continues while your team is offline." },
      { question: "Who owns the code you write for us?", answer: "Ownership is written into the contract before work begins. Most clients ask for full ownership of the source code and deliverables, and the work is kept in a repository you control." },
      { question: "How do you price projects for US clients?", answer: "Each project is quoted after a short scoping conversation, as a fixed price per phase or as a monthly retainer. You receive a written quote that lists what is included and what is not." },
      { question: "Will you sign an NDA?", answer: "Yes. We can sign your NDA, or provide ours, before you share confidential information." },
    ],
  },
  {
    slug: "uk",
    market: "United Kingdom",
    shortName: "the UK",
    navLabel: "United Kingdom",
    areaServed: [{ "@type": "Country", name: "United Kingdom" }],
    title: "Software Development Company for UK Businesses | Qordic Technologies",
    description:
      "Custom software, website, mobile app and AI chatbot development for UK businesses, with a full afternoon of overlap with UK hours and GDPR-aware delivery.",
    eyebrow: "For companies in the United Kingdom",
    heading: "Software development partner",
    accent: "for UK businesses.",
    intro:
      "Qordic Technologies helps UK startups, agencies and SMEs build custom software, websites, mobile apps and AI chatbots, with UK working hours covered every afternoon and data protection planned in from the start.",
    overview: [
      "The UK time difference is one of the easiest to work with: Pakistan is only 4 to 5 hours ahead, so most of the UK working day overlaps with ours. Morning feedback is usually acted on the same day.",
      "We also work with UK agencies as a white-label development partner, delivering sites and systems under the agency's brand while the agency keeps the client relationship.",
    ],
    timezone: {
      title: "A shared working afternoon, every day",
      description:
        "Pakistan is 5 hours ahead of GMT in winter and 4 hours ahead during British Summer Time.",
      rows: [
        { zone: "London (GMT / BST)", overlap: "Live collaboration 9:00 a.m. to 1:00 p.m. UK time, plus same-day replies" },
        { zone: "Scotland, Wales and Northern Ireland", overlap: "Same overlap as London" },
      ],
    },
    benefits: [
      { icon: "calendar", title: "Same-day turnaround", description: "UK mornings overlap with our afternoon, so most feedback is handled the same day." },
      { icon: "database", title: "UK GDPR aware", description: "We plan what personal data is collected, where it is stored and who can access it, and can sign a data processing agreement." },
      { icon: "business", title: "White-label for agencies", description: "Extra development capacity for UK agencies, delivered quietly under your brand." },
      { icon: "code", title: "You own the work", description: "Source code, designs and accounts stay with you, as written into the contract." },
      { icon: "search", title: "Built for search", description: "Fast, well-structured websites ready for UK search visibility and Google Business Profile." },
      { icon: "headset", title: "Ongoing support", description: "Monthly maintenance, security updates and improvements after launch." },
    ],
    considerations: [
      "Personal data handling is designed around UK GDPR, including consent, retention and access controls.",
      "Hosting can be placed in a UK or EU cloud region if your data needs to stay there.",
      "Common UK integrations such as Xero, Stripe, GoCardless and Open Banking providers can be scoped in.",
      "Pricing is quoted per project after scoping; ask if you need the quote in GBP.",
    ],
    services: ["website-development", "custom-software-development", "mobile-app-development", "ai-chatbot-development", "graphic-design", "seo-services"],
    faqs: [
      { question: "How much overlap is there with UK working hours?", answer: "Roughly half of the UK working day. Pakistan is 4 to 5 hours ahead, so UK mornings fall in our afternoon and we can hold live calls and respond to feedback the same day." },
      { question: "Do you handle UK GDPR requirements?", answer: "We design data collection, storage, retention and access around your GDPR obligations and can sign a data processing agreement. You remain the data controller, so your own policies set the rules we build to." },
      { question: "Can you work as a white-label partner for a UK agency?", answer: "Yes. We can deliver websites, apps and integrations under your agency's brand, with communication routed through you." },
      { question: "Can the website be hosted in the UK?", answer: "Yes. We can deploy to a UK or EU cloud region with your chosen provider." },
    ],
  },
  {
    slug: "europe",
    market: "Europe",
    shortName: "Europe",
    navLabel: "Europe",
    areaServed: [
      { "@type": "Place", name: "Europe" },
      { "@type": "Country", name: "Germany" },
      { "@type": "Country", name: "Netherlands" },
      { "@type": "Country", name: "Ireland" },
      { "@type": "Country", name: "France" },
      { "@type": "Country", name: "Sweden" },
    ],
    title: "Software Development for European Companies | Qordic Technologies",
    description:
      "Custom software, web, mobile and AI development for companies in Germany, the Netherlands, Ireland and across Europe, with GDPR-aware delivery and EU hosting.",
    eyebrow: "For companies across Europe",
    heading: "Software development",
    accent: "for European companies.",
    intro:
      "Qordic Technologies builds custom software, websites, mobile apps and AI chatbots for European startups and SMEs, working in English with a 3 to 4 hour time difference to Central European Time and GDPR considered from day one.",
    overview: [
      "European companies often face long hiring cycles and a tight market for developers. A remote partner with good overlap hours can add capacity quickly without the overhead of a new local team.",
      "Products for European users often need more than one language, cookie consent that actually works, accessible interfaces and data kept in the EU. We plan for these from the first scope, not as late additions.",
    ],
    timezone: {
      title: "Most of the European day overlaps with ours",
      description:
        "Pakistan is 4 hours ahead of Central European Time in winter and 3 hours ahead in summer.",
      rows: [
        { zone: "Central Europe (Berlin, Amsterdam, Paris, Stockholm)", overlap: "Live collaboration 9:00 a.m. to 2:00 p.m. CET" },
        { zone: "Ireland and Portugal (GMT / IST)", overlap: "Live collaboration 9:00 a.m. to 1:00 p.m." },
        { zone: "Eastern Europe (EET)", overlap: "Live collaboration 9:00 a.m. to 3:00 p.m." },
      ],
    },
    benefits: [
      { icon: "database", title: "GDPR-aware by design", description: "Personal data, consent, retention and access rights are planned into the system, and we can sign a DPA." },
      { icon: "cloud", title: "EU hosting", description: "Deploy to EU cloud regions such as Frankfurt, Amsterdam or Dublin so data stays in the EU." },
      { icon: "globe", title: "Multilingual products", description: "Interfaces and websites built for several languages, including translation workflows." },
      { icon: "check", title: "Accessibility in mind", description: "Interfaces built with accessibility guidelines in mind, ahead of the European Accessibility Act." },
      { icon: "calendar", title: "Strong time overlap", description: "Most of the European working day overlaps with ours, so live collaboration is easy." },
      { icon: "code", title: "Clear ownership", description: "Code and deliverables stay in your accounts, with ownership written into the contract." },
    ],
    considerations: [
      "We can sign a data processing agreement (DPA) and build to your GDPR policies.",
      "Hosting in an EU region of AWS, Google Cloud, Azure or a European provider of your choice.",
      "Multilingual content, local date and currency formats and SEPA-friendly payment providers can be scoped in.",
      "Pricing is quoted per project after scoping; ask if you need the quote in EUR.",
    ],
    services: ["custom-software-development", "website-development", "mobile-app-development", "ai-chatbot-development", "software-maintenance-support", "seo-services"],
    faqs: [
      { question: "Can you build GDPR-compliant software?", answer: "We design systems around GDPR requirements such as lawful consent, data minimisation, retention, access rights and secure storage, and can sign a data processing agreement. Final compliance also depends on your own policies and processes, which we build to." },
      { question: "Can our data stay in the EU?", answer: "Yes. Applications and databases can be deployed to an EU cloud region of your chosen provider." },
      { question: "Do you build multilingual websites and apps?", answer: "Yes. We build interfaces that support several languages and local formats, and can set up a workflow for adding translations." },
      { question: "What is the time difference with Central Europe?", answer: "Pakistan is 3 to 4 hours ahead of Central European Time, so most of your working day overlaps with ours." },
    ],
  },
  {
    slug: "uae",
    market: "United Arab Emirates",
    shortName: "the UAE",
    navLabel: "UAE & Dubai",
    areaServed: [
      { "@type": "Country", name: "United Arab Emirates" },
      { "@type": "City", name: "Dubai" },
      { "@type": "City", name: "Abu Dhabi" },
    ],
    title: "Software & App Development for Dubai & UAE | Qordic Technologies",
    description:
      "Custom software, bilingual Arabic-English websites, mobile apps, real estate software and WhatsApp AI chatbots for businesses in Dubai, Abu Dhabi and across the UAE.",
    eyebrow: "For businesses in Dubai, Abu Dhabi and the UAE",
    heading: "Software and app development",
    accent: "for UAE businesses.",
    intro:
      "Qordic Technologies builds custom software, bilingual websites, mobile apps, real estate systems and WhatsApp AI chatbots for businesses in Dubai, Abu Dhabi, Sharjah and across the UAE, just one hour ahead of Gulf Standard Time.",
    overview: [
      "UAE businesses move fast and serve customers in several languages. Websites and apps usually need Arabic and English with proper right-to-left layouts, WhatsApp as a main sales channel and payment options customers already trust.",
      "With only a one-hour time difference, working with us feels like working with a team down the road: same working hours, live calls whenever you need them and quick turnaround on feedback.",
    ],
    timezone: {
      title: "Practically the same working day",
      description:
        "Pakistan is just 1 hour ahead of Gulf Standard Time all year round, and our Monday to Friday week matches the UAE working week.",
      rows: [
        { zone: "Dubai, Abu Dhabi, Sharjah (GST)", overlap: "Full working-day overlap, Monday to Friday" },
      ],
    },
    benefits: [
      { icon: "globe", title: "Arabic and English", description: "Bilingual websites and apps with proper right-to-left (RTL) layouts, not a mirrored afterthought." },
      { icon: "message", title: "WhatsApp-first", description: "WhatsApp chatbots, click-to-chat and lead capture for the channel UAE customers actually use." },
      { icon: "building", title: "Real estate software", description: "Listing portals, CRMs, off-plan booking and installment tracking for agencies and developers." },
      { icon: "calendar", title: "Same working hours", description: "Only one hour apart, so live calls and fast feedback are easy." },
      { icon: "bot", title: "AI chatbots", description: "Bilingual AI assistants that answer questions and qualify leads with human handoff." },
      { icon: "headset", title: "Ongoing support", description: "Maintenance, updates and improvements after launch on a monthly plan." },
    ],
    considerations: [
      "Bilingual Arabic-English content with right-to-left layouts and Arabic-friendly typography.",
      "Payment gateways and buy-now-pay-later providers popular in the UAE can be integrated as part of the scope.",
      "Hosting in a UAE or Middle East cloud region if your data needs to stay in the region.",
      "Personal data handling planned around the UAE data protection law and your own policies.",
    ],
    services: ["real-estate-software", "website-development", "mobile-app-development", "ai-chatbot-development", "custom-software-development", "seo-services"],
    faqs: [
      { question: "Do you build Arabic websites and apps?", answer: "Yes. We build bilingual Arabic-English websites and apps with right-to-left layouts, Arabic-friendly fonts and content structures that work in both languages." },
      { question: "Can you build real estate software for Dubai agencies and developers?", answer: "Yes. Property listing portals, lead and customer CRMs, off-plan booking, installment and document tracking are among the systems we build." },
      { question: "What is the time difference between Pakistan and the UAE?", answer: "Just one hour. Pakistan is one hour ahead of Gulf Standard Time, so our working days overlap almost completely." },
      { question: "Can you build a WhatsApp chatbot for my UAE business?", answer: "Yes. We build WhatsApp and website chatbots that answer common questions in Arabic and English, collect lead details and hand conversations over to your team." },
    ],
  },
  {
    slug: "saudi-arabia",
    market: "Saudi Arabia",
    shortName: "Saudi Arabia",
    navLabel: "Saudi Arabia",
    areaServed: [
      { "@type": "Country", name: "Saudi Arabia" },
      { "@type": "City", name: "Riyadh" },
      { "@type": "City", name: "Jeddah" },
    ],
    title: "Software & App Development for Saudi Arabia | Qordic Technologies",
    description:
      "Custom software, Arabic-English websites, mobile apps and AI chatbots for businesses in Riyadh, Jeddah and across Saudi Arabia, with Sunday-to-Thursday support.",
    eyebrow: "For businesses in Riyadh, Jeddah and across KSA",
    heading: "Software and app development",
    accent: "for Saudi businesses.",
    intro:
      "Qordic Technologies builds custom software, bilingual websites, mobile apps and AI chatbots for Saudi startups and SMEs, two hours ahead of Arabia Standard Time and available through the Saudi working week.",
    overview: [
      "Digital transformation is moving quickly across Saudi Arabia, and businesses need systems that work in Arabic first, handle local payment methods and keep data where regulations expect it.",
      "Because the Saudi working week runs Sunday to Thursday, we arrange support and review calls to cover your working days, not only ours.",
    ],
    timezone: {
      title: "Hours arranged around the Saudi working week",
      description:
        "Pakistan is 2 hours ahead of Arabia Standard Time all year round. Coverage on Sundays is arranged as part of your engagement.",
      rows: [
        { zone: "Riyadh, Jeddah, Dammam (AST)", overlap: "Live collaboration across most of the working day" },
        { zone: "Saudi working week (Sunday to Thursday)", overlap: "Sunday support and calls arranged by agreement" },
      ],
    },
    benefits: [
      { icon: "globe", title: "Arabic-first interfaces", description: "Websites and apps designed for Arabic and right-to-left reading, with English as a second language." },
      { icon: "database", title: "Data kept in region", description: "Deployment to Saudi or Middle East cloud regions, with data handling planned around the PDPL." },
      { icon: "phone", title: "Mobile apps", description: "Customer and staff apps for Android and iOS, built around how your users actually work." },
      { icon: "bot", title: "Bilingual AI chatbots", description: "Website and WhatsApp assistants that answer in Arabic and English and hand off to your team." },
      { icon: "calendar", title: "Your working week", description: "Support and review calls arranged around Sunday to Thursday." },
      { icon: "code", title: "Full ownership", description: "Source code and accounts stay with your company, written into the contract." },
    ],
    considerations: [
      "Arabic-first, right-to-left design with English support.",
      "Local payment methods, such as mada cards, Apple Pay and Saudi buy-now-pay-later providers, can be scoped in through your payment gateway.",
      "Personal data handling planned around Saudi Arabia's Personal Data Protection Law (PDPL) and your own policies.",
      "E-invoicing (ZATCA) integration can be scoped for systems that issue invoices.",
    ],
    services: ["custom-software-development", "mobile-app-development", "website-development", "ai-chatbot-development", "real-estate-software", "software-maintenance-support"],
    faqs: [
      { question: "Can you build Arabic websites and apps for Saudi customers?", answer: "Yes. We build Arabic-first websites and apps with right-to-left layouts and Arabic-friendly typography, with English as a second language where needed." },
      { question: "Do you work on Sundays for Saudi clients?", answer: "Sunday coverage is arranged as part of the engagement, so support and review calls fit your Sunday to Thursday working week." },
      { question: "Can our data be hosted in Saudi Arabia?", answer: "Yes. We can deploy to a Saudi or Middle East cloud region with your chosen provider and plan data handling around the PDPL." },
      { question: "Can you integrate ZATCA e-invoicing?", answer: "If your system issues invoices, ZATCA e-invoicing integration can be included in the scope, usually through an approved provider or your accounting software." },
    ],
  },
];

export function getMarketPage(slug) {
  return marketPages.find((page) => page.slug === slug);
}

export function marketPagePath(slug) {
  return `/global/${slug}`;
}
