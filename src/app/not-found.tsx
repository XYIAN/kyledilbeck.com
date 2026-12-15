import Link from "next/link";

export default function NotFound() {
  return (
    <section className="py-14">
      <h1 className="text-3xl font-semibold tracking-tight">Page not found</h1>
      <p className="mt-6">
        <Link href="/">Back to the home page</Link>
      </p>
    </section>
  );
}
