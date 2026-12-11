import type { ReactNode } from "react";
import { Icon } from "./Icon";

/** `onDark`: white label and a black arrow well with a white arrow (the nav and the hero). */
type Look = { children: ReactNode; size?: "sm" | "md" | "lg"; className?: string; onDark?: boolean };
/** `join`: the link opens the wait list form (use `JoinButton`, which sets it); its value is the button's place. */
export type LinkButtonProps = Look & { href: string; external?: boolean; join?: string };
/** Without `href` it is a real button: the wait list form's submit. */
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

/** Nimzo wordmark. `on="dark"` uses the light-text file. */
export function Logo({ on = "light", height = 21, className = "" }: { on?: "light" | "dark"; height?: number; className?: string }) {
  return (
    // eslint-disable-next-line @next/next/no-img-element -- small brand SVG, nothing to optimise
    <img
      src={on === "dark" ? "/brand/nimzo-logo-dark.svg" : "/brand/nimzo-logo-light.svg"}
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
