// Dedicated, keyword-focused landing page for each service.
// Pure data (no JSX) so the sitemap / llms.txt generators can import it in Node.
// `detailsId` links a page to its entry in services.js (image + capabilities).

export const defaultServiceProcess = [
  {
    number: "01",
    title: "Discovery call",
    description:
      "We talk through the problem, the people involved, existing tools and what a good outcome looks like for you.",
  },
  {
    number: "02",
    title: "Scope & proposal",
    description:
      "You receive a written scope with priorities, delivery phases and a tailored quote before any work starts.",
  },
  {
    number: "03",
    title: "Build in stages",
    description:
      "Work is delivered in focused phases with regular check-ins, so you can review progress and give feedback early.",
  },
  {
    number: "04",
    title: "Launch & support",
    description:
      "We prepare the handoff, support the launch and agree how maintenance and future improvements will be handled.",
  },
];

export const servicePages = [
  {
    slug: "custom-software-development",
    detailsId: "custom-details",
    need: "Custom Software",
    navLabel: "Custom Software Development",
    serviceType: "Custom software development",
    title: "Custom Software Development Company in Pakistan | Qordic Technologies",
    description:
      "Custom software development by Qordic Tech: web applications, internal tools, workflow automation and system integrations built around your business process.",
    eyebrow: "Custom software development",
    heading: "Custom software development",
    accent: "built around your workflow.",
    intro:
      "When off-the-shelf tools force your team into workarounds, a purpose-built application can fit the way your business actually operates. Qordic Technologies plans and builds custom software, from internal tools and dashboards to customer-facing web platforms.",
    overview: [
      "Custom software development starts with understanding the process, not the technology. We map who uses the system, what decisions they make, which information they need and where today's tools slow them down. That understanding becomes a clear scope you can review before development begins.",
      "We build in phases, so a first useful version can reach your team sooner while later features are prioritised against real feedback. Integrations with the tools you already rely on, such as spreadsheets, accounting software, CRMs or payment providers, are planned as part of the scope rather than treated as an afterthought.",
    ],
    includes: [
      { icon: "code", title: "Web applications", description: "Browser-based platforms for customers, partners or staff, designed around defined user roles and tasks." },
      { icon: "layers", title: "Internal tools & dashboards", description: "Admin panels, reporting views and back-office tools that replace manual spreadsheets and repeated data entry." },
      { icon: "workflow", title: "Workflow automation", description: "Approvals, notifications and repetitive handoffs turned into consistent, trackable steps." },
      { icon: "database", title: "System integrations & APIs", description: "Connections between your software and the third-party services or databases your team already uses." },
      { icon: "cloud", title: "SaaS & MVP development", description: "A focused first version of a software product so you can test the idea with real users before scaling." },
      { icon: "check", title: "Testing & handoff", description: "Agreed testing, documentation and access handover so your team can operate the system with confidence." },
    ],
    idealFor: [
      "Businesses running key operations on spreadsheets, chat groups or paper records",
      "Teams whose current tools do not match how they sell, deliver or report",
      "Founders who need a minimum viable product (MVP) for a new software idea",
      "Companies that need existing systems to share data instead of re-typing it",
    ],
    faqs: [
      { question: "What is custom software development?", answer: "Custom software development is the process of designing and building an application for a specific business need, instead of adapting your process to a generic product. The software is planned around your users, rules and existing systems." },
      { question: "How much does custom software cost?", answer: "Cost depends on the number of features and user roles, integrations, design requirements and the support needed after launch. We share a tailored quote after a discovery conversation and a written scope, so you know what is included before work begins." },
      { question: "How long does a custom software project take?", answer: "Timelines depend on scope and how quickly decisions and feedback are provided. Phased delivery lets a first useful version launch earlier while further features are added in later stages." },
      { question: "Who owns the source code?", answer: "Ownership and licensing terms are agreed in the project contract before work begins. Ask us to cover code ownership and access handover specifically in your proposal." },
    ],
    related: ["website-development", "mobile-app-development", "software-maintenance-support"],
  },
  {
    slug: "website-development",
    detailsId: "websites-details",
    need: "Websites and Portals",
    navLabel: "Website Development",
    serviceType: "Website and web portal development",
    title: "Website Development & Web Portals | Qordic Technologies",
    description:
      "Responsive business websites, landing pages and customer portals by Qordic Technologies, planned for clear content, fast loading and search visibility.",
    eyebrow: "Website development",
    heading: "Website development",
    accent: "that turns visitors into enquiries.",
    intro:
      "Your website is often the first place a customer judges your business. Qordic Tech builds responsive business websites, landing pages and secure portals that explain your offer clearly and make the next step easy to take.",
    overview: [
      "Every website project begins with your audience and goals: who visits, what they need to find and which action matters most, whether that is a call, a WhatsApp message, a quote request or a booking. Page structure, content and calls to action are planned around those journeys.",
      "We build mobile-first and pay attention to the technical foundations that help search engines and visitors alike: fast loading, clean page structure, descriptive titles and metadata, structured data and accessible markup. For businesses that need more than a brochure site, we plan customer or partner portals with logins and task-focused features.",
    ],
    includes: [
      { icon: "globe", title: "Business websites", description: "Multi-page company websites with clear service pages, contact routes and brand-consistent design." },
      { icon: "sparkles", title: "Landing pages", description: "Focused pages for a campaign, product or service, built around a single conversion goal." },
      { icon: "database", title: "Customer & partner portals", description: "Secure, login-based areas where users can view information, submit requests or track progress." },
      { icon: "phone", title: "Responsive, mobile-first build", description: "Layouts tested across common phone, tablet and desktop sizes so key actions always work." },
      { icon: "activity", title: "SEO-ready foundations", description: "Metadata, structured data, sitemaps and performance considered from the start of the build." },
      { icon: "headset", title: "Updates & maintenance", description: "Ongoing content updates, fixes and improvements after launch, agreed as part of a support plan." },
    ],
    idealFor: [
      "New businesses that need a professional website to build trust",
      "Companies with an outdated site that is hard to update or slow on mobile",
      "Service providers who want more enquiries from search and social traffic",
      "Organisations that need a secure portal for customers, agents or partners",
    ],
    faqs: [
      { question: "What is the difference between a website and a web portal?", answer: "A website mainly presents information to visitors. A web portal adds logins and personalised features, such as dashboards, document access, requests or account management for specific user groups." },
      { question: "Will my website work on mobile phones?", answer: "Yes. Websites are built responsively and checked across common screen sizes so content and key actions remain usable on phones, tablets and desktops." },
      { question: "Do you include SEO in website development?", answer: "Technical SEO foundations such as page titles, meta descriptions, structured data, sitemaps and performance are considered during the build. Ongoing SEO work can be added as a separate service." },
      { question: "Can I update the website content myself?", answer: "That depends on how the site is built. If you need to edit content regularly, tell us early so the right content-management approach can be included in the scope." },
    ],
    related: ["seo-services", "graphic-design", "custom-software-development"],
  },
  {
    slug: "mobile-app-development",
    detailsId: "mobile-details",
    need: "Mobile Applications",
    navLabel: "Mobile App Development",
    serviceType: "Mobile app development",
    title: "Mobile App Development for Android & iOS | Qordic Technologies",
    description:
      "Mobile app development by Qordic Technologies: customer and staff apps for Android and iOS, planned around real user journeys and connected to your systems.",
    eyebrow: "Mobile app development",
    heading: "Mobile app development",
    accent: "for Android and iOS.",
    intro:
      "Customers and staff expect to complete important tasks from their phones. Qordic Tech plans and builds mobile applications that focus on the journeys that matter most and connect cleanly to your website, APIs and business data.",
    overview: [
      "A successful app starts with a short list of jobs it must do well. We work with you to define the key users, their most frequent tasks and what should happen offline, on notifications and when something goes wrong. That focus keeps the first release useful and the budget under control.",
      "Behind most apps is a backend: user accounts, data storage and connections to existing systems. We plan the app and its backend together, choose the implementation approach based on your device, performance and budget requirements, and prepare for app store submission and post-launch updates.",
    ],
    includes: [
      { icon: "phone", title: "Customer-facing apps", description: "Apps for ordering, booking, tracking, loyalty or account management, designed around your customers' journeys." },
      { icon: "business", title: "Staff & field apps", description: "Tools for teams on the move: checklists, data capture, job updates and approvals from a phone." },
      { icon: "layers", title: "UI/UX design", description: "Screen flows and interface design focused on clarity, accessibility and the fewest steps to finish a task." },
      { icon: "cloud", title: "Backend & APIs", description: "User accounts, data storage and APIs that let the app share information with your web services." },
      { icon: "check", title: "Testing & store release", description: "Device testing and preparation for Google Play and Apple App Store submission." },
      { icon: "headset", title: "Updates after launch", description: "Bug fixes, OS compatibility updates and new features planned through ongoing support." },
    ],
    idealFor: [
      "Businesses whose customers repeatedly order, book or check status",
      "Field teams that need to capture information away from a desk",
      "Startups validating a mobile-first product idea",
      "Companies extending an existing website or platform to mobile",
    ],
    faqs: [
      { question: "Do you build apps for both Android and iOS?", answer: "Yes. The implementation approach, such as a cross-platform build or separate native apps, is chosen based on your requirements, performance needs and budget, and discussed before development starts." },
      { question: "How much does it cost to build a mobile app?", answer: "App cost depends on the number of screens and features, the backend and integrations required, design complexity and ongoing support. A tailored quote follows a discovery conversation and written scope." },
      { question: "Will you publish the app to the app stores?", answer: "We can prepare builds and support submission to Google Play and the Apple App Store. Store developer accounts are normally owned by your business." },
      { question: "Can the app connect to my existing website or software?", answer: "Usually, yes. We review how your current systems expose data and plan APIs or integrations so the app and your other services stay in sync." },
    ],
    related: ["custom-software-development", "ai-chatbot-development", "software-maintenance-support"],
  },
  {
    slug: "ai-chatbot-development",
    detailsId: "ai-details",
    need: "AI Chatbots",
    navLabel: "AI Chatbot Development",
    serviceType: "AI chatbot development",
    title: "AI Chatbot Development for Businesses | Qordic Technologies",
    description:
      "AI chatbot development by Qordic Technologies for websites and WhatsApp: answer customer questions, qualify leads and support teams with clear limits and human handoff.",
    eyebrow: "AI chatbot development",
    heading: "AI chatbot development",
    accent: "with clear limits and human handoff.",
    intro:
      "An AI chatbot can answer common questions instantly, collect enquiry details and help staff find internal information faster. Qordic Tech designs business chatbots around a defined use case, approved information sources and a clear route to a real person.",
    overview: [
      "The most useful chatbots do a few things well. We start by identifying the questions people ask most, the information the assistant may use and the situations where it should stop and hand over to your team. That keeps answers relevant and reduces the risk of the assistant guessing.",
      "Depending on the use case, a chatbot can live on your website, connect to messaging channels or sit inside an internal tool. We plan how the knowledge it relies on is kept up to date, how conversations are reviewed and how you will measure whether the assistant is actually helping customers and staff.",
    ],
    includes: [
      { icon: "bot", title: "Website chatbots", description: "Assistants that answer service, pricing-process and availability questions and capture enquiry details." },
      { icon: "message", title: "Messaging channel bots", description: "Conversational flows for channels such as WhatsApp, planned around the platform's rules and your support hours." },
      { icon: "bookOpen", title: "Knowledge-base assistants", description: "Internal assistants that help staff find answers in approved documents, policies and FAQs." },
      { icon: "workflow", title: "Lead qualification", description: "Guided conversations that collect the information your sales team needs before following up." },
      { icon: "headset", title: "Human handoff", description: "Clear escalation to a person when a question is sensitive, complex or outside the assistant's scope." },
      { icon: "activity", title: "Review & improvement", description: "Conversation review and content updates so the assistant stays accurate as your business changes." },
    ],
    idealFor: [
      "Businesses answering the same customer questions every day",
      "Sales teams that want enquiries pre-qualified before a call",
      "Support teams that need help outside office hours",
      "Organisations with large internal documents that staff struggle to search",
    ],
    faqs: [
      { question: "What can an AI chatbot do for my business?", answer: "A well-scoped chatbot can answer frequent questions, collect enquiry details, guide visitors to the right service and help staff search approved internal information, while handing complex or sensitive matters to a person." },
      { question: "Will the chatbot give wrong answers?", answer: "Any AI system can make mistakes, so we limit the assistant to approved information, define topics it should not answer and add a human handoff. Regular review of conversations helps improve accuracy over time." },
      { question: "Can the chatbot work on WhatsApp?", answer: "Messaging integrations such as WhatsApp are possible depending on the platform's business API requirements. We review the channel rules and setup needs during scoping." },
      { question: "What do I need to provide to build a chatbot?", answer: "Typically a list of common questions, approved content such as service details, policies or FAQs, and a decision on when conversations should be passed to your team." },
    ],
    related: ["custom-software-development", "website-development", "bpo-outsourcing-services"],
  },
  {
    slug: "real-estate-software",
    detailsId: "real-estate-details",
    need: "Real Estate Software",
    navLabel: "Real Estate Software",
    serviceType: "Real estate software development",
    title: "Real Estate Software: CRM & Property Portals | Qordic Technologies",
    description:
      "Real estate software by Qordic Tech: property listings, lead and customer CRM, booking, installment and document tracking for agencies, builders and developers.",
    eyebrow: "Real estate software",
    heading: "Real estate software",
    accent: "for agencies, builders and developers.",
    intro:
      "Property businesses juggle listings, leads, site visits, bookings, payments and documents. Qordic Technologies builds real estate software that brings that information together so sales, operations and management work from the same records.",
    overview: [
      "We begin by mapping your property journey: how enquiries arrive, how agents follow up, how units are reserved and how payments, installments and paperwork are tracked. That map becomes the basis for a system that reflects your real process instead of a generic template.",
      "Depending on your needs, the platform can include a public property website, an internal CRM for leads and customers, inventory and availability management, booking and installment tracking, document records and management reporting. Features are prioritised so the most valuable parts launch first.",
    ],
    includes: [
      { icon: "home", title: "Property listing websites", description: "Searchable property and project pages with enquiry forms connected to your sales team." },
      { icon: "database", title: "Real estate CRM", description: "Lead capture, follow-up reminders and customer history for agents and sales managers." },
      { icon: "building", title: "Inventory & unit management", description: "Plots, units and availability kept consistent so teams don't double-book or quote outdated information." },
      { icon: "calendar", title: "Bookings & installments", description: "Reservation, payment schedule and installment tracking according to your rules." },
      { icon: "bookOpen", title: "Document tracking", description: "Records of agreements, allotments and transfer paperwork linked to each customer and unit." },
      { icon: "activity", title: "Management reporting", description: "Dashboards for sales pipeline, collections and inventory status." },
    ],
    idealFor: [
      "Real estate agencies managing many leads and listings",
      "Builders and developers selling units or plots on installments",
      "Property managers tracking tenants, rent and maintenance",
      "Housing projects that need a professional online presence and enquiry flow",
    ],
    faqs: [
      { question: "What is real estate software?", answer: "Real estate software helps property businesses manage listings, leads, customers, bookings, payments and documents in one connected system, instead of across spreadsheets and chat groups." },
      { question: "Can the software track installment plans?", answer: "Yes. Installment schedules, payments received and outstanding balances can be modelled according to your project's payment rules during scoping." },
      { question: "Can you build a property website and CRM together?", answer: "Yes. A public property website can feed enquiries directly into the internal CRM so agents can respond quickly and every lead is recorded." },
      { question: "Is real estate software only for large developers?", answer: "No. The scope can start small, for example a lead CRM and listing website for an agency, and grow with additional modules later." },
    ],
    related: ["custom-software-development", "website-development", "mobile-app-development"],
  },
  {
    slug: "bpo-outsourcing-services",
    detailsId: "business-support-details",
    need: "Outsourcing and BPO Support",
    navLabel: "BPO & Outsourcing",
    serviceType: "Business process outsourcing",
    title: "BPO & Outsourcing Services from Pakistan | Qordic Technologies",
    description:
      "Outsourcing and BPO support from Qordic Technologies: back-office tasks, data entry, customer support and admin work with clear scope, coverage and handoffs.",
    eyebrow: "Outsourcing & BPO support",
    heading: "Outsourcing & BPO services",
    accent: "with clear scope and handoffs.",
    intro:
      "When your team needs extra capacity for defined tasks, outsourcing can help, as long as responsibilities are clear. Qordic Tech offers BPO and remote business support with agreed task boundaries, coverage hours and escalation routes.",
    overview: [
      "Good outsourcing starts with a precise description of the work: what is handled, what information is needed, what quality looks like and when an issue must be escalated to your team. We agree those details in writing before support begins, so there is no confusion about ownership.",
      "Support can be arranged around your time zone and operating hours. We set up communication routines and reporting so you can see what was handled, what is pending and what needs your decision.",
    ],
    includes: [
      { icon: "database", title: "Data entry & processing", description: "Accurate entry, cleanup and updating of records in your systems or spreadsheets." },
      { icon: "headset", title: "Customer support", description: "Email, chat or message-based support for defined question types and agreed hours." },
      { icon: "business", title: "Back-office administration", description: "Routine admin tasks such as order processing, scheduling and document preparation." },
      { icon: "check", title: "Defined task scope", description: "Written task boundaries, quality expectations and escalation points before work begins." },
      { icon: "calendar", title: "Time-zone aware coverage", description: "Support windows arranged around your operating hours and customers." },
      { icon: "activity", title: "Reporting & handoffs", description: "Regular updates on completed and pending work so your team stays in control." },
    ],
    idealFor: [
      "Growing businesses that need capacity without hiring full-time staff",
      "International companies looking for remote support from Pakistan",
      "Teams overloaded with repetitive administrative work",
      "Businesses that need support coverage outside their local hours",
    ],
    faqs: [
      { question: "What is BPO?", answer: "BPO, or business process outsourcing, means delegating defined business tasks such as data entry, customer support or back-office administration to an external team under agreed responsibilities." },
      { question: "Which tasks can be outsourced?", answer: "Repeatable tasks with clear instructions are best suited, such as data processing, support for common questions, order handling and administrative work. We review your tasks to confirm fit before starting." },
      { question: "How is data kept confidential?", answer: "Access levels, data handling rules and confidentiality agreements such as an NDA are discussed and agreed before any sensitive information is shared." },
      { question: "Can support be provided in my time zone?", answer: "Coverage hours are agreed during scoping and can be arranged around your business hours where feasible." },
    ],
    related: ["ai-chatbot-development", "software-maintenance-support", "custom-software-development"],
  },
  {
    slug: "software-maintenance-support",
    detailsId: "support-details",
    need: "Ongoing Support",
    navLabel: "Maintenance & Support",
    serviceType: "Software maintenance and support",
    title: "Software Maintenance & Website Support Services | Qordic Technologies",
    description:
      "Software and website maintenance by Qordic Technologies: bug fixes, updates, monitoring, security patches and planned improvements after launch.",
    eyebrow: "Maintenance & ongoing support",
    heading: "Software maintenance",
    accent: "and ongoing support.",
    intro:
      "Launch is the start of a system's life, not the end. Qordic Tech provides maintenance and support for websites, apps and custom software so issues are handled, dependencies stay current and improvements are planned rather than rushed.",
    overview: [
      "We agree a support arrangement that fits your system: how issues are reported, how they are prioritised, what response expectations apply and which routine tasks, such as updates, backups checks or security patches, are included.",
      "Beyond fixing problems, ongoing support gives you a partner to review new requests, estimate improvements and plan releases in line with business priorities. We can also take over maintenance of existing systems after an initial technical review.",
    ],
    includes: [
      { icon: "activity", title: "Bug fixes & issue handling", description: "A clear process to report, assess and resolve problems according to agreed priorities." },
      { icon: "cloud", title: "Updates & security patches", description: "Keeping frameworks, plugins and dependencies current to reduce security and compatibility risk." },
      { icon: "check", title: "Monitoring & health checks", description: "Routine checks on availability, errors and performance, agreed as part of the support scope." },
      { icon: "sparkles", title: "Planned improvements", description: "New features and enhancements estimated and scheduled around your priorities." },
      { icon: "code", title: "Existing system takeover", description: "Technical review and documentation of a system built by another team before ongoing support begins." },
      { icon: "headset", title: "Agreed communication", description: "Defined channels, contacts and update rhythm so you always know the status of requests." },
    ],
    idealFor: [
      "Businesses whose website or app has no dedicated technical owner",
      "Teams inheriting software from a previous developer or agency",
      "Companies that want regular updates instead of emergency fixes",
      "Products that need continuous small improvements after launch",
    ],
    faqs: [
      { question: "What does software maintenance include?", answer: "Typically bug fixes, dependency and security updates, routine health checks and small improvements. The exact scope and response expectations are agreed in a support arrangement." },
      { question: "Can you support software built by another company?", answer: "Yes, after a technical review to understand the code, hosting and documentation. The review identifies risks and what is needed before ongoing support starts." },
      { question: "Do you offer website maintenance?", answer: "Yes. Website maintenance can include content updates, fixes, performance checks and keeping the underlying platform up to date." },
      { question: "How are support requests prioritised?", answer: "Priority levels, such as critical issues versus planned improvements, are agreed up front so urgent problems are handled first and other requests are scheduled." },
    ],
    related: ["custom-software-development", "website-development", "mobile-app-development"],
  },
  {
    slug: "graphic-design",
    detailsId: "graphic-design-details",
    need: "Graphic Designing",
    navLabel: "Graphic Design",
    serviceType: "Graphic design",
    title: "Graphic Design & Branding Services | Qordic Technologies",
    description:
      "Graphic design by Qordic Technologies: logos, brand identity, social media posts, marketing materials and UI visuals designed for your audience.",
    eyebrow: "Graphic design services",
    heading: "Graphic design",
    accent: "that makes your brand recognisable.",
    intro:
      "Consistent, professional visuals help people recognise and trust your business. Qordic Tech creates branding, marketing and social media designs that communicate clearly across print and digital channels.",
    overview: [
      "We start by understanding your audience, the message and where the design will be used, whether that is a social media feed, a printed brochure, a website banner or a presentation. Visual direction is agreed before final artwork is prepared.",
      "Designs are delivered in the formats you need, with attention to brand consistency in colours, typography and tone. For ongoing marketing, we can produce regular design sets so your channels stay active and on-brand.",
    ],
    includes: [
      { icon: "sparkles", title: "Logo & brand identity", description: "Logos, colour palettes and typography guidance that give your brand a consistent look." },
      { icon: "message", title: "Social media designs", description: "Posts, stories, covers and ad creatives sized for each platform." },
      { icon: "bookOpen", title: "Marketing materials", description: "Brochures, flyers, business cards, banners and presentation decks." },
      { icon: "globe", title: "Website & UI graphics", description: "Hero images, icons and interface visuals that match your website or app." },
      { icon: "activity", title: "Campaign creatives", description: "Coordinated visual sets for launches, promotions and seasonal campaigns." },
      { icon: "check", title: "Print-ready & digital files", description: "Final files prepared in the formats and sizes required for each use." },
    ],
    idealFor: [
      "New businesses that need a logo and visual identity",
      "Brands that post on social media but lack consistent visuals",
      "Teams preparing marketing materials for events or campaigns",
      "Companies refreshing an outdated brand look",
    ],
    faqs: [
      { question: "What graphic design services do you offer?", answer: "Logo and brand identity, social media designs, marketing materials such as brochures and banners, website and UI graphics, and campaign creatives." },
      { question: "How many revisions are included?", answer: "The number of revision rounds is agreed in the project scope before design work starts, so expectations are clear on both sides." },
      { question: "Will I receive the source files?", answer: "File formats and ownership of design files are agreed in the proposal. Tell us which formats you need, such as print-ready PDF or editable source files." },
      { question: "Can you design social media posts every month?", answer: "Yes. Regular monthly design sets can be arranged based on the number of posts and platforms you need." },
    ],
    related: ["video-editing", "seo-services", "website-development"],
  },
  {
    slug: "seo-services",
    detailsId: "seo-details",
    need: "Search Engine Optimization",
    navLabel: "SEO Services",
    serviceType: "Search engine optimization",
    title: "SEO Services: Technical, On-Page & Local SEO | Qordic Technologies",
    description:
      "SEO services by Qordic Technologies: technical SEO audits, on-page optimisation, keyword research, local SEO and content planning to grow organic traffic.",
    eyebrow: "Search engine optimization",
    heading: "SEO services",
    accent: "to help the right customers find you.",
    intro:
      "Ranking well in search results helps people find your business at the exact moment they need it. Qordic Tech improves your website's technical health, content and local presence so search engines understand what you offer and who you serve.",
    overview: [
      "We begin with an SEO review of your website: how it is crawled and indexed, page speed, mobile usability, titles and descriptions, structured data, internal linking and content gaps. The findings become a prioritised plan, so the most impactful fixes happen first.",
      "On-page work aligns each important page with the searches your customers actually make. For businesses serving a city or region, local SEO, including your Google Business Profile, consistent business details and location-relevant content, helps you appear in map and local results. SEO is ongoing work, and we are transparent that results depend on competition and take time.",
    ],
    includes: [
      { icon: "activity", title: "Technical SEO audit", description: "Crawling, indexing, site speed, mobile usability, structured data and sitemap checks." },
      { icon: "search", title: "Keyword research", description: "Finding the terms your customers search for and mapping them to the right pages." },
      { icon: "bookOpen", title: "On-page optimisation", description: "Titles, meta descriptions, headings, internal links and content improvements." },
      { icon: "home", title: "Local SEO", description: "Google Business Profile optimisation and consistent business information for local visibility." },
      { icon: "sparkles", title: "Content planning", description: "Service pages and articles planned around real customer questions." },
      { icon: "check", title: "Search Console setup & reporting", description: "Monitoring impressions, clicks and indexing so progress is measured, not guessed." },
    ],
    idealFor: [
      "Businesses with a website that gets little or no organic traffic",
      "Local service providers who want to appear in Google Maps results",
      "Companies launching a new website that should be search-ready from day one",
      "Sites that lost rankings after a redesign or migration",
    ],
    faqs: [
      { question: "How long does SEO take to show results?", answer: "SEO is gradual. Technical fixes can be picked up as search engines recrawl your site, while ranking for competitive terms usually takes months of consistent work. Results depend on competition, content and your site's history." },
      { question: "Can you guarantee first position on Google?", answer: "No honest provider can guarantee rankings, because search engines control their results. We focus on the improvements that make your site more relevant, trustworthy and technically sound." },
      { question: "What is local SEO?", answer: "Local SEO helps businesses appear for searches in a specific area, including Google Maps results. It involves your Google Business Profile, consistent contact details across the web, reviews and location-relevant content." },
      { question: "Do I need SEO if I already run ads?", answer: "Ads stop when the budget stops, while organic visibility can keep bringing visitors over time. Many businesses use both: ads for immediate reach and SEO for long-term growth." },
    ],
    related: ["website-development", "graphic-design", "video-editing"],
  },
  {
    slug: "video-editing",
    detailsId: "video-editing-details",
    need: "Video Editing",
    navLabel: "Video Editing",
    serviceType: "Video editing",
    title: "Video Editing Services for Business | Qordic Technologies",
    description:
      "Video editing by Qordic Technologies: promotional videos, YouTube edits, reels and shorts, business presentations and product videos edited for each platform.",
    eyebrow: "Video editing services",
    heading: "Video editing",
    accent: "for business and social media.",
    intro:
      "Short, well-edited videos are one of the most effective ways to explain a product or service. Qordic Tech edits promotional videos, social media reels and business presentations that hold attention and match your brand.",
    overview: [
      "We discuss the purpose of the video, the audience and the platform first, because a YouTube explainer, an Instagram reel and a presentation video each need a different pace, length and format. You share your footage, logos and references, and we plan the edit around the final use.",
      "Editing can include cutting and sequencing, captions and subtitles, motion text, music and sound clean-up, colour correction and brand elements. Revisions are agreed in the scope, and final files are exported in the sizes each platform requires.",
    ],
    includes: [
      { icon: "sparkles", title: "Promotional videos", description: "Brand, service and product videos for websites, ads and presentations." },
      { icon: "phone", title: "Reels, shorts & TikTok edits", description: "Vertical short-form videos with captions and pacing suited to social feeds." },
      { icon: "globe", title: "YouTube video editing", description: "Long-form edits with intros, chapters, graphics and thumbnails coordination." },
      { icon: "message", title: "Captions & subtitles", description: "On-screen captions that improve accessibility and keep viewers watching without sound." },
      { icon: "bookOpen", title: "Presentation & training videos", description: "Clear, structured videos for business presentations, onboarding and tutorials." },
      { icon: "check", title: "Platform-ready exports", description: "Final files in the aspect ratios and formats each platform needs." },
    ],
    idealFor: [
      "Businesses that want consistent video content for social media",
      "Brands launching a product or campaign",
      "Creators and companies publishing on YouTube",
      "Teams producing training or presentation videos",
    ],
    faqs: [
      { question: "What types of videos do you edit?", answer: "Promotional and product videos, social media reels and shorts, YouTube videos, business presentations and training videos." },
      { question: "Do I need to provide the footage?", answer: "Usually yes. You provide the raw footage, logos and any references, and we plan the edit around your goal and platform." },
      { question: "Can you add captions and music?", answer: "Yes. Captions, subtitles, motion text and background music can be included, subject to the scope and appropriate music licensing." },
      { question: "How many revisions are included?", answer: "Revision rounds are agreed in the scope before editing starts, so turnaround and expectations are clear." },
    ],
    related: ["graphic-design", "seo-services", "website-development"],
  },
];

export function getServicePage(slug) {
  return servicePages.find((page) => page.slug === slug);
}

export function servicePagePath(slug) {
  return `/services/${slug}`;
}

// Maps the IDs used on the Services overview / home cards to landing pages.
export const servicePageByAreaId = {
  "real-estate": "real-estate-software",
  "custom-software": "custom-software-development",
  "mobile-apps": "mobile-app-development",
  "ai-chatbots": "ai-chatbot-development",
  websites: "website-development",
  "business-support": "bpo-outsourcing-services",
  support: "software-maintenance-support",
  "graphic-design": "graphic-design",
  seo: "seo-services",
  "video-editing": "video-editing",
};

export const servicePageByDetailsId = Object.fromEntries(
  servicePages.map((page) => [page.detailsId, page.slug]),
);
