import { ScrollTrigger } from "@/lib/gsap";

/** Anything that can be replayed from the start and reset: a GSAP timeline, or a mock-up's own controller. */
export type Playable = { restart(): unknown; pause(atTime?: number): unknown };

/** Mock-ups are drawn on the card stage's design canvas (676px wide) and scaled to the stage's actual width. */
export const MOCK_W = 676;
export const MOCK_H = 626;

export function fitCanvas(stage: HTMLElement, canvas: HTMLElement) {
  const fit = () => canvas.style.setProperty("--s", String(stage.clientWidth / MOCK_W));
  fit();
  const ro = new ResizeObserver(fit);
  ro.observe(stage);
  return () => ro.disconnect();
}

/**
 * Plays a mock-up's sequence when its station arrives, and resets it when you go back above it.
 * On the desktop stage the cards are pinned, so the stage announces the active station ("station:active" on the
 * deck); elsewhere each card simply plays as it scrolls into view.
 */
export function bindStation(el: HTMLElement, index: number, tl: Playable) {
  const staged = window.matchMedia("(min-width: 1280px) and (prefers-reduced-motion: no-preference)").matches;
  const deck = el.closest<HTMLElement>("[data-deck]");
  if (staged && deck && index > 0) {
    const onActive = (e: Event) => {
      const active = (e as CustomEvent<number>).detail;
      if (active === index) tl.restart();
      else tl.pause(0); // before or after it: reset, so it plays fresh (and loops stop) whenever it is off stage
    };
    deck.addEventListener("station:active", onActive);
    return () => deck.removeEventListener("station:active", onActive);
  }
  const st = ScrollTrigger.create({
    trigger: el,
    start: "top 72%",
    end: "bottom top",
    onEnter: () => tl.restart(),
    onEnterBack: () => tl.restart(),
    onLeave: () => tl.pause(0),
    onLeaveBack: () => tl.pause(0),
  });
  return () => st.kill();
}
