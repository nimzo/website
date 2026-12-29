import Link from "next/link";
import type { ComponentProps, ReactNode } from "react";
import { svgUri } from "@/lib/svg";
import logoDark from "../../../public/brand/nimzo-logo-dark.svg?raw";
import logoLight from "../../../public/brand/nimzo-logo-light.svg?raw";
import { Icon } from "./Icon";

/** `onDark`: white label and a black arrow well with a white arrow (the nav and the hero). */
type Look = { children: ReactNode; size?: "sm" | "md" | "lg"; className?: string; onDark?: boolean };
/** `join`: the link opens the waitlist form (use `JoinButton`, which sets it); its value is the button's place. */
export type LinkButtonProps = Look & { href: string; external?: boolean; join?: string };
/** Without `href` it is a real button: the waitlist form's submit. */
type ButtonProps = Look & { href?: undefined; type?: "button" | "submit"; disabled?: boolean };

const WELL = { sm: "size-7", md: "size-9", lg: "size-10" } as const;
const PAD = { sm: "h-10 pl-5 pr-1.5 text-[14px]", md: "h-12 pl-5 pr-1.5 text-[15px]", lg: "h-[52px] pl-5 pr-1.5 text-[15px]" } as const;

/** Primary pill with the arrow in its own well (button-in-button). */
export function PrimaryButton(props: LinkButtonProps | ButtonProps) {
  const { children, size = "md", className = "", onDark } = props;
  const look = `btn group inline-flex items-center gap-3 rounded-full bg-accent font-medium ${onDark ? "text-white" : "text-accent-on"} hover:shadow-[0_10px_30px_-10px_rgb(230_116_69/0.7)] ${PAD[size]} ${className}`;
  const inner = (
    <>
      <span>{children}</span>
      <span
        className={`btn-arrow grid place-items-center rounded-full ${onDark ? "bg-black text-white" : "bg-[var(--card)] text-[var(--fg)]"} ${WELL[size]}`}
        data-theme={onDark ? undefined : "paper"}
      >
        <Icon name="arrowRight" size={14} />
      </span>
    </>
  );
  if (props.href === undefined) {
    return (
      <button type={props.type ?? "button"} disabled={props.disabled} className={`${look} disabled:pointer-events-none disabled:opacity-60`}>
        {inner}
      </button>
    );
  }
  return (
    <a
      href={props.href}
      {...(props.join ? { "data-join": props.join, "aria-haspopup": "dialog" as const } : {})}
      {...(props.external ? { target: "_blank", rel: "noreferrer" } : {})}
      className={look}
    >
      {inner}
    </a>
  );
}

/** Small pill label that sits above a heading. `tone="ink"` is the black pill used on paper. */
export function Eyebrow({ children, tone = "ink", className = "" }: { children: ReactNode; tone?: "ink" | "card"; className?: string }) {
  const look = tone === "ink" ? "bg-black text-white border-transparent" : "bg-card text-muted border-line";
  return (
    <span className={`inline-flex items-center gap-2 rounded-full border py-[5px] pl-2.5 pr-3 ${look} ${className}`}>
      <span className="size-1.5 rounded-full bg-accent" />
      <span className="mono-label">{children}</span>
    </span>
  );
}

const LOGOS = { light: svgUri(logoLight), dark: svgUri(logoDark) };

/** Nimzo wordmark. `on="dark"` uses the light-text file. */
export function Logo({ on = "light", height = 21, className = "" }: { on?: "light" | "dark"; height?: number; className?: string }) {
  return (
    // eslint-disable-next-line @next/next/no-img-element -- small brand SVG, nothing to optimise
    <img
      src={LOGOS[on]}
      alt="Nimzo"
      height={height}
      width={Math.round((height * 81.4935) / 18.6219)}
      className={className}
    />
  );
}

/** Blueprint guides: the two vertical hairlines at 72px from the 1440 frame, the top rule and its four ticks. */
export function Guides({ rule = true }: { rule?: boolean }) {
  return (
    <div aria-hidden className="pointer-events-none absolute inset-0 hidden xl:block">
      {/* the top rule runs the full width of the section (not past it: that would scroll the page sideways) */}
      {rule && <span className="absolute inset-x-0 top-0 h-px bg-line" />}
      <div className="absolute inset-0 mx-auto max-w-[1440px]">
        <span className="absolute inset-y-0 left-[72px] w-px bg-line" />
        <span className="absolute inset-y-0 right-[72px] w-px bg-line" />
        {rule && (
          <>
            <span className="absolute left-[68px] top-0 h-px w-[9px] bg-line-strong" />
            <span className="absolute left-[72px] top-0 h-1.5 w-px bg-line-strong" />
            <span className="absolute right-[63px] top-0 h-px w-[9px] bg-line-strong" />
            <span className="absolute right-[72px] top-0 h-1.5 w-px bg-line-strong" />
          </>
        )}
      </div>
    </div>
  );
}

/** Content frame: 1200 wide inside the 1440 page, fluid below. */
export function Frame({ children, className = "" }: { children: ReactNode; className?: string }) {
  return <div className={`relative mx-auto w-full max-w-[1440px] px-5 sm:px-8 lg:px-14 xl:px-[120px] ${className}`}>{children}</div>;
}

const GROUND = {
  white: { "data-theme": "paper", look: "bg-white" },
  paper: { "data-theme": "paper", look: "bg-bg" },
  graphite: { "data-theme": "graphite", "data-sheet": "", look: "rounded-[28px] bg-bg text-fg xl:rounded-[40px]" },
} as const;

