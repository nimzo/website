import type { ReactNode } from "react";
import { PageMotion } from "@/components/motion/PageMotion";
import { Closing } from "./Closing";
import { Footer } from "./Footer";
import { Nav } from "./Nav";

/**
 * The page around every page but the home page: the nav, the page's own sections (`Section`), the closing card and the
 * footer, with the motion they share. `navHides`: the nav slides away while the reader scrolls down, as on the home
 * page; for long reads (articles). `closing={false}`: a page that has nothing to conclude, such as the 404. On a page
 * shorter than the screen the last section grows, so the footer always ends at the bottom of the screen.
 */
export function PageShell({ children, navHides = false, closing = true }: { children: ReactNode; navHides?: boolean; closing?: boolean }) {
  return (
    <div className="flex min-h-svh flex-col">
      <Nav home={false} hides={navHides} />
      <main className="relative flex grow flex-col overflow-x-clip *:last:grow">
        {children}
        {closing && <Closing home={false} />}
      </main>
      <Footer home={false} />
      <PageMotion />
    </div>
  );
}
