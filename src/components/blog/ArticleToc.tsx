"use client";

import { useEffect, useRef, useState } from "react";

export type TocItem = { id: string; text: string };

/**
 * "In this article": the article's h2 sections. The home page's orange lane runs beside them, filled down to the
 * section being read. Sits in the sticky left rail.
 */
export function ArticleToc({ items }: { items: TocItem[] }) {
  const [active, setActive] = useState(items[0]?.id);
  const lane = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const targets = items.map((i) => document.getElementById(i.id)).filter((el): el is HTMLElement => !!el);
    let frame = 0;
    // the section being read is the last heading that has passed the line under the floating nav
    const update = () => {
      frame = 0;
      let current = targets[0]?.id;
      for (const el of targets) {
        if (el.getBoundingClientRect().top - 140 <= 0) current = el.id;
        else break;
      }
      setActive(current);
    };
    const schedule = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };
    schedule();
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
    };
  }, [items]);

  // the lane ends level with the middle of the active link
  useEffect(() => {
    const box = lane.current!;
    const link = box.querySelector<HTMLElement>("[aria-current]");
    if (link) box.style.setProperty("--reached", `${link.offsetTop + link.offsetHeight / 2}px`);
  }, [active]);

  return (
    <nav aria-label="In this article">
      <p className="mono-label pb-4 text-muted">In this article</p>
      <div ref={lane} className="relative [--reached:17px]">
        <span aria-hidden className="absolute inset-y-0 left-1 w-0.5 rounded-full bg-accent/20" />
        <span aria-hidden className="absolute left-1 top-0 h-[var(--reached)] w-0.5 rounded-full bg-accent transition-[height] duration-500 ease-out-soft" />
        <span aria-hidden className="absolute left-[5px] top-[var(--reached)] size-[9px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-accent shadow-[0_0_0_3px_rgb(230_116_69/0.18)] transition-[top] duration-500 ease-out-soft" />
        <ul className="pl-6">
          {items.map((i) => (
            <li key={i.id}>
              <a
                href={`#${i.id}`}
                aria-current={i.id === active ? "location" : undefined}
                className="block py-[7px] text-[14px] leading-[1.35] text-muted transition-colors duration-300 hover:text-fg aria-[current]:text-fg"
              >
                {i.text}
              </a>
            </li>
          ))}
        </ul>
      </div>
    </nav>
  );
}
