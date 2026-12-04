import { ArrowUpRight, Instagram, Linkedin, MessageCircle, Phone } from "lucide-react";
import { businessInfo } from "../../../data/business.js";
import { Container } from "../../ui/Container.jsx";
import { Section } from "../../ui/Section.jsx";
import { Reveal } from "./Reveal.jsx";

const socialIcons = { instagram: Instagram, linkedin: Linkedin };

export function ConnectSection({
  eyebrow = "Talk to a person",
  title = "Prefer to talk directly?",
  description = "Skip the form. Message the team on WhatsApp, give us a call, or follow along on social media to see what we’re working on.",
  className = "",
  id = "connect",
}) {
  const channels = [
    {
      key: "whatsapp",
      Icon: MessageCircle,
      name: "WhatsApp",
      value: businessInfo.telephoneDisplay,
      action: "Send a message",
      href: `${businessInfo.whatsappUrl}?text=${encodeURIComponent("Hi Qordic Technologies, I’d like to discuss a project.")}`,
      external: true,
    },
    {
      key: "phone",
      Icon: Phone,
      name: "Phone",
      value: businessInfo.telephoneDisplay,
      action: "Call us",
      href: `tel:${businessInfo.telephone.replace(/-/g, "")}`,
    },
    ...businessInfo.socialLinks.map((link) => ({
      key: link.icon,
      Icon: socialIcons[link.icon],
      name: link.name,
      value: link.handle,
      action: link.icon === "instagram" ? "Follow on Instagram" : "View on LinkedIn",
      href: link.url,
      external: true,
    })),
  ];

  return (
    <Section as="section" className={className} id={id} aria-labelledby={`${id}-title`}>
      <Container>
        <div className="mb-9 max-w-3xl">
          <p className="mb-3 text-xs font-extrabold uppercase tracking-[0.14em] text-violet-strong">
            {eyebrow}
          </p>
          <h2
            className="text-3xl font-extrabold leading-tight tracking-tight text-ink sm:text-4xl"
            id={`${id}-title`}
          >
            {title}
          </h2>
          <p className="mt-4 max-w-prose text-muted">{description}</p>
        </div>
        <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {channels.map(({ key, Icon, name, value, action, href, external }, index) => (
            <li key={key}>
              <Reveal className="h-full" delay={index * 0.04}>
                <a
                  className={`connect-card connect-card-${key}`}
                  href={href}
                  {...(external ? { target: "_blank", rel: "noopener noreferrer me" } : {})}
                >
                  <span className="connect-card-icon" aria-hidden="true">
                    <Icon size={22} strokeWidth={1.9} />
                  </span>
                  <span className="connect-card-name">{name}</span>
                  <span className="connect-card-value">{value}</span>
                  <span className="connect-card-action">
                    {action} <ArrowUpRight aria-hidden="true" size={15} />
                  </span>
                </a>
              </Reveal>
            </li>
          ))}
        </ul>
      </Container>
    </Section>
  );
}
