// Contact details and social links are edited in the admin console
// (src/content/business.json). Everything else here is fixed brand information.
import contact from "../content/business.json" with { type: "json" };

const digits = (value = "") => value.replace(/[^\d]/g, "");
const phoneDisplay = contact.phone.trim();

export const socialPlatforms = {
  instagram: "Instagram",
  linkedin: "LinkedIn",
  facebook: "Facebook",
  youtube: "YouTube",
  x: "X (Twitter)",
  tiktok: "TikTok",
  github: "GitHub",
  dribbble: "Dribbble",
  behance: "Behance",
  website: "Website",
};

export const businessInfo = {
  name: "Qordic Technologies",
  alternateName: "Qordic Tech",
  website: "https://qordictech.com/",
  description:
    "Qordic Technologies (Qordic Tech) is a software development company in Pakistan offering custom software, websites and portals, mobile applications, AI chatbots, real-estate software, BPO support, graphic design, SEO, video editing and ongoing software support.",
  metaDescription:
    "Qordic Technologies (Qordic Tech) is a software development company in Pakistan building custom software, websites, mobile apps and AI chatbots for clients worldwide.",
  audience:
    "Its services are intended for businesses looking for digital products or support with defined workflows.",
  // Same number as the Google Business Profile, keep both identical (NAP consistency).
  telephone: phoneDisplay.replace(/\s+/g, "-"),
  telephoneDisplay: phoneDisplay,
  whatsappDisplay: contact.whatsapp.trim() || phoneDisplay,
  whatsappUrl: `https://wa.me/${digits(contact.whatsapp || contact.phone)}`,
  email: contact.email.trim(),
  address: contact.address.trim(),
  hours: contact.hours.trim(),
  footerTagline: contact.footerTagline.trim(),
  country: "PK",
  countryName: "Pakistan",
  languages: ["English", "Urdu"],
  // Markets the company actively targets. Used for schema.org "areaServed" so search
  // engines see international relevance, not only Pakistan.
  targetMarkets: [
    "United States",
    "United Kingdom",
    "United Arab Emirates",
    "Saudi Arabia",
    "Germany",
    "Netherlands",
    "Ireland",
    "Canada",
    "Australia",
    "Pakistan",
  ],
  get areaServedSchema() {
    return [
      ...this.targetMarkets.map((name) => ({ "@type": "Country", name })),
      { "@type": "Place", name: "Europe" },
      { "@type": "Place", name: "Worldwide" },
    ];
  },
  // Social links shown in the footer / contact areas. Every entry is a real profile
  // page, so all are also published as schema.org "sameAs" (a Knowledge Panel signal).
  socialLinks: contact.socialLinks.map((link) => ({
    name: link.label || socialPlatforms[link.platform] || "Website",
    icon: link.platform,
    handle: link.handle,
    url: link.url,
    isProfile: link.platform !== "website",
  })),
  get socialProfiles() {
    return this.socialLinks.filter((link) => link.isProfile).map((link) => link.url);
  },
  knowsAbout: [
    "Custom software development",
    "Web development",
    "Mobile app development",
    "AI chatbot development",
    "Real estate software",
    "Business process outsourcing",
    "Search engine optimization",
    "Graphic design",
    "Video editing",
    "Software maintenance",
  ],
};
