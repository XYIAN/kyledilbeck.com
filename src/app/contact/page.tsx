import type { Metadata } from "next";
import { BookCall } from "@/components/BookCall";
import { site } from "@/content/site";

export const metadata: Metadata = {
  title: "Contact",
  description: `Get in touch with ${site.name}.`,
  alternates: { canonical: "/contact/" },
};

export default function Contact() {
  return (
    <section className="py-20">
      <p className="font-mono text-xs uppercase tracking-[0.2em] text-accent">Get in touch</p>
      <h1 className="mt-4 text-4xl font-semibold tracking-tight sm:text-5xl">Contact</h1>
      <p className="mt-6 max-w-2xl text-lg">
        Whether you have a new project, a job opportunity or an idea you are ready to build, I would like to hear
        about it. Interviews, tech talks and questions are all welcome.
      </p>
      <div className="mt-8 max-w-2xl rounded-xl border border-line bg-surface p-5">
        <h2 className="font-semibold">Book a call</h2>
        <p className="mt-1 text-sm text-muted">
          Pick a time that suits you on my calendar at{" "}
          <a href={site.booking.url} rel="noopener">
            {site.booking.url.replace("https://", "")}
          </a>
          . No back-and-forth emails.
        </p>
        <p className="mt-4">
          <BookCall />
        </p>
      </div>
      <dl className="mt-8 grid max-w-2xl gap-6 sm:grid-cols-2">
        <div className="rounded-xl border border-line bg-surface p-5">
          <dt className="text-sm text-muted">Email</dt>
          <dd className="mt-1 font-semibold">
            <a href={`mailto:${site.email}`}>{site.email}</a>
          </dd>
        </div>
        <div className="rounded-xl border border-line bg-surface p-5">
          <dt className="text-sm text-muted">Location</dt>
          <dd className="mt-1 font-semibold">{site.location}</dd>
        </div>
        {site.links.map((l) => (
          <div key={l.href} className="rounded-xl border border-line bg-surface p-5">
            <dt className="text-sm text-muted">{l.label}</dt>
            <dd className="mt-1 font-semibold">
              <a href={l.href} rel="me noopener">
                {l.href.replace("https://", "").replace("www.", "")}
              </a>
            </dd>
          </div>
        ))}
      </dl>
      <p className="mt-8 max-w-2xl text-muted">{site.availability}</p>
    </section>
  );
}
