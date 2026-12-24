import Link from "next/link";
import { site } from "@/content/site";
import { pageMetadata } from "@/lib/metadata";

// Kept at the WordPress URL because Calendly may send visitors here after they book. Not indexed.
export const metadata = pageMetadata({
  path: "/meeting-confirmation/",
  title: "Meeting confirmation",
  description: `Thank you for scheduling a meeting with ${site.name}.`,
  index: false,
});

export default function MeetingConfirmation() {
  return (
    <section className="page-intro stack-6 rise">
      <p className="eyebrow">Booked</p>
      <h1 className="page-title stroke">Meeting confirmation</h1>
      <p className="lead measure-narrow">
        Thank you for scheduling a meeting with me. I am looking forward to speaking with you. If you have notes or
        need a change, email me at <a href={`mailto:${site.email}`}>{site.email}</a>.
      </p>
      <p className="row">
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
