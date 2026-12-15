import { site } from "@/content/site";

export function SiteFooter() {
  return (
    <footer className="mx-auto w-full max-w-3xl border-t border-line px-6 py-8 text-sm text-muted">
      <p>
        {site.name} · <a href={`mailto:${site.email}`}>{site.email}</a>
        {site.links.map((l) => (
          <span key={l.href}>
            {" · "}
            <a href={l.href} rel="me noopener">
              {l.label}
            </a>
          </span>
        ))}
      </p>
    </footer>
  );
}
