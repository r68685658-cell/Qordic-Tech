import { motion, useReducedMotion } from "framer-motion";
import {
  ArrowDownRight,
  ArrowRight,
  ArrowUpRight,
  Bot,
  Boxes,
  Building2,
  Check,
  Cloud,
  Code2,
  Database,
  Globe2,
  Layers3,
  LayoutDashboard,
  Link2,
  Map,
  MessageCircle,
  Paintbrush2,
  Play,
  Rocket,
  Search,
  ShieldCheck,
  Smartphone,
  Sparkles,
  Workflow,
} from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { Reveal } from "../shared/Reveal.jsx";
import { Button } from "../../ui/Button.jsx";
import { Container } from "../../ui/Container.jsx";

const technologyCards = [
  {
    icon: Code2,
    title: "Website Development",
    description: "Professional, responsive websites for businesses, startups, and individuals.",
    capabilities: ["Modern websites", "Responsive layouts", "Better user experiences"],
    image: "/assets/services/websites-portals.jpg",
    imageAlt: "Desktop and laptop screens displaying a modern website and code.",
    imageWidth: 1200,
    imageHeight: 800,
    visual: "browser",
    cursor: "code",
    to: "/services#websites",
    label: "Explore website services",
  },
  {
    icon: Code2,
    title: "Software Development",
    description: "Custom software shaped around business requirements and operational needs.",
    capabilities: ["Custom solutions", "Workflow improvements", "Business operations"],
    image: "/assets/services/custom-software.jpg",
    imageAlt: "Developer workstation with software code shown across computer screens.",
    imageWidth: 1200,
    imageHeight: 800,
    visual: "software",
    cursor: "code",
    to: "/services#custom-software",
    label: "Explore software",
  },
  {
    icon: Paintbrush2,
    title: "Graphic Designing",
    description: "Creative visuals for branding, promotion, social media, and business needs.",
    capabilities: ["Branding materials", "Promotional graphics", "Social media designs"],
    image: "/assets/services/graphic-design.webp",
    imageAlt: "Graphic design workspace with typography, interface layouts and creative tools.",
    imageWidth: 1400,
    imageHeight: 900,
    visual: "design",
    cursor: "design",
    to: "/services",
    label: "Explore design services",
  },
  {
    icon: Search,
    title: "Search Engine Optimization",
    description: "Improve search visibility, optimize website content, and reach relevant audiences organically.",
    capabilities: ["Search visibility", "Content optimization", "Organic reach"],
    image: "/assets/services/seo-analytics.webp",
    imageAlt: "Analytics dashboard with website traffic graphs and performance metrics.",
    imageWidth: 1400,
    imageHeight: 900,
    visual: "search",
    cursor: "search",
    to: "/services",
    label: "Discuss SEO",
  },
  {
    icon: Play,
    title: "Video Editing",
    description: "Polished video content for promotion, social media, presentations, and digital media.",
    capabilities: ["Promotional videos", "Social content", "Business presentations"],
    image: "/assets/services/video-editing.webp",
    imageAlt: "Professional video editing timeline displayed on a workstation monitor.",
    imageWidth: 1400,
    imageHeight: 900,
    visual: "video",
    cursor: "video",
    to: "/services",
    label: "Discuss video editing",
  },
  {
    icon: Building2,
    title: "Real Estate Solutions",
    description: "Digital solutions that help real estate businesses present properties and promote services.",
    capabilities: ["Property presentation", "Digital promotion", "Business solutions"],
    image: "/assets/services/real-estate-solutions.webp",
    imageAlt: "Contemporary residential property with premium open-plan architecture.",
    imageWidth: 1400,
    imageHeight: 900,
    visual: "property",
    cursor: "property",
    to: "/services#real-estate",
    label: "Explore all services",
  },
];

const stages = [
  { icon: Map, title: "Discovery", description: "Understand the business goal, users, workflows and constraints before defining the work." },
  { icon: Layers3, title: "Strategy", description: "Agree priorities, scope, dependencies and a practical delivery plan together." },
  { icon: Paintbrush2, title: "UI/UX Design", description: "Shape the key journeys and interface direction around the people using the product." },
  { icon: Code2, title: "Development", description: "Build in focused stages, keeping progress visible and feedback timely." },
  { icon: ShieldCheck, title: "Testing & Quality", description: "Check the agreed experience and prepare the product for its intended use." },
  { icon: Rocket, title: "Launch & Support", description: "Plan the handoff, launch and any maintenance or improvements needed afterwards." },
];

