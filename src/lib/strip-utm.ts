// Takes the utm_* tags out of the address bar once the analytics have read them; other parameters and the #anchor stay
// exactly as they were. Inlined in the <head> by layout.tsx, after the analytics scripts.
//
// When it is safe: Plausible and Vercel both read the address as their script runs, and the window's load event waits
// for both scripts (or for their failure, when a blocker stops them). In a tab opened in the background, Plausible holds
// its pageview until the tab is first shown. It listens for that before we do, so it goes first.
//
// replaceState gets null, as in SmoothScroll: Next.js then adds its own state and takes note of the new address.
// Neither analytics script treats replaceState as a pageview.
function stripUtm() {
  const strip = () => {
    if (document.visibilityState !== "visible") return;
    document.removeEventListener("visibilitychange", strip);
    const params = location.search.slice(1).split("&");
    const kept = params.filter((p) => !/^utm_/i.test(p));
    if (kept.length === params.length) return;
    history.replaceState(null, "", location.pathname + (kept.length ? "?" + kept.join("&") : "") + location.hash);
  };
  window.addEventListener("load", () => {
    document.addEventListener("visibilitychange", strip);
    strip();
  });
}

export const STRIP_UTM_SCRIPT = `(${stripUtm})()`;
