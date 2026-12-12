export const BRAND_CONFIG = {
  name: process.env.NEXT_PUBLIC_BRAND_NAME || "MedCore Direct",
  shortName: "MedCore",
  tagline: "Healthcare procurement, simplified.",
  servicePromise: "One platform for your everyday healthcare procurement requirements.",
  heroHeadline: "Everything Your Healthcare Facility Needs. In One Place.",
  heroSubheadline:
    "Discover, compare and order medical, surgical and laboratory supplies with transparent pricing and dependable delivery.",
  supportPhone: process.env.NEXT_PUBLIC_SUPPORT_PHONE || "Not configured",
  supportWhatsApp: process.env.NEXT_PUBLIC_SUPPORT_WHATSAPP || "",
  supportEmail: process.env.NEXT_PUBLIC_SUPPORT_EMAIL || "support@medcoredirect.example",
  themeColor: "#2563EB",
  backgroundColor: "#FFFFFF",
} as const;
