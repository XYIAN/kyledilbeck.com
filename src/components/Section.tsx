import type { ReactNode } from "react";

export function Section({
  id,
  eyebrow,
  title,
  children,
}: {
  id: string;
  eyebrow: string;
  title: string;
  children: ReactNode;
}) {
  return (
    <section id={id} tabIndex={-1} aria-labelledby={`${id}-title`} className="section stack-8">
      <div className="stack-2 reveal">
        <p className="eyebrow">{eyebrow}</p>
        <h2 id={`${id}-title`} className="heading">
          {title}
        </h2>
      </div>
      {children}
    </section>
  );
}
