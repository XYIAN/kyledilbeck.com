import type { Metadata } from "next";
import { site } from "@/content/site";

const homeTitle = `${site.name} | ${site.title}`;

export const shareSize = { width: 1200, height: 630 };

// src/app/opengraph-image.png, for every page without a `picture` of its own. A page's own openGraph block hides the file-based image on
// subpages, so it is named here for every page.
const siteCard = { url: "/opengraph-image.png", type: "image/png", alt: `${site.name}, ${site.title}` };

/**
 * Metadata for one page: its own title, description, canonical link and link-preview data
 * (og:url, og:title, Twitter card). A page block replaces the layout's openGraph and twitter
 * blocks whole, so each page sets all of them; the 404 page uses none of this and gets no
 * canonical or og:url. Pages that are not indexed get no canonical link.
 */
export function pageMetadata({
  path,
  title,
  description,
  index = true,
  picture = siteCard,
}: {
  path: string;
  title?: string;
  description: string;
  index?: boolean;
  /** The page's own share picture, 1200 x 630. */
  picture?: { url: string; type: string; alt: string };
}): Metadata {
  const card = { ...picture, ...shareSize };
  const fullTitle = title ? `${title} | ${site.name}` : homeTitle;
  return {
    ...(title ? { title } : {}),
    description,
    ...(index ? { alternates: { canonical: path } } : { robots: { index: false, follow: true } }),
    openGraph: { title: fullTitle, description, url: path, siteName: site.name, locale: "en_US", type: "website", images: [card] },
    twitter: { card: "summary_large_image", title: fullTitle, description, images: [card] },
  };
}
