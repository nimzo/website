import { Choreography } from "@/components/motion/Choreography";
import { SmoothScroll } from "@/components/motion/SmoothScroll";
import { Bento } from "@/components/sections/Bento";
import { Closing } from "@/components/sections/Closing";
import { Faq } from "@/components/sections/Faq";
import { FastLane } from "@/components/sections/FastLane";
import { Footer } from "@/components/sections/Footer";
import { Hero } from "@/components/sections/Hero";
import { LaneRail } from "@/components/sections/LaneRail";
import { Nav } from "@/components/sections/Nav";
import { Statement } from "@/components/sections/Statement";
import { WorksWith } from "@/components/sections/WorksWith";

export default function Home() {
  return (
    <>
      <SmoothScroll />
      <Nav />
      <main className="relative overflow-x-clip">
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
    </>
  );
}
