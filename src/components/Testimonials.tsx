import { testimonials } from "@/content/site";

export function Testimonials() {
  return (
    <ul className="card-grid md:grid-cols-2">
      {testimonials.map((t) => (
        <li key={t.name} className="card card-lift reveal">
          <figure className="stack-4">
            <blockquote>
              <p>“{t.quote}”</p>
            </blockquote>
            <figcaption className="small">
              <span className="strong">{t.name}</span>
              <span className="quiet"> · {t.role}</span>
            </figcaption>
          </figure>
        </li>
      ))}
    </ul>
  );
}