const conceptExperiences = [
  {
    category: "Business software",
    title: "Operations workspace",
    description: "A concept for bringing routine tasks, records and team handoffs into one view.",
    tags: ["Workflow", "Records", "Reporting"],
    image: "/assets/concepts/operations-workspace.webp",
    imageAlt: "Business workflow dashboard with task boards and data charts on multiple monitors and a tablet.",
    to: "/services#erp",
    serviceLabel: "Explore software services",
  },
  {
    category: "Web experience",
    title: "Customer service portal",
    description: "An illustrative portal concept for helping customers find information and complete common tasks.",
    tags: ["Web portal", "Self-service", "Responsive"],
    image: "/assets/concepts/customer-service-portal.webp",
    imageAlt: "Customer service agents wearing headsets and collaborating at a desktop computer.",
    to: "/services#websites",
    serviceLabel: "Explore web services",
  },
  {
    category: "Mobile product",
    title: "Connected field companion",
    description: "A sample mobile experience concept for staff who need relevant work information on the go.",
    tags: ["Mobile", "Tasks", "Connected data"],
    image: "/assets/concepts/connected-field-companion.webp",
    imageAlt: "Field engineer in a safety vest checking a smartphone at a construction site.",
    to: "/services#mobile-apps",
    serviceLabel: "Explore mobile apps",
  },
];

const whyChooseQordic = [
  { icon: MessageCircle, title: "Clear communication", description: "One point of contact, real people on WhatsApp, email and calls. No ticket queues." },
  { icon: Workflow, title: "Scope shaped around you", description: "We learn how your business runs today, then tell you honestly what is worth building." },
  { icon: ShieldCheck, title: "Security considered early", description: "Access, data handling and testing are planned on day one, not patched in later." },
  { icon: Sparkles, title: "Support beyond launch", description: "After launch we stay around for fixes, updates and the next round of improvements." },
];

const technologyAreas = [
  { icon: Globe2, title: "Web experiences", description: "Websites, portals and browser-based products." },
  { icon: Code2, title: "Application services", description: "Software shaped around business workflows." },
  { icon: Smartphone, title: "Mobile products", description: "Experiences for customers and staff on the go." },
  { icon: Bot, title: "AI integrations", description: "Defined conversational and AI-assisted use cases." },
  { icon: Database, title: "Data and reporting", description: "Information structures that fit project needs." },
  { icon: Link2, title: "APIs and integrations", description: "Connections to the systems a project relies on." },
  { icon: Cloud, title: "Cloud services", description: "Cloud platform requirements considered per project." },
  { icon: Boxes, title: "Business platforms", description: "Business and real-estate workflows and capabilities." },
];

function SpotlightCard({ className = "", children, cursor, tilt = 4, ...props }) {
  function updateTilt(event) {
    if (event.pointerType !== "mouse") return;
    const bounds = event.currentTarget.getBoundingClientRect();
    const x = (event.clientX - bounds.left) / bounds.width;
    const y = (event.clientY - bounds.top) / bounds.height;
    event.currentTarget.style.setProperty("--spot-x", `${x * 100}%`);
    event.currentTarget.style.setProperty("--spot-y", `${y * 100}%`);
    event.currentTarget.style.setProperty("--tilt-x", `${(0.5 - y) * tilt}deg`);
    event.currentTarget.style.setProperty("--tilt-y", `${(x - 0.5) * tilt}deg`);
  }

  function resetTilt(event) {
    event.currentTarget.style.setProperty("--tilt-x", "0deg");
    event.currentTarget.style.setProperty("--tilt-y", "0deg");
    event.currentTarget.style.setProperty("--spot-x", "50%");
    event.currentTarget.style.setProperty("--spot-y", "50%");
  }

  return (
    <article
      {...props}
      data-cursor={cursor}
      className={`phase8-tilt ${className}`}
      onPointerMove={updateTilt}
      onPointerLeave={resetTilt}
    >
      {children}
    </article>
  );
}

