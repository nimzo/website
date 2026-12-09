import type { ReactNode } from "react";
import { Footer } from "@/components/sections/Footer";
import { Nav } from "@/components/sections/Nav";
import { Frame, Guides } from "@/components/ui/primitives";

/**
 * Nav + paper page + footer, the same chrome as the landing page, without the scroll choreography.
 * `after` renders below the framed content, across the full width of the page section (the "Read next" band).
 */
export function BlogShell({ children, after }: { children: ReactNode; after?: ReactNode }) {
  return (
    <>
      <Nav home={false} />
      <main data-theme="paper" className="relative overflow-x-clip bg-bg pb-24 pt-36 sm:pt-44">
        <Guides />
        <Frame>{children}</Frame>
        {after}
      </main>
      <Footer home={false} />
    </>
  );
}
