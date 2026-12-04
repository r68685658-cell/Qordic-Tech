import {
  Activity,
  ArrowUpRight,
  Bot,
  BriefcaseBusiness,
  Code2,
  Globe2,
  Headset,
  Home,
  Smartphone,
  Sparkles,
} from "lucide-react";
import { Link } from "react-router-dom";

const icons = {
  home: Home,
  code: Code2,
  phone: Smartphone,
  bot: Bot,
  globe: Globe2,
  business: BriefcaseBusiness,
  headset: Headset,
  sparkles: Sparkles,
  activity: Activity,
};

// Spotlight that follows the cursor inside a card (pure CSS variables, no re-render).
function trackPointer(event) {
  const card = event.currentTarget;
  const rect = card.getBoundingClientRect();
  card.style.setProperty("--mx", `${event.clientX - rect.left}px`);
  card.style.setProperty("--my", `${event.clientY - rect.top}px`);
}

function ServiceCard({ service, number, to, linkLabel, hidden }) {
  const Icon = icons[service.icon] ?? Sparkles;

  return (
    <Link
      aria-hidden={hidden || undefined}
      aria-label={hidden ? undefined : `${service.title}: ${linkLabel}`}
      className="svc-card"
      onMouseMove={trackPointer}
      tabIndex={hidden ? -1 : undefined}
      to={to}
    >
      <span className="svc-card-number" aria-hidden="true">{number}</span>
      <span className="svc-card-icon" aria-hidden="true">
        <Icon size={24} strokeWidth={1.7} />
      </span>
      <span className="svc-card-title">{service.title}</span>
      <span className="svc-card-text">{service.description}</span>
      <span className="svc-card-link">
        {linkLabel}
        <ArrowUpRight aria-hidden="true" size={16} />
      </span>
    </Link>
  );
}

export function ServiceCarousel({ services, linkFor, linkLabel }) {
  const items = services.map((service, index) => ({
    service,
    number: String(index + 1).padStart(2, "0"),
    to: linkFor(service),
    linkLabel,
  }));

  return (
    <div className="svc-carousel">
      <div className="svc-row" role="group" aria-label="Our services">
        <div className="svc-track" style={{ "--svc-duration": "75s" }}>
          {[0, 1].map((copy) => (
            <div className="svc-set" key={copy}>
              {items.map((item) => (
                <div
                  className="svc-item"
                  id={copy === 0 ? item.service.id : undefined}
                  key={`${copy}-${item.service.id}`}
                >
                  <ServiceCard hidden={copy === 1} {...item} />
                </div>
              ))}
            </div>
          ))}
        </div>
      </div>
      <p className="svc-hint" aria-hidden="true">Hover to pause · click a card to explore</p>
    </div>
  );
}