export function TechnologyUniverse() {
  const reduceMotion = useReducedMotion();
  const gridRef = useRef(null);

  // Phones: cards stack on top of each other while scrolling (CSS sticky). Here we only
  // measure how far the next card has slid over each card, so the card underneath can
  // shrink and dim a little, which creates the "deck of cards" depth.
  useEffect(() => {
    const grid = gridRef.current;
    if (!grid || reduceMotion) return undefined;
    const phone = window.matchMedia("(max-width: 760px)");
    const items = Array.from(grid.children);
    let frame = 0;

    function update() {
      frame = 0;
      items.forEach((item, index) => {
        const next = items[index + 1];
        if (!phone.matches || !next) {
          item.style.setProperty("--stack", "0");
          return;
        }
        const stickyTop = parseFloat(getComputedStyle(item).top) || 0;
        const overlap = 1 - (next.getBoundingClientRect().top - stickyTop - 14) / item.offsetHeight;
        item.style.setProperty("--stack", Math.min(1, Math.max(0, overlap)).toFixed(3));
      });
    }
    function schedule() {
      if (!frame) frame = requestAnimationFrame(update);
    }

    update();
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);
    phone.addEventListener("change", schedule);
    return () => {
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
      phone.removeEventListener("change", schedule);
      if (frame) cancelAnimationFrame(frame);
    };
  }, [reduceMotion]);

  return (
    <div className="phase8-universe-grid" ref={gridRef}>
      {technologyCards.map(({ icon: Icon, ...item }, index) => (
        <div className="phase8-universe-item" key={item.title} style={{ "--i": index }}>
          <motion.div
            className="h-full"
            initial={reduceMotion ? false : { opacity: 0, y: 70, rotateX: -16, scale: 0.92 }}
            whileInView={{ opacity: 1, y: 0, rotateX: 0, scale: 1 }}
            viewport={{ once: true, amount: 0.18 }}
            transition={{ duration: reduceMotion ? 0 : 0.75, delay: reduceMotion ? 0 : (index % 3) * 0.12, ease: [0.2, 0.8, 0.2, 1] }}
            style={{ transformPerspective: 1100 }}
          >
            <SpotlightCard className="phase8-universe-card" cursor={item.cursor} tilt={10}>
              <div className={`phase8-service-visual phase8-service-${item.visual}`}>
                <img
                  src={item.image}
                  alt={item.imageAlt}
                  width={item.imageWidth}
                  height={item.imageHeight}
                  loading="lazy"
                  decoding="async"
                  sizes="(max-width: 819px) calc(100vw - 3rem), (max-width: 1279px) 30vw, 360px"
                />
              </div>
              <span className="phase8-card-icon"><Icon size={22} aria-hidden="true" /></span>
              <h3>{item.title}</h3>
              <p>{item.description}</p>
              <ul>{item.capabilities.map((capability) => <li key={capability}><Check size={14} />{capability}</li>)}</ul>
              <Link to={item.to} aria-label={`${item.label}: ${item.title}`}>
                {item.label}<ArrowUpRight size={16} aria-hidden="true" />
              </Link>
            </SpotlightCard>
          </motion.div>
        </div>
      ))}
    </div>
  );
}

