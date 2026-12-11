import type { ReactNode } from "react";
import { NavHide } from "@/components/motion/NavHide";
import { Footer } from "@/components/sections/Footer";
import { Nav } from "@/components/sections/Nav";
import { Frame, Guides } from "@/components/ui/primitives";

/**
 * Nav + paper page + footer, the same chrome as the landing page, without the scroll choreography.
 * `after` renders below the framed content, across the full width of the page section (the "Read next" band).
 * `navHides`: the nav slides away while the reader scrolls down, as on the landing page. Articles only: they are
 * long reads; on the blog index and the 404 page the nav stays.
 */
export function BlogShell({ children, after, navHides = false }: { children: ReactNode; after?: ReactNode; navHides?: boolean }) {
  return (
    <>
      <Nav home={false} hides={navHides} />
      {navHides && <NavHide />}
      <main data-theme="paper" className="relative overflow-x-clip bg-bg pb-24 pt-36 sm:pt-44">
        <Guides />
        <Frame>{children}</Frame>
        {after}
      </main>
      <Footer home={false} />
    </>
  );
}
