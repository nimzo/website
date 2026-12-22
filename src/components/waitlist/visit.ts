import type { Visit } from "@/lib/waitlist";

// The first page of this visit and the address that led to it, noted when the site's script loads and kept in memory
// only: nothing is written to the visitor's device, and it leaves the browser only if they send the waitlist form.
// It survives moving between pages of the site (they do not reload) and is gone when the tab reloads or closes.
// The landing address is the one the page was requested with: the utm_* tags leave the address bar after the page loads
// (src/lib/strip-utm.ts), possibly before this runs.
const landing = () => {
  const { pathname, search } = new URL(performance.getEntriesByType("navigation")[0]?.name ?? location.href);
  return pathname + search;
};
const first = typeof window === "undefined" ? null : { landing: landing(), referrer: document.referrer, at: Date.now() };

type UAData = { getHighEntropyValues?: (hints: string[]) => Promise<Record<string, string | undefined>> };

/** What the browser says about the visit and the device, read when the form is sent. `opened` is when the form opened. */
export async function visitDetails(opened: number): Promise<Visit> {
  // Chromium only. A browser may take its time or refuse: the form does not wait more than half a second for it.
  const uaData = (navigator as Navigator & { userAgentData?: UAData }).userAgentData;
  const more = await Promise.race([
    uaData?.getHighEntropyValues?.(["platformVersion", "architecture", "bitness", "model"]).catch(() => null),
    new Promise<null>((resolve) => setTimeout(resolve, 500, null)),
  ]);
  const now = Date.now();
  return {
    page: location.pathname,
    landing: first?.landing ?? "",
    referrer: first?.referrer ?? "",
    secondsOnSite: first ? (now - first.at) / 1000 : 0,
    secondsInForm: (now - opened) / 1000,
    screen: [screen.width, screen.height],
    viewport: [window.innerWidth, window.innerHeight],
    pixelRatio: window.devicePixelRatio,
    timeZone: Intl.DateTimeFormat().resolvedOptions().timeZone,
    languages: [...navigator.languages],
    touchPoints: navigator.maxTouchPoints,
    platformVersion: more?.platformVersion,
    architecture: more?.architecture,
    bitness: more?.bitness,
    model: more?.model,
  };
}
