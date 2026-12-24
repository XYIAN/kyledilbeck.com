import { CalendlyInline } from "@/components/CalendlyInline";
import { site } from "@/content/site";
import { pageMetadata } from "@/lib/metadata";

// Wording follows the WordPress Booking page (kyledilbeck.com/booking/).
export const metadata = pageMetadata({
  path: "/booking/",
  title: "Booking",
  description: `Schedule a meeting with ${site.name}. Select a meeting type to see availability and request a time up to 3 months in advance.`,
});

export default function Booking() {
  return (
    <section className="page-intro stack-6 rise">
      <p className="eyebrow">Booking</p>
      <h1 className="page-title stroke">Book a meeting</h1>
      <p className="lead measure-narrow">
        Select a meeting type to see my availability and request a time, up to three months in advance.
      </p>
      <CalendlyInline />
    </section>
  );
}
