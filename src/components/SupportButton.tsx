import { site } from "@/content/site";

/** One button in parts, a plain link for each service that has an address. Shows nothing until one has. */
export function SupportButton() {
  const ways = site.support.filter((w) => w.href);
  if (ways.length === 0) return null;
  return (
    <div className="support">
      <p id="support-label">Support my work</p>
      <ul className="split-btn" aria-labelledby="support-label">
        {ways.map((w) => (
          <li key={w.label}>
            <a href={w.href} rel="noopener">
              {w.label}
            </a>
          </li>
        ))}
      </ul>
    </div>
  );
}
