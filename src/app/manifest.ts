import type { MetadataRoute } from "next";
import { ORG_DESCRIPTION, SITE_NAME } from "@/lib/site";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: SITE_NAME,
    short_name: SITE_NAME,
    description: ORG_DESCRIPTION,
    start_url: "/",
    display: "browser",
    background_color: "#f4efe8",
    theme_color: "#ffffff",
    icons: [
      { src: "/brand/nimzo-mark-192.png", sizes: "192x192", type: "image/png" },
      { src: "/brand/nimzo-mark-512.png", sizes: "512x512", type: "image/png" },
    ],
  };
}
