import { SpeedInsights } from "@vercel/speed-insights/next";
import type { Metadata, Viewport } from "next";
import { Geist, Geist_Mono, Instrument_Serif } from "next/font/google";
import { WaitlistDialog } from "@/components/waitlist/WaitlistDialog";
import { RSS_ALTERNATE, SITE_DESCRIPTION, SITE_NAME, SITE_TITLE, SITE_URL } from "@/lib/site";
import { STRIP_UTM_SCRIPT } from "@/lib/strip-utm";
import { waitlistOpen } from "@/lib/waitlist-store";
import "./globals.css";

const geist = Geist({ variable: "--font-geist", subsets: ["latin"] });
const geistMono = Geist_Mono({ variable: "--font-geist-mono", subsets: ["latin"] });
const instrument = Instrument_Serif({ variable: "--font-instrument", subsets: ["latin"], weight: "400", style: "italic" });

// Defaults for every page. Each page sets its own title, description, canonical URL and social card through
// pageMetadata() in src/lib/site.ts; see docs/agents/seo.md.
export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: { default: SITE_TITLE, template: `%s · ${SITE_NAME}` },
  description: SITE_DESCRIPTION,
  applicationName: SITE_NAME,
  authors: [{ name: SITE_NAME, url: SITE_URL }],
  creator: SITE_NAME,
  publisher: SITE_NAME,
  openGraph: { type: "website", siteName: SITE_NAME, locale: "en_US" },
  twitter: { card: "summary_large_image" },
  alternates: { types: RSS_ALTERNATE },
  formatDetection: { telephone: false, email: false, address: false },
  verification: { google: "LC5LCwF0x-4P01W39yzRblyrOLTw214ON_tq6vCCMAE" },
};

export const viewport: Viewport = { themeColor: "#ffffff" };

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" data-theme="paper" className={`${geist.variable} ${geistMono.variable} ${instrument.variable}`} suppressHydrationWarning>
      <head>
        {/* mark JS early so animated elements start hidden instead of flashing. The class is added before React loads,
            so <html> never matches what React expects: suppressHydrationWarning keeps that out of the dev console. */}
        <script dangerouslySetInnerHTML={{ __html: "document.documentElement.classList.add('js')" }} />
        {/* Plausible, then Vercel Web Analytics (turn it on in the Vercel project's Analytics tab) */}
        <script async src="https://plausible.io/js/pa-LwzhulafeRA7fkzq0HJ6e.js" />
        <script
          dangerouslySetInnerHTML={{
            __html:
              "window.plausible=window.plausible||function(){(plausible.q=plausible.q||[]).push(arguments)},plausible.init=plausible.init||function(i){plausible.o=i||{}};plausible.init();window.va=window.va||function(){(window.vaq=window.vaq||[]).push(arguments)}",
          }}
        />
        {/* the insights script exists only on Vercel deployments; elsewhere it would 404 */}
        {process.env.VERCEL && <script defer src="/_vercel/insights/script.js" />}
        {/* once both have read the address, take the utm_* tags out of it */}
        <script dangerouslySetInnerHTML={{ __html: STRIP_UTM_SCRIPT }} />
      </head>
      <body>
        {children}
        {/* the waitlist form, opened by every "Join the waitlist" button on every page */}
        {waitlistOpen() && <WaitlistDialog />}
        {/* how fast the pages load for real visitors (Vercel Speed Insights); like the insights script, only on Vercel */}
        {process.env.VERCEL && <SpeedInsights />}
      </body>
    </html>
  );
}
