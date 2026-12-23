"use client";

import { DUR, EASE, STAGGER, ScrollTrigger, SplitText, gsap, useGSAP } from "@/lib/gsap";

/*
 * The scroll motion every page shares. Choreography (the home page) calls these functions and adds its own scenes;
 * the other pages get them from `PageMotion`, at the end of this file. Call them from a `gsap.matchMedia()` branch
 * for visitors who allow motion.
 */

/**
 * `[data-reveal]`: fades up as it enters, neighbours one after the other, and leaves quickly when you scroll back above
 * it. The function it returns shows everything and stops: call it from the clean-up of the branch that called this.
 */
export function revealOnScroll(els: HTMLElement[]) {
  if (!els.length) return () => {};
  // Opacity only, never visibility: what has not scrolled in yet can still be reached with Tab and found with the
  // browser's search. (`inherit` lifts the home page's rule that hides it until this runs, see globals.css.)
  gsap.set(els, { opacity: 0, y: 36, visibility: "inherit" });
  ScrollTrigger.batch(els, {
    start: "top 88%",
    onEnter: (batch) => {
      // A visitor who lands far down (a reload, a link to a section) enters everything above at once. Only what is on
      // the screen takes its turn, or it would wait behind all the rest.
      const turns = batch.filter((el) => el.getBoundingClientRect().bottom > 0);
      gsap.to(batch, { opacity: 1, y: 0, duration: DUR.base, ease: EASE.enter, stagger: (_, el) => Math.max(0, turns.indexOf(el)) * STAGGER.base, overwrite: true });
    },
    onLeaveBack: (batch) => gsap.to(batch, { opacity: 0, y: 24, duration: DUR.leave, ease: EASE.leave, stagger: STAGGER.tight, overwrite: true }),
  });
  // GSAP's own revert is not enough. It undoes a matchMedia branch inside useGSAP twice, and the second time leaves a
  // staggered tween at its start: hidden, also for the visitor who comes back to this page.
  return () => {
    gsap.killTweensOf(els);
    gsap.set(els, { clearProps: "opacity,transform,visibility" });
  };
}

/** `[data-split]`: a heading's lines rise out of a mask. Wait for the fonts first, or the lines are measured on the fallback face. */
export function riseOnScroll(headings: HTMLElement[]) {
  headings.forEach((el) => {
    const split = SplitText.create(el, { type: "lines", mask: "lines", linesClass: "split-line" });
    const t = gsap.timeline({ paused: true }).from(split.lines, { yPercent: 108, duration: DUR.long, ease: EASE.expo, stagger: STAGGER.loose });
    ScrollTrigger.create({
      trigger: el,
      start: "top 86%",
      onEnter: () => t.timeScale(1).play(),
      onLeaveBack: () => t.timeScale(2.2).reverse(),
    });
  });
}

/** `[data-sheet]`, from 1280px: a graphite section opens to full width as it arrives and closes as it leaves. */
export function openSheet(sheet: HTMLElement) {
  gsap.fromTo(sheet, { clipPath: "inset(0% 4.5% 0% 4.5% round 40px)" }, {
    clipPath: "inset(0% 0% 0% 0% round 40px)",
    ease: "none",
    scrollTrigger: { trigger: sheet, start: "top bottom", end: "top 20%", scrub: true },
  });
  // Both ends are written out. Left to read the start from the page, GSAP gets the browser's short form of it,
  // `inset(0% round 40px)`, pairs its two numbers with the first two of the end, and the corners start square.
  gsap.fromTo(sheet, { clipPath: "inset(0% 0% 0% 0% round 40px)" }, {
    clipPath: "inset(0% 4.5% 0% 4.5% round 40px)",
    ease: "none",
    immediateRender: false,
    scrollTrigger: { trigger: sheet, start: "bottom 80%", end: "bottom top", scrub: true },
  });
}

/** `[data-closing]`: the closing card rises into place while its light comes up from below. */
export function raiseClosing(card: HTMLElement) {
  gsap.fromTo(card, { scale: 0.92, y: 70 }, {
    scale: 1,
    y: 0,
    ease: "none",
    scrollTrigger: { trigger: card, start: "top bottom", end: "top 35%", scrub: true },
  });
  gsap.fromTo(card.querySelectorAll("[data-closing-glow]"), { yPercent: 30, autoAlpha: 0.2 }, {
    yPercent: 0,
    autoAlpha: 1,
    ease: "none",
    scrollTrigger: { trigger: card, start: "top 85%", end: "center 55%", scrub: true },
  });
}

/**
 * `[data-nav]`: the floating nav gets out of the way while the page scrolls down and comes back on the way up, or when
 * the keyboard moves into it. The function it returns puts the nav back and stops.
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
 * All the motion of a page that is not the home page (PageShell adds it). It leaves alone whatever is on the screen
 * when the page opens, so nothing a visitor came to read ever waits for a script; only what is further down is hidden,
 * then shown as it scrolls in. With reduced motion it does nothing.
 */
export function PageMotion() {
  useGSAP((_, contextSafe) => {
    const build = contextSafe!(() => {
      gsap.matchMedia().add({ motion: "(prefers-reduced-motion: no-preference)", wide: "(min-width: 1280px)" }, (ctx) => {
        const { motion, wide } = ctx.conditions as { motion: boolean; wide: boolean };
        // a branch with several conditions runs when any one of them matches: a wide screen alone is no reason to move
        if (!motion) return;
        const below = (selector: string) => Array.from(document.querySelectorAll<HTMLElement>(selector)).filter((el) => el.getBoundingClientRect().top > window.innerHeight);
        const showAll = revealOnScroll(below("[data-reveal]"));
        riseOnScroll(below("[data-split]"));
        if (wide) below("[data-sheet]").forEach(openSheet);
        below("[data-closing]").forEach(raiseClosing);
        const stopNav = hideNavOnScroll(document.querySelector<HTMLElement>("[data-nav]"));

        // the page changes height when an FAQ answer opens: measure again where everything below it now is
        const measure = gsap.delayedCall(0.2, () => ScrollTrigger.refresh()).pause();
        const resized = new ResizeObserver(() => measure.restart(true));
        resized.observe(document.body);

        return () => {
          resized.disconnect();
          showAll();
          stopNav();
        };
      });
    });
    document.fonts.ready.then(build);
  });

  return null;
}
