import type { MetadataRoute } from "next";
import { abs } from "@/lib/site";

// Every crawler, search and AI answer engines alike, may read the whole site.
export default function robots(): MetadataRoute.Robots {
  return {
    rules: { userAgent: "*", allow: "/" },
    sitemap: abs("/sitemap.xml"),
  };
}
