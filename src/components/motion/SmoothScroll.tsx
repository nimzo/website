"use client";

import { useEffect } from "react";
import Lenis from "lenis";
import { gsap, ScrollTrigger } from "@/lib/gsap";
import { getLenis, setLenis } from "@/lib/lenis";

/** Lenis drives the scroll; GSAP's ticker drives Lenis, so ScrollTrigger and the scroll share one frame. */
export function SmoothScroll() {
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const lenis = new Lenis({ lerp: 0.085, wheelMultiplier: 0.95, touchMultiplier: 1.2 });
    setLenis(lenis);
    lenis.on("scroll", ScrollTrigger.update);
    const tick = (time: number) => lenis.raf(time * 1000);
    gsap.ticker.add(tick);
    gsap.ticker.lagSmoothing(0);

    // In-page links glide instead of jumping; the nav pill stays clear of the target.
    const onClick = (e: MouseEvent) => {
      const a = (e.target as HTMLElement).closest<HTMLAnchorElement>('a[href^="#"]');
      if (!a) return;
      const id = a.getAttribute("href")!;
      const target = id === "#top" ? 0 : document.querySelector<HTMLElement>(id);
      if (target === null) return;
      e.preventDefault();
      lenis.start(); // a scene may have paused the scroll; a link always wins
      lenis.scrollTo(target, { offset: -24, duration: 1.4, easing: (t) => 1 - Math.pow(1 - t, 4) });
      history.replaceState(null, "", id);
    };
    document.addEventListener("click", onClick);

    return () => {
      document.removeEventListener("click", onClick);
      gsap.ticker.remove(tick);
      setLenis(null);
      lenis.destroy();
    };
  }, []);

  // Arriving from another page on /#section (the blog's nav and footer link here): the browser jumps to the section
  // before the page has its final height (the deck's pinned scroll is added once the fonts are in), which leaves it
  // screens away from the section. Land on it again whenever the page height changes, until the reader scrolls.
  useEffect(() => {
    const target = location.hash.length > 1 ? document.getElementById(location.hash.slice(1)) : null;
    const nav = performance.getEntriesByType("navigation")[0] as PerformanceNavigationTiming | undefined;
    if (!target || nav?.type === "reload" || nav?.type === "back_forward") return; // those restore the reader's place
    const land = () => {
      const lenis = getLenis();
      if (lenis) {
        lenis.resize(); // Lenis re-measures the page 250ms after it changes; a stale height would stop the jump short
        lenis.scrollTo(target, { offset: -24, immediate: true });
      } else window.scrollTo({ top: target.getBoundingClientRect().top + window.scrollY - 24, behavior: "instant" });
    };
    const ro = new ResizeObserver(land); // also lands once right away
    ro.observe(document.body);
    const input = ["wheel", "touchstart", "keydown", "pointerdown"];
    const stop = () => {
      ro.disconnect();
      input.forEach((t) => window.removeEventListener(t, stop, true));
    };
    input.forEach((t) => window.addEventListener(t, stop, { capture: true, passive: true }));
    return stop;
  }, []);

  return null;
}
