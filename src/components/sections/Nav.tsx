import { Logo, PrimaryButton } from "@/components/ui/primitives";
import { newTab } from "@/lib/links";
import { comparePosts } from "@/lib/posts";
import { ResourcesMenu } from "./ResourcesMenu";

const LINK = "link-u text-[14px] text-[#e5e3e1] transition-colors duration-300 hover:text-white";

/**
 * Floating pill, detached from the top. Hides while scrolling down, comes back on the way up (see Choreography).
 * On the home page its links scroll to their sections; elsewhere (`home={false}`) they open the home page in a new tab.
 */
export function Nav({ home = true }: { home?: boolean }) {
  const p = home ? "" : "/";
  const to = (href: string) => ({ href, ...newTab(href) });
  const compare = comparePosts().map((post) => ({ href: `/blog/${post.slug}`, label: post.compare }));
  return (
    <header {...(home ? { "data-nav": "" } : {})} className="pointer-events-none fixed inset-x-0 top-4 z-50 flex justify-center px-4 sm:top-6">
      <nav
        {...(home ? { "data-intro": "nav" } : {})}
        aria-label="Main"
        className="pointer-events-auto flex items-center gap-4 rounded-full border border-[#34302c] bg-black py-2 pl-[22px] pr-2 shadow-[0_16px_40px_-8px_rgb(41_26_13/0.08),0_2px_6px_rgb(41_26_13/0.05)] sm:gap-7"
      >
        <a {...to(home ? "#top" : "/")} aria-label="Nimzo, back to top" className="shrink-0">
          <Logo on="dark" height={21} />
        </a>
        <ul className="hidden items-center gap-[26px] md:flex">
          <li>
            <a {...to(`${p}#how-it-works`)} className={LINK}>
              How it works
            </a>
          </li>
          <ResourcesMenu compare={compare} />
          <li>
            <a {...to(`${p}#faq`)} className={LINK}>
              FAQ
            </a>
          </li>
        </ul>
        <PrimaryButton href={`${p}#join`} size="sm" onDark>
          Join the wait list
        </PrimaryButton>
      </nav>
    </header>
  );
}
