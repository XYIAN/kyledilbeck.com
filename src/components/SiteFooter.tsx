import Link from "next/link";
import { ColorToggle } from "@/components/ColorToggle";
import { CommandPalette } from "@/components/CommandPalette";
import { CookieButton } from "@/components/CookieButton";
import { MotionToggle } from "@/components/MotionToggle";
import { SupportButton } from "@/components/SupportButton";
import { roles, site } from "@/content/site";

// Only what the terminal says goes to the browser.
const facts = {
  summary: site.summary,
  email: site.email,
  jobs: roles.map((r) => `${r.start} to ${r.end}: ${r.title}, ${r.company}`),
  links: site.links,
};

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
          <li>
            <Link href="/built/">How this site is built</Link>
          </li>
          <li>
            <Link href="/privacy/">Privacy</Link>
          </li>
        </ul>
        <div className="row">
          <CommandPalette resumeUrl={site.resumeUrl} facts={facts} />
          <ColorToggle />
          <MotionToggle />
          <CookieButton />
        </div>
        <SupportButton />
      </div>
    </footer>
  );
}
