"use client";

import Link from "next/link";
import { useEffect, useId, useRef, useState } from "react";
import { Icon } from "@/components/ui/Icon";
import { newTab } from "@/lib/links";

export type MenuLink = { href: string; label: string };

const BLOG: MenuLink = { href: "/blog", label: "Blog" };

const ROW =
  "flex items-center gap-3 rounded-[10px] px-3 py-2.5 text-[15px] leading-snug text-fg transition-colors duration-200 hover:bg-bg focus-visible:bg-bg";

/**
 * "Resources" in the nav: a panel with the blog and, under Compare, the comparison guides (articles with a `compare`
 * label in their frontmatter). A mouse opens it by hovering; a tap, a click, Enter or Space on the button toggles it.
 * Escape, a click outside, or moving or tabbing away closes it. The links are always in the page, hidden while closed.
 * They open in a new tab, like every link that leaves the page, so there is nothing to prefetch.
 */
export function ResourcesMenu({ compare }: { compare: MenuLink[] }) {
  const [open, setOpen] = useState(false);
  const root = useRef<HTMLLIElement>(null);
  const button = useRef<HTMLButtonElement>(null);
  const pointer = useRef("");
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const id = useId();

  // A short wait both ways: a mouse passing over on its way elsewhere does not flash the panel open, and one crossing
  // the gap down to the panel does not snap it shut.
  const later = (next: boolean, ms: number) => {
    clearTimeout(timer.current);
    timer.current = setTimeout(() => setOpen(next), ms);
  };

  useEffect(() => {
    if (!open) return;
    const close = () => setOpen(false);
    const outside = (e: PointerEvent) => !root.current?.contains(e.target as Node) && close();
    const escape = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      close();
      button.current?.focus();
    };
    // Scrolling closes it: on the home page the nav slides away while scrolling down and would leave the card behind.
    // (Not on the tail of a smooth scroll that was already running when it opened, only past a short distance.)
    const y = window.scrollY;
    const scrolled = () => Math.abs(window.scrollY - y) > 80 && close();
    document.addEventListener("pointerdown", outside);
    document.addEventListener("keydown", escape);
    window.addEventListener("wheel", close, { passive: true });
    window.addEventListener("touchmove", close, { passive: true });
    window.addEventListener("scroll", scrolled, { passive: true });
    return () => {
      document.removeEventListener("pointerdown", outside);
      document.removeEventListener("keydown", escape);
      window.removeEventListener("wheel", close);
      window.removeEventListener("touchmove", close);
      window.removeEventListener("scroll", scrolled);
    };
  }, [open]);

  useEffect(() => () => clearTimeout(timer.current), []);

  return (
    <li
      ref={root}
      className="relative"
      onPointerEnter={(e) => e.pointerType === "mouse" && later(true, 60)}
      onPointerLeave={(e) => e.pointerType === "mouse" && later(false, 160)}
      onBlur={(e) => !root.current?.contains(e.relatedTarget) && setOpen(false)}
    >
      <button
        ref={button}
        type="button"
        aria-expanded={open}
        aria-controls={id}
        onPointerDown={(e) => (pointer.current = e.pointerType)}
        onClick={(e) => {
          // a mouse has already opened it by hovering, so its click keeps it open; touch and the keyboard toggle it
          clearTimeout(timer.current);
          setOpen((o) => (e.detail > 0 && pointer.current === "mouse") || !o);
        }}
        className="flex items-center gap-1.5 text-[14px] text-[#e5e3e1] transition-colors duration-300 hover:text-white aria-expanded:text-white"
      >
        <span className="link-u">Resources</span>
        <Icon
          name="caretDown"
          size={11}
          className={`transition-transform duration-300 ease-out-soft ${open ? "-rotate-180" : ""}`}
        />
      </button>

      {/* the top padding is the bridge a mouse crosses from the button to the card without leaving the menu */}
      <div
        id={id}
        data-open={open ? "" : undefined}
        className="invisible absolute left-1/2 top-full w-[340px] -translate-x-1/2 translate-y-1.5 pt-[30px] opacity-0 transition-[opacity,translate,visibility] duration-200 ease-in-soft data-open:visible data-open:translate-y-0 data-open:opacity-100 data-open:duration-300 data-open:ease-out-soft"
      >
        <div
          data-theme="paper"
          className="rounded-2xl border border-line bg-card p-2 shadow-[0_24px_48px_-12px_rgb(41_26_13/0.18),0_4px_12px_rgb(41_26_13/0.06)]"
        >
          <Link href={BLOG.href} {...newTab(BLOG.href)} prefetch={false} onClick={() => setOpen(false)} className={ROW}>
            <Icon name="article" size={18} className="shrink-0 text-accent" />
            {BLOG.label}
          </Link>
          {compare.length > 0 && (
            <>
              <div className="mx-3 my-2 h-px bg-line" />
              <p className="mono-label px-3 pb-1 pt-2 text-[10px] tracking-[0.1em] text-subtle">Compare</p>
              <ul>
                {compare.map((c) => (
                  <li key={c.href}>
                    <Link href={c.href} {...newTab(c.href)} prefetch={false} onClick={() => setOpen(false)} className={ROW}>
                      <Icon name="gitDiff" size={18} className="shrink-0 text-accent" />
                      {c.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </>
          )}
        </div>
      </div>
    </li>
  );
}
