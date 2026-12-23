import { Choreography } from "@/components/motion/Choreography";
import { SmoothScroll } from "@/components/motion/SmoothScroll";
import { Bento } from "@/components/sections/Bento";
import { Closing } from "@/components/sections/Closing";
import { Faq, ITEMS as FAQ_ITEMS } from "@/components/sections/Faq";
import { FastLane } from "@/components/sections/FastLane";
import { Footer } from "@/components/sections/Footer";
import { Hero } from "@/components/sections/Hero";
import { LaneRail } from "@/components/sections/LaneRail";
import { Nav } from "@/components/sections/Nav";
import { Statement } from "@/components/sections/Statement";
import { WorksWith } from "@/components/sections/WorksWith";
import { JsonLd } from "@/components/seo/JsonLd";
import { ORG_ID, SITE_DESCRIPTION, SITE_TITLE, SITE_URL, WEBSITE_ID, organizationLd, pageMetadata, websiteLd } from "@/lib/site";

export const metadata = pageMetadata({ title: SITE_TITLE, description: SITE_DESCRIPTION, path: "/" });

export default function Home() {
  return (
    <>
      <SmoothScroll />
      <Nav />
      <main data-choreography className="relative overflow-x-clip">
        <LaneRail />
        <Hero />
        <WorksWith />
        <Statement />
        <FastLane />
        <Bento />
        <Faq />
        <Closing />
      </main>
      <Footer />
      <Choreography />
      <JsonLd
        graph={[
          organizationLd,
          websiteLd,
          {
            "@type": "WebPage",
            "@id": `${SITE_URL}/#webpage`,
            url: SITE_URL,
            name: SITE_TITLE,
            description: SITE_DESCRIPTION,
            isPartOf: { "@id": WEBSITE_ID },
            about: { "@id": ORG_ID },
            primaryImageOfPage: `${SITE_URL}/opengraph-image`,
            inLanguage: "en",
          },
          {
            "@type": "FAQPage",
            "@id": `${SITE_URL}/#faq`,
            mainEntity: FAQ_ITEMS.map((f) => ({
              "@type": "Question",
              name: f.q,
              acceptedAnswer: { "@type": "Answer", text: f.a.join("\n\n") },
            })),
          },
        ]}
      />
    </>
  );
}
