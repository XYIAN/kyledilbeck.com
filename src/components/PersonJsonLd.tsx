import { site } from "@/content/site";

// schema.org Person for search engines. Only facts already shown on the page.
export function PersonJsonLd() {
  const data = {
    "@context": "https://schema.org",
    "@type": "Person",
    name: site.name,
    jobTitle: site.title,
    url: site.url,
    image: `${site.url}${site.photo.src}`,
    email: `mailto:${site.email}`,
    address: { "@type": "PostalAddress", addressLocality: "Irvine", addressRegion: "CA", addressCountry: "US" },
    sameAs: site.links.map((l) => l.href),
  };
  return (
    <script
      type="application/ld+json"
      // Static, trusted data from site.ts; "<" is escaped so the JSON cannot close the script tag.
      dangerouslySetInnerHTML={{ __html: JSON.stringify(data).replace(/</g, "\\u003c") }}
    />
  );
}
