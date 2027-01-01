import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import { CalendlyBadge } from "@/components/CalendlyBadge";
import { Consent } from "@/components/Consent";
import { EasterEgg } from "@/components/EasterEgg";
import { PointerLight } from "@/components/PointerLight";
import { SiteFooter } from "@/components/SiteFooter";
import { SiteHeader } from "@/components/SiteHeader";
import { TopOfPage } from "@/components/TopOfPage";
import { Warp } from "@/components/Warp";
import { motionScript } from "@/lib/motion";
import { themeScript } from "@/lib/theme";
import { site } from "@/content/site";
import "./globals.css";
import "../styles/index.scss";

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
    // data-scroll-behavior: Next.js holds the smooth scrolling while a page changes (docs/top-of-page.md).
    // The script in <head> sets data-theme and data-motion before React starts, hence suppressHydrationWarning (this element only).
    <html lang="en" className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`} data-scroll-behavior="smooth" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeScript + ";" + motionScript }} />
      </head>
      <body className="flex min-h-full flex-col">
        <a href="#main" className="skip-link">
          Skip to content
        </a>
        <Consent />
        <SiteHeader />
        <main id="main" className="page-shell flex-1">
          {children}
        </main>
        <SiteFooter />
        <div className="booking-bar" />
        <CalendlyBadge />
        <PointerLight />
        <EasterEgg />
        <Warp />
        <TopOfPage />
      </body>
    </html>
  );
}
