import type { Metadata } from "next";
import { site } from "@/content/site";

export const metadata: Metadata = { title: "Contact" };

export default function Contact() {
  return (
    <section className="py-14">
      <h1 className="text-3xl font-semibold tracking-tight">Contact</h1>
      <p className="mt-6 max-w-2xl">
        The quickest way to reach me is email: <a href={`mailto:${site.email}`}>{site.email}</a>.
      </p>
      <ul className="mt-6 space-y-2">
        {site.links.map((l) => (
          <li key={l.href}>
            <a href={l.href} rel="me noopener">
              {l.label}
            </a>
          </li>
        ))}
      </ul>
    </section>
  );
}
