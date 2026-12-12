import type { MetadataRoute } from "next";
import { BRAND_CONFIG } from "@/lib/config/brand";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: `${BRAND_CONFIG.name} — B2B Healthcare Procurement`,
    short_name: BRAND_CONFIG.shortName,
    description: BRAND_CONFIG.servicePromise,
    start_url: "/",
    display: "standalone",
    background_color: BRAND_CONFIG.backgroundColor,
    theme_color: BRAND_CONFIG.themeColor,
    orientation: "portrait-primary",
    icons: [
      {
        src: "/icon-192.png",
        sizes: "192x192",
        type: "image/png",
      },
      {
        src: "/icon-512.png",
        sizes: "512x512",
        type: "image/png",
      },
    ],
  };
}
