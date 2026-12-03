import type { MetadataRoute } from "next";
import { site } from "@/content/site";

// Icons from assets/brand/favicon/, copied as supplied to public/icon-192.png and icon-512.png.
export default function manifest(): MetadataRoute.Manifest {
  return {
    name: site.name,
    short_name: site.shortName,
    start_url: "/",
    display: "browser",
    background_color: "#0B0A09",
    theme_color: "#0B0A09",
    icons: [
      { src: "/icon-192.png", sizes: "192x192", type: "image/png" },
      { src: "/icon-512.png", sizes: "512x512", type: "image/png" },
    ],
  };
}