// Small looping illustrations, one per stage. They are decorative (aria-hidden) and only
// animate while their stage is the active one on the road.
function RoadScene({ index }) {
  switch (index) {
    case 0:
      return (
        <div className="road-scene road-map">
          <svg viewBox="0 0 200 70" preserveAspectRatio="none"><path className="road-map-path" d="M20 52 C60 52 60 20 100 22 S150 48 182 16" pathLength="1" /></svg>
          <i style={{ "--x": "10%", "--y": "62%", "--d": "0s" }} />
          <i style={{ "--x": "50%", "--y": "26%", "--d": "0.35s" }} />
          <i style={{ "--x": "90%", "--y": "18%", "--d": "0.7s" }} />
        </div>
      );
    case 1:
      return (
        <div className="road-scene road-plan">
          {[88, 66, 78].map((width, row) => (
            <div className="road-plan-row" key={width} style={{ "--r": row }}>
              <b />
              <span style={{ "--w": `${width}%` }} />
            </div>
          ))}
        </div>
      );
    case 2:
      return (
        <div className="road-scene road-design">
          <div className="road-wire">
            <span /><span /><span /><span />
          </div>
          <div className="road-ui">
            <span /><span /><span /><span />
          </div>
        </div>
      );
    case 3:
      return (
        <div className="road-scene road-code">
          {[44, 70, 56, 34].map((width, row) => (
            <span key={`${width}-${row}`} style={{ "--w": `${width}%`, "--r": row, "--ind": row === 1 || row === 2 ? "0.9rem" : "0rem" }} />
          ))}
          <em />
        </div>
      );
    case 4:
      return (
        <div className="road-scene road-tests">
          {["Layout", "Forms", "Speed"].map((label, row) => (
            <div className="road-test-row" key={label} style={{ "--r": row }}>
              <svg viewBox="0 0 16 16"><path d="M3 8.5l3.2 3.2L13 4.8" pathLength="1" /></svg>
              <span>{label}</span>
            </div>
          ))}
        </div>
      );
    default:
      return (
        <div className="road-scene road-launch">
          <span className="road-fly"><span className="road-trail" />
          <Rocket className="road-rocket" size={26} /></span>
          <span className="road-live"><i />Live</span>
        </div>
      );
  }
}

export function VisionTimeline() {
  const reduceMotion = useReducedMotion();
  const roadRef = useRef(null);
  const [live, setLive] = useState(false);
  const [active, setActive] = useState(-1);

  // The glowing line and the dot are driven by one CSS variable (--p, 0 to 1) so scrolling
  // never re-renders the page; React only re-renders when the active step changes.
  useEffect(() => {
    const road = roadRef.current;
    if (!road || reduceMotion) return undefined;
    setLive(true);

    let frame = 0;
    const update = () => {
      frame = 0;
      const rect = road.getBoundingClientRect();
      const focus = window.innerHeight * 0.55;
      const progress = Math.min(1, Math.max(0, (focus - rect.top) / rect.height));
      road.style.setProperty("--p", progress.toFixed(4));

      const items = road.querySelectorAll(".road-item");
      let current = -1;
      items.forEach((item, index) => {
        if (item.getBoundingClientRect().top + 40 < focus) current = index;
      });
      setActive((previous) => (previous === current ? previous : current));
    };
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };

    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      if (frame) cancelAnimationFrame(frame);
    };
  }, [reduceMotion]);

  return (
    <div className="road-wrap">
      <div className="road" ref={roadRef} data-live={live ? "true" : undefined}>
        <div className="road-line" aria-hidden="true">
          <span className="road-fill" />
          <span className="road-dot" />
        </div>
        <ol className="road-list">
          {stages.map(({ icon: Icon, ...stage }, index) => (
            <li
              className={`road-item${index <= active ? " is-reached" : ""}${index === active ? " is-active" : ""}`}
              key={stage.title}
            >
              <span className="road-node" aria-hidden="true"><Icon size={20} /></span>
              <div className="road-card">
                <span className="road-number">Step 0{index + 1}</span>
                <h3>{stage.title}</h3>
                <p>{stage.description}</p>
                <div className="road-scene-box" aria-hidden="true"><RoadScene index={index} /></div>
              </div>
            </li>
          ))}
        </ol>
      </div>
      <p className="phase8-caption">A typical project flow; stages are tailored to the agreed scope.</p>
    </div>
  );
}

export function ConceptExperiences() {
  return (
    <div className="phase8-concept-grid">
      {conceptExperiences.map((item, index) => (
        <Reveal key={item.title} delay={index * 0.06}>
          <SpotlightCard className="phase8-concept-card">
            <figure className="phase8-concept-visual">
              <img
                src={item.image}
                alt={item.imageAlt}
                width="2400"
                height="1350"
                loading="lazy"
                decoding="async"
                sizes="(max-width: 520px) calc(100vw - 3rem), (max-width: 760px) calc(50vw - 2rem), (max-width: 1200px) calc(33vw - 1rem), 380px"
              />
            </figure>
            <div className="phase8-concept-copy">
              <span className="phase8-concept-label">Concept experience · {item.category}</span>
              <h3>{item.title}</h3>
              <p>{item.description}</p>
              <div className="phase8-tags">{item.tags.map((tag) => <span key={tag}>{tag}</span>)}</div>
              <Link className="phase8-concept-link" to={item.to}>{item.serviceLabel}<ArrowUpRight size={15} /></Link>
            </div>
          </SpotlightCard>
        </Reveal>
      ))}
    </div>
  );
}