/**
 * One band of a page: its ground, the space above and below, the blueprint guides and the content frame. `first`: the
 * band under the floating nav, with the hero's space above it and no rule on top. `graphite` is the dark sheet with
 * round corners that opens to full width as it arrives.
 */
export function Section({ ground = "white", first = false, className = "", children, ...rest }: { ground?: keyof typeof GROUND; first?: boolean } & ComponentProps<"section">) {
  const { look, ...theme } = GROUND[ground];
  const space = first ? "pb-24 pt-[104px] sm:pt-[146px] xl:pb-[130px]" : "py-24 xl:py-[150px]";
  return (
    <section {...theme} className={`relative ${look} ${space} ${className}`} {...rest}>
      <Guides rule={!first && ground !== "graphite"} />
      <Frame>{children}</Frame>
    </section>
  );
}

type SectionHeadProps = {
  eyebrow: string;
  /** The heading, with its one accent in an `<em>`. */
  children: ReactNode;
  /** One or two sentences under the heading: a page's first section only. */
  lead?: ReactNode;
  /** `h1` on a page's first section. */
  as?: "h1" | "h2";
  /** The heading's id, for a section that is named by it (`aria-labelledby`). */
  id?: string;
  /** `card`: the eyebrow for a graphite section. */
  tone?: "ink" | "card";
  /** `lg`: 64px instead of 60 from 1280px, for a graphite section. */
  size?: "md" | "lg";
  className?: string;
};

/** How a section opens: the eyebrow, then its heading at 40, 52 and 60px (phone, 640px, 1280px). */
export function SectionHead({ eyebrow, children, lead, as: H = "h2", id, tone, size = "md", className = "" }: SectionHeadProps) {
  return (
    <header className={`flex flex-col gap-6 ${className}`}>
      <div data-reveal>
        <Eyebrow tone={tone}>{eyebrow}</Eyebrow>
      </div>
      <H id={id} data-split className={`display text-[40px] leading-[1.02] sm:text-[52px] ${size === "lg" ? "xl:text-[64px]" : "xl:text-[60px]"}`}>
        {children}
      </H>
      {lead && (
        <p data-reveal className="max-w-[520px] text-pretty text-[17px] leading-[1.5] text-muted sm:text-[19px]">
          {lead}
        </p>
      )}
    </header>
  );
}

/** A card's look on a white section: its own ground, 16px corners, 26px inside, no border and no shadow. Cards sit 16px apart (`gap-4`). */
export const TILE = "rounded-2xl bg-tile p-[26px]";

/**
 * A card: a title, one or two sentences under it, then what it shows (a drawing, chips, a mock-up it may crop).
 * `heading`: `h2` for cards that come right after the page's h1.
 */
export function Card({ title, body, heading: H = "h3", className = "", children, ...rest }: { title: string; body?: ReactNode; heading?: "h2" | "h3" } & Omit<ComponentProps<"article">, "title">) {
  return (
    <article data-reveal className={`relative flex flex-col gap-7 overflow-hidden ${TILE} ${className}`} {...rest}>
      <div className="flex flex-col gap-2.5">
        <H className="text-[22px] font-medium leading-[1.25] tracking-[-0.02em]">{title}</H>
        {body && <p className="text-[15px] leading-[1.5] text-muted">{body}</p>}
      </div>
      {children}
    </article>
  );
}

/**
 * The dark card that holds the product on a graphite section: a double bezel, lit from behind by orange glows. Its
 * children are the cells of a grid (`cells`: its height and columns). `glows`: where the light is, as x, y, width and
 * height in the 1106 x 430 card of the Figma file.
 */
export function StageCard({ glows, cells = "", className = "", children, ...rest }: { glows: [number, number, number, number][]; cells?: string } & ComponentProps<"article">) {
  const share = (length: number, of: number) => `${(length / of) * 100}%`;
  return (
    <article className={`rounded-[30px] border border-line bg-card p-1.5 shadow-[0_30px_60px_-30px_rgb(0_0_0/0.6)] ${className}`} {...rest}>
      <div className={`relative grid overflow-hidden rounded-[24px] bg-sunken ${cells}`}>
        {glows.map(([x, y, w, h]) => (
          <span
            key={`${x} ${y}`}
            aria-hidden
            data-card-glow
            className="pointer-events-none absolute rounded-full"
            style={{ left: share(x, 1106), top: share(y, 430), width: share(w, 1106), height: share(h, 430), background: "radial-gradient(closest-side, rgb(255 86 17 / 0.4), rgb(230 116 69 / 0))" }}
          />
        ))}
        {children}
      </div>
    </article>
  );
}

/**
 * A quiet link with the site's arrow: after the words, or before them and turned round for the way `back` to a list.
 * Like every link to a page of this site, it does not prefetch: see "Requests" in docs/agents/workflow.md.
 */
export function ArrowLink({ href, back = false, className = "", children }: { href: string; back?: boolean; className?: string; children: ReactNode }) {
  const arrow = <Icon name="arrowRight" size={14} className={`transition-transform duration-500 ease-out-soft ${back ? "rotate-180 group-hover:-translate-x-0.5" : "group-hover:translate-x-0.5"}`} />;
  return (
    <Link href={href} prefetch={false} className={`group inline-flex w-fit items-center gap-2 text-[14px] text-muted transition-colors duration-300 hover:text-fg ${className}`}>
      {back && arrow}
      {children}
      {!back && arrow}
    </Link>
  );
}
