import type { Metadata } from "next";
import Link from "next/link";
import { site } from "@/content/site";

// Kept at the WordPress URL because Calendly may send visitors here after they book. Not indexed.
export const metadata: Metadata = {
  title: "Meeting confirmation",
  description: `Thank you for scheduling a meeting with ${site.name}.`,
  robots: { index: false, follow: true },
  alternates: { canonical: "/meeting-confirmation/" },
};

export default function MeetingConfirmation() {
  return (
    <section className="py-20">
      <p className="font-mono text-xs uppercase tracking-[0.2em] text-accent">Booked</p>
      <h1 className="mt-4 text-4xl font-semibold tracking-tight sm:text-5xl">Meeting confirmation</h1>
      <p className="mt-6 max-w-2xl text-lg">
        Thank you for scheduling a meeting with me. I am looking forward to speaking with you. If you have notes or
        need a change, email me at <a href={`mailto:${site.email}`}>{site.email}</a>.
      </p>
      <p className="mt-8 flex flex-wrap gap-3">
        <Link className="btn btn-primary" href="/portfolio/">
          See some of my work
        </Link>
        <Link className="btn" href="/">
          Home
        </Link>
      </p>
    </section>
  );
}
