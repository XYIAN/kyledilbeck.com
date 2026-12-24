import { ColorToggle } from "@/components/ColorToggle";
import { site } from "@/content/site";

export function SiteFooter() {
  return (
    <footer className="site-footer">
      <div className="page-shell flex flex-wrap justify-between">
        <p>
          {site.name} · {site.location}
        </p>
        <ul className="link-row">
          <li>
            <a href={`mailto:${site.email}`}>{site.email}</a>
          </li>
          {site.links.map((l) => (
            <li key={l.href}>
              <a href={l.href} rel="me noopener">
                {l.label}
              </a>
            </li>
          ))}
        </ul>
        <ColorToggle />
      </div>
    </footer>
  );
}
