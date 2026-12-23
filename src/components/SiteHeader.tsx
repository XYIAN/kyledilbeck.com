import Link from "next/link";
import { ThemeToggle } from "@/components/ThemeToggle";
import { site } from "@/content/site";

const nav = [
  { href: "/#experience", label: "Experience" },
  { href: "/#skills", label: "Skills" },
  { href: "/portfolio/", label: "Portfolio" },
  { href: "/contact/", label: "Contact" },
];

export function SiteHeader() {
  return (
    <header className="site-header">
      <div className="page-shell flex flex-wrap items-center justify-between">
        <Link href="/" className="site-name">
          {site.name}
        </Link>
        <div className="row items-center">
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
        </div>
      </div>
    </header>
  );
}