const demoViews = {
  Overview: {
    title: "Workspace overview",
    description: "A sample view of tasks and information in a business workspace.",
    items: [
      { name: "Review incoming requests", meta: "Operations · Demo task", status: "In review" },
      { name: "Update customer records", meta: "Customer care · Demo task", status: "In progress" },
      { name: "Prepare weekly handoff", meta: "Team workflow · Demo task", status: "Planned" },
    ],
  },
  Projects: {
    title: "Project spaces",
    description: "Example project cards illustrating how work might be grouped.",
    items: [
      { name: "Website refresh", meta: "Digital experience · Demo project", status: "Planning" },
      { name: "Mobile service portal", meta: "Product concept · Demo project", status: "Discovery" },
      { name: "Operations workspace", meta: "Business software · Demo project", status: "Scoping" },
    ],
  },
  Activity: {
    title: "Recent activity",
    description: "Illustrative updates in a shared project workspace.",
    items: [
      { name: "Requirements note added", meta: "Project team · Demo activity", status: "Just now" },
      { name: "Review requested", meta: "Design planning · Demo activity", status: "Today" },
      { name: "Task marked for discussion", meta: "Operations · Demo activity", status: "Today" },
    ],
  },
};

export function SoftwareDemo() {
  const [activeView, setActiveView] = useState("Overview");
  const active = demoViews[activeView];
  return (
    <div className="phase8-demo-shell">
      <div className="phase8-demo-sidebar">
        <div className="phase8-demo-brand"><span><Boxes size={18} /></span><strong>Workspace</strong></div>
        <span className="phase8-demo-nav-label">DEMO NAVIGATION</span>
        {Object.keys(demoViews).map((view) => (
          <button
            type="button"
            className={activeView === view ? "is-active" : ""}
            key={view}
            onClick={() => setActiveView(view)}
            aria-pressed={activeView === view}
          >
            {view === "Overview" ? <LayoutDashboard size={16} /> : view === "Projects" ? <Layers3 size={16} /> : <Workflow size={16} />}
            {view}
          </button>
        ))}
        <span className="phase8-demo-sidebar-note">Sample data only.</span>
      </div>
      <div className="phase8-demo-main">
        <div className="phase8-demo-topbar">
          <div><span className="phase8-demo-eyebrow">INTERACTIVE PRODUCT CONCEPT</span><h3>{active.title}</h3></div>
          <span className="phase8-demo-chip"><Sparkles size={14} /> Demo data</span>
        </div>
        <p className="phase8-demo-description">{active.description}</p>
        <div className="phase8-demo-summary">
          <article><span>Open items</span><strong>08</strong><small>Illustrative count</small></article>
          <article><span>Needs review</span><strong>03</strong><small>Illustrative count</small></article>
          <article><span>Recent updates</span><strong>12</strong><small>Illustrative count</small></article>
        </div>
        <div className="phase8-demo-content">
          <div className="phase8-demo-list">
            <div className="phase8-demo-list-heading"><strong>{activeView === "Activity" ? "Activity feed" : "Work in focus"}</strong><span>Sample content</span></div>
            {active.items.map((item) => (
              <article key={item.name}>
                <span className="phase8-demo-item-icon"><Check size={15} /></span>
                <span className="phase8-demo-item-copy"><strong>{item.name}</strong><small>{item.meta}</small></span>
                <span className="phase8-demo-status">{item.status}</span>
              </article>
            ))}
          </div>
          <div className="phase8-demo-chart">
            <div className="phase8-demo-list-heading"><strong>Activity trend</strong><span>Illustrative</span></div>
            <div className="phase8-demo-chart-area" aria-label="Illustrative sample activity chart">
              {[34, 52, 42, 69, 58, 84, 72].map((height, index) => <i key={index} style={{ height: `${height}%` }} />)}
            </div>
            <div className="phase8-demo-chart-labels"><span>Mon</span><span>Tue</span><span>Wed</span><span>Thu</span><span>Fri</span><span>Sat</span><span>Sun</span></div>
          </div>
        </div>
      </div>
    </div>
  );
}

