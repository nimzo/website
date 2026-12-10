"use client";

import { DUR, EASE, STAGGER, ScrollTrigger, SplitText, gsap, useGSAP } from "@/lib/gsap";
import { getLenis } from "@/lib/lenis";

const $ = <T extends Element = HTMLElement>(s: string, root: ParentNode = document) => root.querySelector<T>(s);
const $$ = <T extends Element = HTMLElement>(s: string, root: ParentNode = document) => Array.from(root.querySelectorAll<T>(s));

/** Puts the fast-lane rail between node 00 (statement) and station 05 (production). */
function placeLane() {
  const lane = $("[data-lane]");
  const box = $("[data-lane-box]");
  const start = $("[data-lane-start-node]");
  const end = $("[data-lane-end]");
  if (!lane || !box || !start || !end) return;
  const base = lane.getBoundingClientRect().top;
  const a = start.getBoundingClientRect();
  const b = end.getBoundingClientRect();
  const top = a.top + a.height / 2 - base;
  box.style.top = `${top}px`;
  box.style.height = `${Math.max(0, b.top + b.height / 2 - base - top)}px`;
}

/**
 * Every scroll and load animation on the page, in one place.
 * Cadence: things enter with a long soft landing (EASE.enter / EASE.expo) and leave faster with an
 * accelerating ease (EASE.leave), so going back up feels lighter than arriving. Scrubbed parts follow the scroll 1:1.
 */
