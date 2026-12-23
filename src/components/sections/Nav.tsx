import { Logo } from "@/components/ui/primitives";
import { JoinButton } from "@/components/waitlist/JoinButton";
import { comparePosts } from "@/lib/posts";
import { ResourcesMenu } from "./ResourcesMenu";

const LINK = "link-u text-[14px] text-[#e5e3e1] transition-colors duration-300 hover:text-white";

/**
 * Floating pill, detached from the top. With `hides` it slides away while the page scrolls down and comes back on
 * the way up: the home page (set up by Choreography) and blog articles (by PageMotion). `data-nav` is their hook.
 * Under 344px it is a little tighter, or the button's label would wrap onto two lines. On paper it stays at the top of
 * the first sheet: what is `fixed` is printed on every sheet, over the text.
 */
export function Nav({ home = true, hides = home }: { home?: boolean; hides?: boolean }) {
  const p = home ? "" : "/";
  const compare = comparePosts().map((post) => ({ href: `/blog/${post.slug}`, label: post.compare }));
  return (
    <header {...(hides ? { "data-nav": "" } : {})} className="pointer-events-none fixed inset-x-0 top-4 z-50 flex justify-center px-2 min-[344px]:px-4 sm:top-6 print:absolute">
      <nav
        {...(home ? { "data-intro": "nav" } : {})}
        aria-label="Main"
        className="pointer-events-auto flex items-center gap-3 rounded-full border border-[#34302c] bg-black py-2 pl-[18px] pr-2 min-[344px]:gap-4 min-[344px]:pl-[22px] shadow-[0_16px_40px_-8px_rgb(41_26_13/0.08),0_2px_6px_rgb(41_26_13/0.05)] sm:gap-7"
      >
        <a href={home ? "#top" : "/"} aria-label={home ? "Nimzo, back to top" : "Nimzo, home page"} className="shrink-0">
          <Logo on="dark" height={21} />
        </a>
        <ul className="hidden items-center gap-[26px] md:flex">
          <li>
            <a href={`${p}#how-it-works`} className={LINK}>
              How it works
            </a>
          </li>
          <ResourcesMenu compare={compare} />
          <li>
            <a href={`${p}#faq`} className={LINK}>
              FAQ
            </a>
          </li>
        </ul>
        <JoinButton from="nav" href={`${p}#join`} size="sm" onDark>
          Join the waitlist
        </JoinButton>
      </nav>
    </header>
  );
}
