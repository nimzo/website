"use client";

import { useEffect, useRef, useState } from "react";
import { DUR, EASE, gsap, useGSAP } from "@/lib/gsap";

export type FaqEntry = { q: string; a: string[] };

function Item({ q, a, html, open, onToggle, onFound, id }: { q: string; a: string[]; html?: boolean; open: boolean; onToggle: () => void; onFound: () => void; id: string }) {
  const panel = useRef<HTMLDivElement>(null);
  const isOpen = useRef(open);

  // Height follows content; opening is longer and softer than closing. With reduced motion it changes at once.
  // A closed answer is hidden="until-found": out of the tab order and the accessibility tree, but the browser's
  // find-in-page still matches it and opens it (`beforematch`). Where until-found is unsupported it acts as plain hidden.
  useGSAP(
    () => {
      const el = panel.current!;
      isOpen.current = open;
      const d = window.matchMedia("(prefers-reduced-motion: reduce)").matches ? 0 : 1;
      if (open) {
        el.removeAttribute("hidden");
        gsap.fromTo(el, { height: el.offsetHeight }, { height: "auto", duration: DUR.short * d, ease: EASE.swap });
        gsap.fromTo(el.firstElementChild, { autoAlpha: 0, y: 8 }, { autoAlpha: 1, y: 0, duration: DUR.short * d, ease: EASE.enter, delay: 0.08 * d });
      } else {
        gsap.to(el, { height: 0, duration: DUR.leave * d, ease: EASE.swap, onComplete: () => !isOpen.current && el.setAttribute("hidden", "until-found") });
        gsap.to(el.firstElementChild, { opacity: 0, duration: DUR.micro * d, ease: EASE.leave });
      }
    },
    { dependencies: [open], scope: panel },
  );

  useEffect(() => {
    const el = panel.current!;
    const found = () => {
      gsap.set(el, { height: "auto" }); // the browser scrolls to the match right after this event
      onFound();
    };
    el.addEventListener("beforematch", found);
    return () => el.removeEventListener("beforematch", found);
  }, [onFound]);

  return (
    <div className="border-b border-line">
      <h3>
        <button
          type="button"
          id={`${id}-q`}
          aria-expanded={open}
          aria-controls={id}
          onClick={onToggle}
          className="group flex w-full items-center justify-between gap-6 py-[26px] text-left"
        >
          <span className="text-[18px] font-medium tracking-[-0.015em] sm:text-[20px]">{q}</span>
          <span
            className={`relative grid size-[30px] shrink-0 place-items-center rounded-full border transition-colors duration-500 ease-[var(--ease-out-soft)] ${open ? "border-inverse bg-inverse text-on-inverse" : "border-line-strong text-fg group-hover:border-fg"}`}
          >
            <span className="absolute h-0.5 w-2.5 rounded-full bg-current" />
            <span
              className={`absolute h-2.5 w-0.5 rounded-full bg-current transition-transform duration-500 ease-[var(--ease-out-soft)] ${open ? "scale-y-0 rotate-90" : ""}`}
            />
          </span>
        </button>
      </h3>
      <div id={id} ref={panel} data-answer role="region" aria-labelledby={`${id}-q`} className="h-0 overflow-hidden">
        <div className="flex max-w-[620px] flex-col gap-3 pb-[26px] text-[16px] leading-[1.55] text-muted">
          {a.map((para) => (html ? <div key={para} className="faq-answer flex flex-col gap-3" dangerouslySetInnerHTML={{ __html: para }} /> : <p key={para}>{para}</p>))}
        </div>
      </div>
    </div>
  );
}

/** The accordion used by the landing page and by the blog articles. `html`: answers are trusted HTML, not plain text. */
export function FaqList({ items, html = false, idPrefix = "faq" }: { items: FaqEntry[]; html?: boolean; idPrefix?: string }) {
  const [open, setOpen] = useState(0);
  return (
    <>
      {items.map((it, i) => (
        <Item key={it.q} id={`${idPrefix}-${i}`} q={it.q} a={it.a} html={html} open={open === i} onToggle={() => setOpen(open === i ? -1 : i)} onFound={() => setOpen(i)} />
      ))}
    </>
  );
}
