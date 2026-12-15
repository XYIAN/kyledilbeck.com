import { testimonials } from "@/content/site";

export function Testimonials() {
  return (
    <ul className="grid gap-5 md:grid-cols-2">
      {testimonials.map((t) => (
        <li key={t.name} className="rounded-xl border border-line bg-surface p-6">
          <figure>
            <blockquote className="text-[0.95rem]">
              <p>“{t.quote}”</p>
            </blockquote>
            <figcaption className="mt-4 text-sm">
              <span className="font-semibold">{t.name}</span>
              <span className="text-muted"> · {t.role}</span>
            </figcaption>
          </figure>
        </li>
      ))}
    </ul>
  );
}
