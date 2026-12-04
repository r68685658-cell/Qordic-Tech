import { Instagram, Linkedin, MessageCircle } from "lucide-react";
import { businessInfo } from "../../data/business.js";

const icons = { instagram: Instagram, linkedin: Linkedin, whatsapp: MessageCircle };

export function SocialLinks({ className = "", includeWhatsApp = true, size = "default" }) {
  const links = [
    ...businessInfo.socialLinks,
    ...(includeWhatsApp
      ? [{ name: "WhatsApp", icon: "whatsapp", url: businessInfo.whatsappUrl }]
      : []),
  ];

  return (
    <ul className={`social-links social-links-${size} ${className}`} aria-label="Qordic Technologies on social media">
      {links.map((link) => {
        const Icon = icons[link.icon];
        return (
          <li key={link.name}>
            <a
              aria-label={`Qordic Technologies on ${link.name}`}
              className={`social-link social-link-${link.icon}`}
              href={link.url}
              rel="noopener noreferrer me"
              target="_blank"
              title={link.name}
            >
              <Icon aria-hidden="true" size={size === "small" ? 16 : 18} strokeWidth={1.9} />
            </a>
          </li>
        );
      })}
    </ul>
  );
}
