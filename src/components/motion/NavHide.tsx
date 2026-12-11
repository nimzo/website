"use client";

import { DUR, EASE, gsap, useGSAP } from "@/lib/gsap";

/**
 * The floating nav gets out of the way while the page scrolls down and comes back on the way up, or when the
 * keyboard moves into it. The home page (Choreography) and blog articles (`NavHide` below) both call this, from a
 * `gsap.matchMedia()` branch for visitors who allow motion. The function it returns puts the nav back and stops.
 */
export function hideNavOnScroll(nav: HTMLElement | null) {
  if (!nav) return () => {};
  let hidden = false;
  const move = (hide: boolean) => {
    if (hide === hidden) return;
    hidden = hide;
    // -230%: far enough that the pill's shadow (it reaches 48px below the pill) leaves the screen with it
    gsap.to(nav, hide
      ? { yPercent: -230, duration: DUR.leave, ease: EASE.leave, overwrite: true }
      : { yPercent: 0, duration: DUR.short, ease: EASE.enter, overwrite: true });
  };
  // Where the page is, kept inside its range, so the bounce past either end on a touch screen is not a change of
  // direction. The range is read each time: a page that grows after it loads (an FAQ answer opening) would
  // otherwise have a stretch at its end where scrolling up does not bring the nav back.
  const place = () => Math.max(0, Math.min(window.scrollY, document.documentElement.scrollHeight - window.innerHeight));
  let last = place();
  const scrolled = () => {
    const y = place();
    if (Math.abs(y - last) < 2) return; // too small to be a direction
    move(y > last && y > 320);
    last = y;
  };
  const show = () => move(false); // Tab or Shift+Tab into a nav that is out of sight brings it back
  window.addEventListener("scroll", scrolled, { passive: true });
  nav.addEventListener("focusin", show);
  return () => {
    window.removeEventListener("scroll", scrolled);
    nav.removeEventListener("focusin", show);
    gsap.killTweensOf(nav);
    gsap.set(nav, { clearProps: "transform" });
  };
}

/**
 * Blog articles: the floating nav slides away while the reader scrolls down and returns on the way up, as on the
 * home page (where Choreography sets it up). With reduced motion the nav stays where it is.
 */
export function NavHide() {
  useGSAP(() => {
    gsap.matchMedia().add("(prefers-reduced-motion: no-preference)", () => hideNavOnScroll(document.querySelector<HTMLElement>("[data-nav]")));
  });
  return null;
}
