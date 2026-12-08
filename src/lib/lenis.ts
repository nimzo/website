import type Lenis from "lenis";

/** The page's one Lenis instance (set by SmoothScroll), so scroll-locked scenes can drive and pause it. */
let instance: Lenis | null = null;

export const setLenis = (l: Lenis | null) => {
  instance = l;
};

export const getLenis = () => instance;
