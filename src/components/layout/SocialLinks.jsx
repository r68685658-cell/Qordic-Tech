import { Dribbble, Facebook, Github, Globe, Instagram, Linkedin, MessageCircle, Music2, Palette, Twitter, Youtube } from "lucide-react";
import { businessInfo } from "../../data/business.js";

const icons = {
  instagram: Instagram,
  linkedin: Linkedin,
  facebook: Facebook,
  youtube: Youtube,
  x: Twitter,
  tiktok: Music2,
  github: Github,
  dribbble: Dribbble,
  behance: Palette,
  website: Globe,
  whatsapp: MessageCircle,
};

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
        const Icon = icons[link.icon] || Globe;
        return (
          <li key={`${link.icon}-${link.url}`}>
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
