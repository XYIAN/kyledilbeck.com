import type { MetadataRoute } from "next";
import { site } from "@/content/site";

export const dynamic = "force-static";

// The indexable pages; /meeting-confirmation/ is noindex and left out, as /sample-page/ is gone.
const pages = [
  { path: "/", priority: 1 },
  { path: "/portfolio/", priority: 0.7 },
  { path: "/contact/", priority: 0.7 },
  { path: "/booking/", priority: 0.7 },
  { path: "/built/", priority: 0.5 },
  { path: "/privacy/", priority: 0.3 },
];

export default function sitemap(): MetadataRoute.Sitemap {
  return pages.map((p) => ({ url: `${site.url}${p.path}`, changeFrequency: "monthly", priority: p.priority }));
}
