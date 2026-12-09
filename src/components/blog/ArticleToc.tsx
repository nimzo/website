"use client";

import { useEffect, useState } from "react";

export type TocItem = { id: string; text: string };

/** "In this article": the article's h2 sections, with the one being read marked. Sits in the sticky left rail. */
export function ArticleToc({ items }: { items: TocItem[] }) {
  const [active, setActive] = useState(items[0]?.id);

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

  return (
    <nav aria-label="In this article">
      <p className="mono-label pb-3.5 text-[10px] tracking-[0.1em] text-subtle">In this article</p>
      <ul className="border-l border-line">
        {items.map((i) => {
          const on = i.id === active;
          return (
            <li key={i.id}>
              <a
                href={`#${i.id}`}
                aria-current={on ? "location" : undefined}
                className={`-ml-px block border-l-2 py-[7px] pl-4 text-[14px] leading-[1.35] transition-colors duration-300 ${
                  on ? "border-accent font-medium text-fg" : "border-transparent text-subtle hover:text-fg"
                }`}
              >
                {i.text}
              </a>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
