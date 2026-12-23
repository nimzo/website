import { ILLOS, type IlloName, type IlloPath } from "./data";

const INK: Record<string, string> = {
  edge: "var(--illo-edge)",
  line: "var(--illo-line)",
  detail: "var(--illo-detail)",
  accent: "var(--accent)",
  pass: "var(--pass)",
  block: "var(--block)",
};
const FILL: Record<string, string> = {
  a: "var(--illo-a)",
  b: "var(--illo-b)",
  c: "var(--illo-c)",
  plate: "var(--illo-plate)",
  accTop: "var(--illo-acc-top)",
  accSide: "var(--illo-acc-side)",
  hole: "var(--illo-hole)",
  track: "var(--illo-track)",
  check: "var(--illo-check)",
  block: "var(--block)",
};

/** Draws generated path tuples in the page theme. */
export function IlloPaths({ paths }: { paths: readonly IlloPath[] }) {
  return paths.map(([ink, w, fill, op, glow, p], i) => {
    const acc = ink === "accent" || fill === "accTop" || fill === "accSide";
    return (
      <path
        key={i}
        d={p}
        fill={fill ? FILL[fill] : "none"}
        stroke={ink ? INK[ink] : "none"}
        strokeWidth={ink ? w : undefined}
        strokeLinejoin="round"
        strokeLinecap="round"
        opacity={op < 1 ? op : undefined}
        className={[acc ? "acc" : "", glow ? "glow" : ""].join(" ").trim() || undefined}
      />
    );
  });
}

type Props = {
  name: IlloName;
  /** Drawn width in px; height follows the frame. */
  width: number;
  className?: string;
  /** The orange part hovers in place (only for drawings whose orange part floats free). */
  float?: boolean;
};

/** Isometric line drawing in the page theme. Same geometry as the Illo/* components in Figma. */
export function Illo({ name, width, className, float }: Props) {
  const d = ILLOS[name];
  const height = Math.round((width * d.h) / d.w);
  return (
    <svg
      viewBox={d.viewBox}
      width={width}
      height={height}
      className={`illo ${className ?? ""}`}
      data-illo={name}
      data-float={float ? "" : undefined}
      aria-hidden="true"
      focusable="false"
      style={{ overflow: "visible" }}
    >
      <IlloPaths paths={d.paths} />
    </svg>
  );
}