// Decorative mini-animations, one per "Why Qordic" card (pure CSS, hidden from screen readers).
function WhyVisual({ index }) {
  switch (index) {
    case 0:
      return (
        <div className="why-visual why-chat">
          <span className="why-bubble why-bubble-in">Can we add online booking?</span>
          <span className="why-bubble why-bubble-out">Yes. Sharing the plan today.</span>
          <span className="why-bubble why-bubble-in why-typing"><i /><i /><i /></span>
        </div>
      );
    case 1:
      return (
        <div className="why-visual why-scope">
          {[
            ["-70%", "-60%", "wide"],
            ["60%", "-80%", ""],
            ["-40%", "70%", ""],
            ["80%", "50%", "wide"],
            ["-90%", "10%", ""],
            ["30%", "80%", "wide"],
          ].map(([fx, fy, size], block) => (
            <b className={size ? `why-block why-block-${size}` : "why-block"} key={block} style={{ "--fx": fx, "--fy": fy, "--b": block }} />
          ))}
        </div>
      );
    case 2:
      return (
        <div className="why-visual why-shield">
          <svg viewBox="0 0 64 74" role="presentation">
            <path className="why-shield-body" d="M32 3 6 13v22c0 17 11 30 26 36 15-6 26-19 26-36V13Z" />
            <path className="why-shield-check" d="m21 37 8 8 15-17" pathLength="1" />
          </svg>
          <span className="why-scan" />
        </div>
      );
    default:
      return (
        <div className="why-visual why-pulse">
          <svg viewBox="0 0 240 60" preserveAspectRatio="none" role="presentation">
            <path className="why-pulse-base" d="M0 30h62l8-6 8 6h14l8-24 12 48 10-24h118" />
            <path className="why-pulse-run" d="M0 30h62l8-6 8 6h14l8-24 12 48 10-24h118" pathLength="1" />
          </svg>
          <span className="why-ring" />
          <span className="why-ring why-ring-late" />
        </div>
      );
  }
}

export function WhyQordic() {
  return (
    <div className="why-bento">
      {whyChooseQordic.map(({ icon: Icon, ...item }, index) => (
        <Reveal className={`why-cell why-cell-${index + 1}`} key={item.title} delay={index * 0.055}>
          <SpotlightCard className="phase8-why-card why-card">
            <div className="why-visual-box" aria-hidden="true"><WhyVisual index={index} /></div>
            <div className="why-copy">
              <span className="phase8-card-icon"><Icon size={21} aria-hidden="true" /></span>
              <h3>{item.title}</h3>
              <p>{item.description}</p>
            </div>
          </SpotlightCard>
        </Reveal>
      ))}
    </div>
  );
}

export function TechnologyEcosystem() {
  return (
    <>
      <div className="phase8-tech-grid">
        {technologyAreas.map(({ icon: Icon, ...item }, index) => (
          <Reveal key={item.title} delay={(index % 4) * 0.035}>
            <SpotlightCard className="phase8-tech-card">
              <span><Icon size={20} aria-hidden="true" /></span>
              <strong>{item.title}</strong>
              <small>{item.description}</small>
            </SpotlightCard>
          </Reveal>
        ))}
      </div>
      <p className="phase8-caption">Tools are chosen per project. These are the areas we work across, not a fixed stack.</p>
    </>
  );
}

export function PremiumProjectCTA() {
  return (
    <section className="phase8-project-cta" aria-labelledby="phase8-project-cta-title">
      <div className="phase8-cta-rings" aria-hidden="true"><i /><i /><i /></div>
      <Container className="phase8-project-cta-content">
        <Reveal>
          <span className="phase8-cta-eyebrow"><Sparkles size={15} /> NEXT STEP</span>
          <h2 id="phase8-project-cta-title">Got a project in mind? Let’s talk it through.</h2>
          <p>Tell us what you want to build or fix. We’ll come back with questions, options and a clear next step.</p>
          <div className="phase8-cta-actions">
            <Button to="/start-project">Start Your Project <ArrowRight size={17} /></Button>
            <Link to="/start-project">Talk to Our Team <ArrowDownRight size={17} /></Link>
          </div>
        </Reveal>
      </Container>
    </section>
  );
}