export function Choreography() {
  useGSAP((_, contextSafe) => {
    const build = contextSafe!(() => {
      const mm = gsap.matchMedia();

      mm.add("(prefers-reduced-motion: reduce)", () => {
        gsap.set("[data-reveal], [data-intro]", { autoAlpha: 1 });
        placeLane();
        gsap.set("[data-lane-fill]", { scaleY: 1 });
        $$("[data-node]").forEach((n) => n.classList.add("is-on"));
      });

      mm.add({ motion: "(prefers-reduced-motion: no-preference)", wide: "(min-width: 1280px)" }, (ctx) => {
        const { wide } = ctx.conditions as { wide: boolean };

        /* ---------- page enter: the hero builds itself ---------- */
        const intro = (k: string) => $$(`[data-intro="${k}"]`);
        const h1 = intro("h1")[0];
        const h1Split = h1 ? SplitText.create(h1, { type: "lines", mask: "lines", linesClass: "split-line" }) : null;
        gsap.set("[data-intro]", { autoAlpha: 1 });

        const tl = gsap.timeline({ delay: 0.15, defaults: { ease: EASE.enter, duration: DUR.base } });
        tl.fromTo(intro("nav"), { yPercent: -140 }, { yPercent: 0, duration: DUR.long, ease: EASE.expo }, 0);
        if (h1Split) tl.from(h1Split.lines, { yPercent: 108, duration: DUR.intro, ease: EASE.expo, stagger: STAGGER.loose }, 0.2);
        tl.fromTo(intro("lead"), { y: 22, autoAlpha: 0 }, { y: 0, autoAlpha: 1 }, 0.5)
          .fromTo(intro("cta").flatMap((c) => Array.from(c.children)), { y: 18, autoAlpha: 0 }, { y: 0, autoAlpha: 1, stagger: STAGGER.base }, 0.6)
          .fromTo(intro("meta"), { autoAlpha: 0 }, { autoAlpha: 1, duration: DUR.long }, 0.8)
          .fromTo(intro("illo"), { y: 46, scale: 0.95, autoAlpha: 0 }, { y: 0, scale: 1, autoAlpha: 1, duration: 1.6 }, 0.35)
          .fromTo(intro("chip"), { y: 18, scale: 0.86, autoAlpha: 0 }, { y: 0, scale: 1, autoAlpha: 1, duration: DUR.short, ease: EASE.pop, stagger: 0.18 }, 1.0)
          .fromTo(intro("label"), { y: 6, autoAlpha: 0 }, { y: 0, autoAlpha: 1, duration: DUR.short, stagger: STAGGER.base }, 1.15)
          .fromTo(intro("window"), { y: 140, rotateX: 9, autoAlpha: 0, transformOrigin: "50% 0%" }, { y: 0, rotateX: 0, autoAlpha: 1, duration: 1.7, ease: EASE.expo }, 0.55);

        // idle: the chips breathe, free-floating orange parts hover
        tl.add(() => {
          intro("chip").forEach((c, i) =>
            gsap.to(c, { y: i ? 6 : -6, duration: 3.2 + i * 0.6, ease: EASE.drift, repeat: -1, yoyo: true }),
          );
        });
        const floating = $$("svg[data-float] .acc");
        if (floating.length) gsap.to(floating, { y: -3, duration: 2.6, ease: EASE.drift, repeat: -1, yoyo: true });

        // hero leaves: copy lifts and fades, the drawing drifts slower (depth)
        gsap.to("[data-hero-copy] > :first-child", {
          yPercent: -14,
          autoAlpha: 0.15,
          ease: "none",
          scrollTrigger: { trigger: "#top", start: "top top", end: "60% top", scrub: true },
        });
        gsap.to("[data-hero-stage]", { y: -60, ease: "none", scrollTrigger: { trigger: "#top", start: "top top", end: "60% top", scrub: true } });

        /* ---------- reveals: enter soft, leave quick ---------- */
        const reveals = $$("[data-reveal]");
        gsap.set(reveals, { autoAlpha: 0, y: 36 });
        ScrollTrigger.batch(reveals, {
          start: "top 88%",
          onEnter: (els) => gsap.to(els, { autoAlpha: 1, y: 0, duration: DUR.base, ease: EASE.enter, stagger: STAGGER.base, overwrite: true }),
          onLeaveBack: (els) => gsap.to(els, { autoAlpha: 0, y: 24, duration: DUR.leave, ease: EASE.leave, stagger: STAGGER.tight, overwrite: true }),
        });

        /* ---------- headings: lines rise out of a mask ---------- */
        $$("[data-split]").forEach((el) => {
          const split = SplitText.create(el, { type: "lines", mask: "lines", linesClass: "split-line" });
          const t = gsap.timeline({ paused: true }).from(split.lines, { yPercent: 108, duration: DUR.long, ease: EASE.expo, stagger: STAGGER.loose });
          ScrollTrigger.create({
            trigger: el,
            start: "top 86%",
            onEnter: () => t.timeScale(1).play(),
            onLeaveBack: () => t.timeScale(2.2).reverse(),
          });
        });

        /* ---------- statement: read out word by word with the scroll ---------- */
        const statement = $("[data-words-scrub]");
        if (statement) {
          const words = SplitText.create(statement, { type: "words", wordsClass: "split-word" }).words;
          gsap.fromTo(words, { opacity: 0.16 }, {
            opacity: 1,
            ease: "none",
            stagger: 0.1,
            scrollTrigger: { trigger: statement, start: "top 80%", end: "bottom 45%", scrub: true },
          });
        }

        /* ---------- light to dark: the graphite sheet opens to full width, closes as it leaves ---------- */
        const sheet = $("[data-sheet]");
        if (sheet && wide) {
          gsap.fromTo(sheet, { clipPath: "inset(0% 4.5% 0% 4.5% round 40px)" }, {
            clipPath: "inset(0% 0% 0% 0% round 40px)",
            ease: "none",
            scrollTrigger: { trigger: sheet, start: "top bottom", end: "top 20%", scrub: true },
          });
          gsap.to(sheet, {
            clipPath: "inset(0% 4.5% 0% 4.5% round 40px)",
            ease: "none",
            immediateRender: false,
            scrollTrigger: { trigger: sheet, start: "bottom 80%", end: "bottom top", scrub: true },
          });
        }

        /* ---------- stations ---------- */
        const stations = $$("[data-station]");
        const parts = stations.map((st) => ({ card: $("[data-card]", st)!, shot: $("[data-card-shot]", st), copy: $("[data-card-copy]", st) }));

        const deck = $("[data-deck]");
        let unfitDeck = () => {};
        if (wide && deck) {
          // Desktop: a full-screen pinned stage, one card per screen of scroll. As you scroll, the nodes slide up under
          // the line (the active one always level with the card) while the card being read lifts away (tipping back,
          // shrinking, fading) and the next one rises into place.
          // the stage is a full screen with the card centred in it: pull it up under the heading so the card sits
          // 56px below it, not half a screen of slack further down (the heading scrolls away once the stage pins)
          // and below the last card the same slack goes, so the section ends at its own padding under card 05
          const fitDeck = () => {
            const slack = Math.max(0, (window.innerHeight - parts[0].card.offsetHeight) / 2);
            deck.style.marginTop = `${Math.min(0, 56 - slack)}px`;
            deck.style.marginBottom = `${-slack}px`;
          };
          fitDeck();
          ScrollTrigger.addEventListener("refreshInit", fitDeck);
          unfitDeck = () => { ScrollTrigger.removeEventListener("refreshInit", fitDeck); deck.style.marginTop = ""; deck.style.marginBottom = ""; };
          const n = stations.length;
          const rows = $$("[data-node-row]", deck);
          const fill = $("[data-deck-fill]", deck)!;
          const vh = () => window.innerHeight;
          const nodes = $("[data-deck-nodes]", deck)!;
          const gap = () => rows.length > 1 ? rows[1].offsetTop - rows[0].offsetTop : 0; // px between stations
          const light = (idx: number) =>
            rows.forEach((r, i) => r.querySelectorAll("[data-node], [data-node-label]").forEach((el) => el.classList.toggle("is-on", i <= idx)));

          // the line reaches node 01, in the middle of the screen, as the stage slides up into place; from then on the
          // line stays filled to the middle and the nodes move under it
          gsap.fromTo(fill, { scaleY: 0 }, {
            scaleY: 0.5,
            ease: "none",
            scrollTrigger: { trigger: deck, start: "top 60%", end: "top top", scrub: 0.4, invalidateOnRefresh: true },
          });

          // one unit of timeline = one card = one screen of scroll
          const tl = gsap.timeline({ defaults: { ease: "none" } });
          gsap.set(parts.slice(1).map((p) => p.card), { y: () => vh() * 0.85, autoAlpha: 0 });
          for (let i = 1; i < n; i++) {
            const prev = parts[i - 1], cur = parts[i], t = i - 1;
            tl.to(prev.card, { y: () => -vh() * 0.5, scale: 0.86, rotateX: 12, autoAlpha: 0, duration: 0.6, ease: "power2.in" }, t)
              .to(nodes, { y: () => -i * gap(), duration: 0.8, ease: "power2.inOut" }, t + 0.1)
              .fromTo(cur.card, { y: () => vh() * 0.85, scale: 0.92, rotateX: -10, autoAlpha: 0 }, { y: 0, scale: 1, rotateX: 0, autoAlpha: 1, duration: 0.75, ease: "power3.out" }, t + 0.25)
              .fromTo(cur.shot, { x: 100, autoAlpha: 0 }, { x: 0, autoAlpha: 1, duration: 0.55, ease: "power3.out" }, t + 0.45)
              .fromTo(cur.copy, { y: 40, autoAlpha: 0 }, { y: 0, autoAlpha: 1, duration: 0.5, ease: "power2.out" }, t + 0.5);
          }

          // a node lights up when the line reaches it: when the sliding nodes bring it up to the middle (where the
          // line ends), read from where the nodes actually are, so the lit node and the line's end always meet
          let pinned = false;
          const lightFromNodes = () => {
            const travelled = -(gsap.getProperty(nodes, "y") as number);
            light(Math.min(n - 1, Math.floor((travelled + 2) / Math.max(1, gap()))));
          };
          tl.eventCallback("onUpdate", () => { if (pinned) lightFromNodes(); });

          let active = -1;
          ScrollTrigger.create({
            trigger: deck,
            start: "top top",
            end: () => `+=${(n - 1) * vh()}`,
            pin: true,
            scrub: 0.8,
            animation: tl,
            refreshPriority: 1, // measured first, so everything below accounts for the pinned scroll length
            invalidateOnRefresh: true,
            onToggle: (self) => { pinned = self.isActive || self.progress === 1; if (pinned) lightFromNodes(); },
            onUpdate: (self) => {
              const idx = Math.round(self.progress * (n - 1));
              if (idx !== active) {
                active = idx;
                deck.dispatchEvent(new CustomEvent("station:active", { detail: idx })); // mock-ups play on arrival
              }
            },
            onLeaveBack: () => { pinned = false; light(-1); active = -1; },
          });
        } else {
          // Phone, tablet, reduced space: a plain list, each card arrives as it scrolls in.
          parts.forEach(({ card, shot, copy }, i) => {
            const enter = gsap.timeline({ paused: true, defaults: { ease: EASE.enter, duration: DUR.long } })
              .fromTo(card, { y: 70, autoAlpha: 0 }, { y: 0, autoAlpha: 1 }, 0)
              .fromTo(shot, { x: 60, autoAlpha: 0 }, { x: 0, autoAlpha: 1 }, 0.15)
              .fromTo(copy, { y: 24, autoAlpha: 0 }, { y: 0, autoAlpha: 1, duration: DUR.base }, 0.2);
            ScrollTrigger.create({
              trigger: stations[i],
              start: "top 85%",
              onEnter: () => enter.timeScale(1).play(),
              onLeaveBack: () => enter.timeScale(2).reverse(),
            });
          });
        }

        /* ---------- the fast lane follows the scroll ---------- */
        if (wide) {
          placeLane();
          ScrollTrigger.addEventListener("refreshInit", placeLane);
          const box = $("[data-lane-box]")!;
          const head = $("[data-lane-head]")!;
          gsap.timeline({
            defaults: { ease: "none" },
            scrollTrigger: {
              trigger: box,
              start: "top 55%",
              end: "bottom 55%",
              scrub: 0.4,
              invalidateOnRefresh: true,
              onToggle: (self) => gsap.to(head, { autoAlpha: self.isActive ? 1 : 0, duration: DUR.short, ease: self.isActive ? EASE.enter : EASE.leave }),
            },
          })
            .fromTo("[data-lane-fill]", { scaleY: 0 }, { scaleY: 1 }, 0)
            .fromTo(head, { y: 0 }, { y: () => box.offsetHeight }, 0);

          const startNode = $("[data-lane-start-node]");
          ScrollTrigger.create({
            trigger: startNode,
            start: "center 55%",
            onEnter: () => gsap.to(startNode, { backgroundColor: "#e67445", duration: DUR.short, ease: EASE.enter }),
            onLeaveBack: () => gsap.to(startNode, { backgroundColor: "var(--bg)", duration: DUR.leave, ease: EASE.leave }),
          });
        }

        /* ---------- closing card rises into place, its light comes up from below ---------- */
        const closing = $("[data-closing]");
        if (closing) {
          gsap.fromTo(closing, { scale: 0.92, y: 70 }, {
            scale: 1,
            y: 0,
            ease: "none",
            scrollTrigger: { trigger: closing, start: "top bottom", end: "top 35%", scrub: true },
          });
          gsap.fromTo("[data-closing-glow]", { yPercent: 30, autoAlpha: 0.2 }, {
            yPercent: 0,
            autoAlpha: 1,
            ease: "none",
            scrollTrigger: { trigger: closing, start: "top 85%", end: "center 55%", scrub: true },
          });
        }

        /* ---------- nav: out of the way going down, back on the way up ---------- */
        const nav = $("[data-nav]");
        let hidden = false;
        ScrollTrigger.create({
          start: 0,
          end: "max",
          onUpdate: (self) => {
            const hide = self.direction === 1 && self.scroll() > 320;
            if (hide === hidden) return;
            hidden = hide;
            gsap.to(nav, hide
              ? { yPercent: -160, duration: DUR.leave, ease: EASE.leave, overwrite: true }
              : { yPercent: 0, duration: DUR.short, ease: EASE.enter, overwrite: true });
          },
        });

        return () => {
          ScrollTrigger.removeEventListener("refreshInit", placeLane);
          unfitDeck();
        };
      });
    });

    // Line splits must wait for the real fonts, or the lines are measured on the fallback face.
    document.fonts.ready.then(() => {
      build();
      ScrollTrigger.sort(); // the deck pins: triggers below it must be measured after its pin spacing
      ScrollTrigger.refresh();
      // Arriving on a hash (the blog nav links to /#faq): the browser jumped there before the deck added its pinned
      // scroll length, so the target has moved further down. Go to where it really is now.
      const target = location.hash.length > 1 ? document.getElementById(decodeURIComponent(location.hash.slice(1))) : null;
      if (target) {
        const lenis = getLenis();
        if (lenis) lenis.scrollTo(target, { offset: -24, immediate: true, force: true });
        else target.scrollIntoView();
        ScrollTrigger.update();
      }
    });
  });

  return null;
}
