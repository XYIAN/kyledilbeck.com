import type { Metadata } from "next";
import { CalendlyInline } from "@/components/CalendlyInline";
import { site } from "@/content/site";

// Wording follows the WordPress Booking page (kyledilbeck.com/booking/).
export const metadata: Metadata = {
  title: "Booking",
  description: `Schedule a meeting with ${site.name}. Select a meeting type to see availability and request a time up to 3 months in advance.`,
  alternates: { canonical: "/booking/" },
};

export default function Booking() {
  return (
    <section className="py-20">
      <p className="font-mono text-xs uppercase tracking-[0.2em] text-accent">Booking</p>
      <h1 className="mt-4 text-4xl font-semibold tracking-tight sm:text-5xl">Book a meeting</h1>
      <p className="mt-6 max-w-2xl text-lg">
        Select a meeting type to see my availability and request a time, up to three months in advance.
      </p>
      <CalendlyInline />
    </section>
  );
}
