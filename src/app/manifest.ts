import type { MetadataRoute } from "next";
import { site } from "@/content/site";
import { color } from "@/lib/palette";

export const dynamic = "force-static";

// Android's home screen takes its icon from here. Design: docs/icon-and-link-pictures.md.
export default function manifest(): MetadataRoute.Manifest {
  const ground = color("dark", "page-background");
  return {
    name: site.name,
    start_url: "/",
    display: "browser",
    background_color: ground,
    theme_color: ground,
    icons: [
      { src: "/icons/icon-192.png", sizes: "192x192", type: "image/png", purpose: "any" },
      { src: "/icons/icon-512.png", sizes: "512x512", type: "image/png", purpose: "any" },
      { src: "/icons/maskable-512.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
    ],
  };
}
