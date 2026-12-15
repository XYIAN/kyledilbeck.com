import Link from "next/link";
import { site } from "@/content/site";

const nav = [
  { href: "/#experience", label: "Experience" },
  { href: "/#skills", label: "Skills" },
  { href: "/portfolio/", label: "Portfolio" },
  { href: "/contact/", label: "Contact" },
];

export function SiteHeader() {
  return (
    <header className="mx-auto flex w-full max-w-3xl items-center justify-between px-6 py-6">
      <Link href="/" className="font-semibold">
        {site.name}
      </Link>
      <nav aria-label="Main">
        <ul className="flex gap-5 text-sm text-muted">
          {nav.map((n) => (
            <li key={n.href}>
              <Link href={n.href} className="hover:text-foreground">
                {n.label}
              </Link>
            </li>
          ))}
        </ul>
      </nav>
    </header>
  );
}
