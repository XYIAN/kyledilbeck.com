import Link from "next/link";

export default function NotFound() {
  return (
    <section className="page-intro stack-6">
      <h1 className="page-title">Page not found</h1>
      <p>
        <Link className="btn" href="/">Back to the home page</Link>
      </p>
    </section>
  );
}
