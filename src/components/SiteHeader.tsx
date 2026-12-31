import Link from "next/link";
import { SiteMenu } from "@/components/SiteMenu";
import { ThemeToggle } from "@/components/ThemeToggle";
import { nav } from "@/content/nav";
import { site } from "@/content/site";

export function SiteHeader() {
  return (
    <header className="site-header">
      <div className="page-shell flex flex-wrap items-center justify-between">
        <Link href="/" className="site-name">
          {site.name}
        </Link>
        <nav aria-label="Main">
          <ul className="site-nav link-row">
            {nav.map((n) => (
              <li key={n.href}>
                <Link href={n.href}>{n.label}</Link>
              </li>
            ))}
          </ul>
        </nav>
        <ThemeToggle />
        <SiteMenu />
      </div>
    </header>
  );
}
