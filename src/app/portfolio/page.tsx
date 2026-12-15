import type { Metadata } from "next";
import { projects } from "@/content/site";

export const metadata: Metadata = { title: "Portfolio" };

export default function Portfolio() {
  return (
    <section className="py-14">
      <h1 className="text-3xl font-semibold tracking-tight">Portfolio</h1>
      <ul className="mt-8 space-y-6">
        {projects.map((p) => (
          <li key={p.href}>
            <a href={p.href} className="font-semibold" rel="noopener">
              {p.name}
            </a>
            <p className="text-muted">{p.blurb}</p>
          </li>
        ))}
      </ul>
    </section>
  );
}
