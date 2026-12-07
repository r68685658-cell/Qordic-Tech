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
  telephone: "+92-346-2641229",
  telephoneDisplay: "+92 346 2641229",
  whatsappUrl: "https://wa.me/923462641229",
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
  // Social links shown in the footer / contact areas.
  // `isProfile: true` entries are also published as schema.org "sameAs" (a strong
  // brand signal for Google's Knowledge Panel). Only real profile pages belong there.
  // TODO(owner): add Facebook / YouTube / a LinkedIn company page (linkedin.com/company/...) when available.
  socialLinks: [
    {
      name: "Instagram",
      icon: "instagram",
      handle: "@qordictechnologies26",
      url: "https://www.instagram.com/qordictechnologies26/",
      isProfile: true,
    },
    {
      name: "LinkedIn",
      icon: "linkedin",
      handle: "Qordic Technologies",
      url: "https://www.linkedin.com/in/qordic-technologies-43a910446/",
      isProfile: true,
    },
  ],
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
