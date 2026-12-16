import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import { CalendlyBadge } from "@/components/CalendlyBadge";
import { SiteFooter } from "@/components/SiteFooter";
import { SiteHeader } from "@/components/SiteHeader";
import { site } from "@/content/site";
import "./globals.css";

const geistSans = Geist({ variable: "--font-geist-sans", subsets: ["latin"] });
const geistMono = Geist_Mono({ variable: "--font-geist-mono", subsets: ["latin"] });

export const metadata: Metadata = {
  metadataBase: new URL(site.url),
  title: { default: `${site.name} | ${site.title}`, template: `%s | ${site.name}` },
  description: site.summary,
  // No canonical or og:url here: those are per page (src/lib/metadata.ts); the 404 page has none.
  openGraph: {
    title: `${site.name} | ${site.title}`,
    description: site.summary,
    siteName: site.name,
    locale: "en_US",
    type: "website",
  },
  twitter: { card: "summary_large_image", title: `${site.name} | ${site.title}`, description: site.summary },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}>
      <body className="flex min-h-full flex-col">
        <a href="#main" className="sr-only focus:not-sr-only focus:p-2">
          Skip to content
        </a>
        <SiteHeader />
        <main id="main" className="mx-auto w-full max-w-5xl flex-1 px-6">
          {children}
        </main>
        <SiteFooter />
        <CalendlyBadge />
      </body>
    </html>
  );
}
