import { Frame, Guides, Logo } from "@/components/ui/primitives";

const COLS = [
  { title: "Product", links: [["How it works", "#how-it-works"], ["FAQ", "#faq"]] },
  { title: "Resources", links: [["Blog", "/blog"]] },
];

export function Footer({ plain = false }: { plain?: boolean }) {
  const reveal = plain ? {} : { "data-reveal": "" };
  return (
    <footer data-theme="paper" className="relative bg-bg pb-10 pt-[88px]">
      <Guides />
      <Frame>
        <div {...(plain ? {} : { "data-reveal-group": "" })} className="flex flex-col justify-between gap-12 md:flex-row">
          <div {...reveal} className="flex flex-col gap-4">
            <Logo height={22} />
            <p className="text-[15px] text-muted">Cloud infrastructure factory with governance</p>
            <p className="text-[13px] text-subtle">
              Built by the team behind{" "}
              <a href="https://brainboard.co" target="_blank" rel="noreferrer" className="underline decoration-line-strong underline-offset-2 hover:text-fg">
                Brainboard
              </a>
            </p>
          </div>
          <div className="flex gap-24">
            {COLS.map((c) => (
              <div {...reveal} key={c.title} className="flex flex-col gap-3">
                <p className="mono-label pb-1.5 text-[10px] tracking-[0.1em] text-subtle">{c.title}</p>
                {c.links.map(([label, href]) => (
                  <a
                    key={label}
                    href={plain && href.startsWith("#") ? `/${href}` : href} // off the homepage, section links go back to it
                    {...(href.startsWith("http") ? { target: "_blank", rel: "noreferrer" } : {})}
                    className="link-u w-fit text-[15px] text-fg"
                  >
                    {label}
                  </a>
                ))}
              </div>
            ))}
          </div>
        </div>
        <div className="mt-14 flex flex-col justify-between gap-2 border-t border-line pt-14 font-mono text-[12px] text-subtle sm:flex-row">
          <span>© 2026 Nimzo</span>
          {!plain && <span>Example data on this page is illustrative.</span>}
        </div>
      </Frame>
    </footer>
  );
}
