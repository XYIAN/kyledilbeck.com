import type { ReactNode } from "react";
import { site } from "@/content/site";
import { pageMetadata } from "@/lib/metadata";

export const metadata = pageMetadata({
  path: "/privacy/",
  title: "Privacy",
  description: "What this site learns about you, who else sees it, and how to change that.",
});

const out = (href: string, label: string) => (
  <a href={href} rel="noopener">
    {label}
  </a>
);

// Every sentence is true of the code: docs/privacy-page.md says where each one comes from.
const parts: { name: string; text: ReactNode[] }[] = [
  {
    name: "Counting visits",
    text: [
      "I use Google Analytics to see which pages people read. It runs only after you press Accept. It then sets cookies, and Google gets the pages you open, roughly where you are, and your browser and device. I keep its advertising features off.",
      "To change your mind, press “Cookie choice” at the bottom of any page. If you decline, the counting stops and Google’s cookies are deleted. If that button is not there, you are not counted: your browser sends the privacy signal Global Privacy Control, or asks to save data.",
      <>
        The cookies last up to two years. Google deletes the detailed records after 14 months at the latest, and totals stay. Google explains{" "}
        {out("https://policies.google.com/technologies/partner-sites", "how it uses this information")}.
      </>,
    ],
  },
  {
    name: "Booking a call",
    text: [
      <>
        The Book a Call button comes from Calendly. Your browser fetches it on every page, so Calendly can see your internet address (IP address) even if you never press it. If you book, Calendly gives me what you type in, such as your name and email address. Calendly has its own cookies and its own{" "}
        {out("https://calendly.com/legal/privacy-notice", "privacy notice")}.
      </>,
    ],
  },
  {
    name: "In your browser",
    text: ["Your browser remembers three things for this site: your colors, whether things move, and your cookie choice. They are not sent to me."],
  },
  {
    name: "The web host",
    text: ["HostGator delivers these pages. Like any web host, it can log visits with the internet address, the page and the time."],
  },
  {
    name: "Questions",
    text: [
      <>
        I do not sell what I learn about you. To ask what I have, or to have it deleted, email me at <a href={`mailto:${site.email}`}>{site.email}</a>.
      </>,
    ],
  },
];

export default function Privacy() {
  return (
    <section className="page-intro stack-8 rise">
      <div className="stack-6">
        <p className="eyebrow">Your data</p>
        <h1 className="page-title stroke">Privacy</h1>
        <p className="lead quiet measure-narrow">What this site learns about you, who else sees it, and how to change that.</p>
      </div>
      {parts.map((p) => (
        <div key={p.name} className="stack-2 measure-narrow">
          <h2 className="title">{p.name}</h2>
          {p.text.map((t, i) => (
            <p key={i}>{t}</p>
          ))}
        </div>
      ))}
      <p className="small quiet">Last changed on December 29, 2026.</p>
    </section>
  );
}
