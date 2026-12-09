import type { Metadata, Viewport } from "next";
import { Geist, Geist_Mono, Instrument_Serif } from "next/font/google";
import "./globals.css";

const geist = Geist({ variable: "--font-geist", subsets: ["latin"] });
const geistMono = Geist_Mono({ variable: "--font-geist-mono", subsets: ["latin"] });
const instrument = Instrument_Serif({ variable: "--font-instrument", subsets: ["latin"], weight: "400", style: "italic" });

export const metadata: Metadata = {
  metadataBase: new URL("https://www.nimzo.com"),
  alternates: { canonical: "/" },
  verification: { google: "LC5LCwF0x-4P01W39yzRblyrOLTw214ON_tq6vCCMAE" },
  title: "Nimzo · The fast lane to the cloud",
  description:
    "Developers and AI agents open the pull request. Nimzo checks it against your rules, fixes what breaks them, and clears it to merge. Your platform team stops reviewing every change.",
};

export const viewport: Viewport = { themeColor: "#ffffff" };

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" data-theme="paper" className={`${geist.variable} ${geistMono.variable} ${instrument.variable}`}>
      <head>
        {/* mark JS early so animated elements start hidden instead of flashing */}
        <script dangerouslySetInnerHTML={{ __html: "document.documentElement.classList.add('js')" }} />
        {/* Plausible, then Vercel Web Analytics (turn it on in the Vercel project's Analytics tab) */}
        <script async src="https://plausible.io/js/pa-LwzhulafeRA7fkzq0HJ6e.js" />
        <script
          dangerouslySetInnerHTML={{
            __html:
              "window.plausible=window.plausible||function(){(plausible.q=plausible.q||[]).push(arguments)},plausible.init=plausible.init||function(i){plausible.o=i||{}};plausible.init();window.va=window.va||function(){(window.vaq=window.vaq||[]).push(arguments)}",
          }}
        />
        <script defer src="/_vercel/insights/script.js" />
      </head>
      <body>{children}</body>
    </html>
  );
}
