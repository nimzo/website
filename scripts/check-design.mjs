// Design check: opens each page of PATHS and fails where it leaves what the home page is made of (its text sizes, its
// colours, one accent per heading, text inside the frame) or what every page owes its readers (headings in order,
// controls with a name and room to tap, nothing hidden until a script runs or after the Back button, a complete <head>).
// The rules and the reasons for them are in .claude/skills/nimzo-ui/SKILL.md. Add every new kind of page to PATHS.
// Run after `npm run build`:  npm run check:design
// One page, on a server that is already running:  ORIGIN=http://localhost:3000 PATHS=/pricing npm run check:design
import { launch, serve } from "./browser.mjs";

const PATHS = (process.env.PATHS ?? "/,/blog,/blog/nimzo-vs-opa,/blog/infrastructure-factory,/no-such-page").split(",");
const LANES = 4; // pages open at the same time

// The home page's text sizes and side margins, at the two widths a page is designed for.
const SMALL = [11, 12, 13, 14, 15, 16, 17, 18, 19, 20, 22];
const VIEWS = [
  { w: 1440, side: 120, sizes: [...SMALL, 34, 46, 60, 64, 76] },
  { w: 390, side: 20, sizes: [...SMALL, 28, 30, 40, 42] },
];
// Colours written by hand on the home page: the nav (links, border), the rail's nodes, the product's red in the bento.
// They are here so the check can pass, not to be used again.
const BY_HAND = ["rgb(229, 227, 225)", "rgb(52, 48, 44)", "rgb(90, 58, 44)", "rgb(239, 68, 68)", "rgb(225, 9, 9)"];

/** Runs in the page, where every finding is written down as one line. `HELPERS` is there too. */
const inspect = ({ side, sizes, byHand }) => {
  const { all, texts, report, found } = window.__design;
  const css = (e) => getComputedStyle(e);
  const main = document.querySelector("main");

  /* headings */
  const headings = all("h1, h2, h3, h4, h5, h6").filter((h) => !h.closest("dialog"));
  const h1 = headings.filter((h) => h.tagName === "H1");
  if (h1.length !== 1) found.push(`${h1.length} h1 headings on the page: it needs exactly one`);
  report("a heading level is skipped before", headings.filter((h, i) => i && h.tagName[1] - headings[i - 1].tagName[1] > 1), "Headings go down one level at a time");
  report("a page's h1 is a `display` heading, unlike", h1.filter((h) => !h.matches(".display")), "Use <SectionHead as=\"h1\">");
  report("one accent (<em>) per heading, no more and no fewer, unlike", all("main :is(h1, h2).display").filter((h) => h.querySelectorAll("em").length !== 1), "See “The orange italic accent” in docs/agents/copy.md");

  /* text */
  const size = (e) => Math.round(parseFloat(css(e).fontSize) * 10) / 10;
  report("not a text size of this site:", texts.filter((e) => !e.matches(".display em") && !sizes.includes(size(e))), "The scale is in the skill", (e) => `${size(e)}px`);
  report("not a font or a weight of this site:", texts.filter((e) => !/^"?(Geist|Geist Mono|Instrument Serif)"?(,|$)/.test(css(e).fontFamily) || !(css(e).fontWeight <= 500 || (css(e).fontWeight === "600" && e.closest("strong")))), "Geist, Geist Mono and Instrument Serif; 400 and 500 (600 only for <strong> in running text)");
  report("an arrow or a symbol typed as text:", texts.filter((e) => !e.closest(".prose-nimzo") && /[←-⇿✓✔✕✖✗✘×»«›‹▸▶●]/.test(e.textContent)), "Draw it with <Icon>");

  /* colours: the tokens are read from the stylesheet, in both themes */
  const probe = document.body.appendChild(document.createElement("i"));
  probe.style.setProperty("transition", "none", "important"); // or it is still on its way from the colour before
  const token = (value) => ((probe.style.color = ""), (probe.style.color = value), css(probe).color);
  const tokens = new Set(["rgb(255, 255, 255)", "rgb(0, 0, 0)", ...byHand]);
  const subtle = new Set();
  for (const sheet of document.styleSheets) {
    for (const rule of sheet.cssRules) {
      if (!/data-theme/.test(rule.selectorText)) continue;
      for (const name of rule.style) {
        const value = rule.style.getPropertyValue(name).trim();
        if (name.startsWith("--") && CSS.supports("color", value)) tokens.add(token(value));
        if (name === "--subtle") subtle.add(token(value));
      }
    }
  }
  probe.remove();
  const foreign = (c) => c.startsWith("rgb(") || (/^(okl|lab|lch|color)/.test(c) && !c.includes("/")) ? !tokens.has(c) : false; // see-through colours are a token at some opacity
  report("text in a colour that is not a token:", texts.filter((e) => foreign(css(e).color)), "Use a role: text-fg, text-muted, text-accent-ink…", (e) => css(e).color);
  const boxes = all("body *").filter((e) => window.__design.ours(e) && e.checkVisibility());
  report("a ground that is not a token:", boxes.filter((e) => foreign(css(e).backgroundColor)), "Use a role: bg-tile, bg-card, bg-sunken…", (e) => css(e).backgroundColor);
  report("a border that is not a token:", boxes.filter((e) => parseFloat(css(e).borderTopWidth) > 0 && css(e).borderTopStyle !== "none" && foreign(css(e).borderTopColor)), "Use border-line or border-line-strong", (e) => css(e).borderTopColor);
  report("`subtle` is too light for words a reader needs:", texts.filter((e) => subtle.has(css(e).color) && !/Mono/.test(css(e).fontFamily) && !e.closest("footer")), "Use text-muted; `subtle` is for mono labels");

  /* layout */
  const right = document.documentElement.clientWidth - side;
  report("content that is not in a section with a theme:", texts.filter((e) => main.contains(e) && !e.closest("section[data-theme]")), "Put it in a <Section>");
  const outside = (e) => e.getBoundingClientRect().left < side - 1 || e.getBoundingClientRect().right > right + 1;
  const boxed = (e) => { // in a box that scrolls or crops what is in it, on purpose
    for (let a = e.parentElement; a && !a.matches("section, main, footer"); a = a.parentElement) if (css(a).overflowX !== "visible") return true;
    return false;
  };
  report("text outside the frame:", texts.filter((e) => e.closest("main, footer") && !e.closest("[aria-hidden=true]") && outside(e) && !boxed(e)), `Text stays between ${side}px and ${right}px here: put it in a <Frame>`);

  /* controls, names, links */
  const controls = all("a[href], button, input, select, textarea").filter((e) => !e.closest("dialog") && e.checkVisibility());
  report("a control without a name:", controls.filter((e) => !(e.textContent.trim() || e.getAttribute("aria-label") || e.labels?.length || e.querySelector("img[alt]:not([alt=''])"))), "Give it words or an aria-label");
  report("an image without alt:", all("img:not([alt])"), "Describe it, or alt=\"\" when it only decorates", (e) => e.src);
  report("a region without a name:", all("[role=region]:not([aria-label]):not([aria-labelledby])"), "Point aria-labelledby at its heading");
  const missing = (e) => ["aria-labelledby", "aria-controls", "aria-describedby"].flatMap((a) => e.getAttribute(a)?.split(" ") ?? []).concat(e.matches("a[href^='#']:not([href='#'])") ? e.getAttribute("href").slice(1) : []).filter((id) => !document.getElementById(id));
  report("points at something that is not on the page:", all("[aria-labelledby], [aria-controls], [aria-describedby], a[href^='#']").filter((e) => !e.closest("dialog") && missing(e).length), "Fix the id, or link to /#section", (e) => `#${missing(e)[0]}`);
  // 24px, or as much room around the middle of a smaller one; a link inside a sentence is as tall as its line
  const inSentence = (e) => [...e.parentElement.childNodes].some((n) => n.nodeType === 3 && n.textContent.trim());
  const rects = controls.map((e) => [e, e.getBoundingClientRect()]);
  const cramped = rects.filter(([e, r]) => {
    if (Math.min(r.width, r.height) >= 24 || inSentence(e)) return false;
    const [x, y] = [r.x + r.width / 2, r.y + r.height / 2];
    return rects.some(([o, q]) => o !== e && Math.hypot(Math.max(q.left - x, 0, x - q.right), Math.max(q.top - y, 0, y - q.bottom)) < 12);
  });
  report("too small to tap, and too close to its neighbour:", cramped.map(([e]) => e), "24px each way, or that much room around it");
};

/** In the page before `inspect`: what counts as this site's own text, and how a finding is worded. */
const HELPERS = () => {
  const OWN_RULES = "[role=img], svg, pre, code, dialog, script, style, noscript"; // drawings, mock-ups, code; the form has check:layout
  const all = (s) => [...document.querySelectorAll(s)];
  const ours = (e) => !e.closest(OWN_RULES);
  const walk = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
  const nodes = [];
  while (walk.nextNode()) if (walk.currentNode.textContent.trim() && ours(walk.currentNode.parentElement)) nodes.push(walk.currentNode.parentElement);
  const texts = [...new Set(nodes)].filter((e) => e.checkVisibility());
  const found = [];
  const label = (e) => `<${e.tagName.toLowerCase()}> “${(e.textContent.trim() || e.getAttribute("aria-label") || String(e.className)).replace(/\s+/g, " ").slice(0, 36)}”`;
  const report = (what, els, fix, value) => {
    if (els.length) found.push(`${what} ${els.slice(0, 3).map((e) => (value ? `${value(e)} ` : "") + label(e)).join(", ")}${els.length > 3 ? ` and ${els.length - 3} more` : ""}. ${fix}.`);
  };
  /**
   * Text of `main` nobody can see: its opacity, or that of something around it, is 0, or it is not visible. `above`:
   * only what begins higher than this on the screen. (A page the router keeps for the Back button is not rendered.)
   */
  const unseen = (above = Infinity) =>
    [...new Set(nodes)].filter((e) => {
      if (!e.closest("main") || e.closest("[hidden], [aria-hidden=true]") || !e.checkVisibility()) return false;
      if (e.getBoundingClientRect().top >= above) return false;
      for (let a = e; a && a !== document.body; a = a.parentElement) if (getComputedStyle(a).opacity < 0.1) return true;
      return getComputedStyle(e).visibility !== "visible";
    });
  window.__design = { all, ours, texts, found, report, unseen };
};

/** The <head>, for search results and shared links. */
const head = () => {
  const { found } = window.__design;
  const meta = (n) => document.querySelector(`meta[name="${n}"], meta[property="${n}"]`)?.content ?? "";
  const home = location.pathname === "/"; // its title is longer by choice (docs/agents/seo.md)
  if (!document.title || (document.title.length > 60 && !home)) found.push(`the title has ${document.title.length} characters: 60 at most, or Google cuts it`);
  const n = meta("description").length;
  if (n < 140 || n > 160) found.push(`the description has ${n} characters: write 140 to 160`);
  if (new URL(document.querySelector("link[rel=canonical]")?.href ?? "x:/").pathname !== location.pathname) found.push("no canonical address, or not this page's: use pageMetadata()");
  if (!meta("og:image")) found.push("no share image: add an opengraph-image.tsx beside the page");
  const graph = [...document.querySelectorAll("script[type='application/ld+json']")].map((s) => s.textContent).join("");
  if (!graph) found.push("no structured data: add <JsonLd>");
  else if (!home && !graph.includes("BreadcrumbList")) found.push("no breadcrumb in the structured data: add breadcrumbLd()");
};

async function open(browser, url, options) {
  const page = await (await browser.newContext(options)).newPage();
  const response = await page.goto(url, { waitUntil: "load" });
  return { page, missing: response.status() === 404 };
}

/** The page as it stands with reduced motion, at one width. */
async function still(browser, url, { w, ...rules }) {
  const { page } = await open(browser, url, { viewport: { width: w, height: 900 }, reducedMotion: "reduce" });
  await page.waitForTimeout(700); // the page's own script has run
  await page.evaluate(HELPERS);
  await page.evaluate(inspect, { ...rules, byHand: BY_HAND });
  const found = await page.evaluate(() => {
    const { found, report, unseen } = window.__design;
    report("hidden with reduced motion:", unseen(), "Reduced motion shows the final frame, with nothing hidden");
    const moving = document.getAnimations().filter((a) => a.playState === "running").length;
    if (moving) found.push(`still moving with reduced motion: ${moving} animation${moving > 1 ? "s" : ""}. Stop loops there, and play them from a gsap.matchMedia() branch.`);
    return found;
  });
  await page.context().close();
  return found.map((f) => [f, w]);
}

/** The page as the server sends it, before any script. */
async function unscripted(browser, url) {
  const { page, missing } = await open(browser, url, { viewport: { width: 1440, height: 900 }, javaScriptEnabled: false });
  await page.evaluate(HELPERS);
  if (!missing) await page.evaluate(head);
  const found = await page.evaluate(() => {
    const { found, report, unseen } = window.__design;
    report("hidden without JavaScript:", unseen(), "The markup is the final frame; the script hides, then plays");
    // `.js` is on <html> from the first line of the page: what it hides waits for the page's script
    document.documentElement.classList.add("js");
    if (!document.querySelector("[data-choreography]")) report("hidden on the first screen until a script runs:", unseen(innerHeight), "Only the home page makes an entrance");
    return found;
  });
  await page.context().close();
  return found.map((f) => [f]);
}

/**
 * The page read to its end, left as a <Link> leaves it, and come back to with the Back button. The motion hides what has
 * not scrolled in yet: it has to put it back when the page goes away, or it is still hidden on the way back.
 */
async function comeBack(browser, url) {
  const { page, missing } = await open(browser, url, { viewport: { width: 1440, height: 900 } });
  if (missing) return page.context().close().then(() => []); // the router keeps no 404: Back loads it anew
  const arrive = async (path) => {
    for (let i = 0; i < 100; i++) {
      if ((await page.evaluate(() => location.pathname)) === path) return;
      await page.waitForTimeout(100);
    }
    throw new Error(`did not get from ${url} to ${path}`);
  };
  await page.waitForTimeout(700); // the page's own script has run
  const height = await page.evaluate(() => document.documentElement.scrollHeight);
  for (let y = 0; y < height; y += 600) {
    await page.evaluate((y) => window.scrollTo(0, y), y);
    await page.waitForTimeout(60);
  }
  await page.waitForTimeout(1200); // the last block has come in
  await page.evaluate(HELPERS);
  // a block comes in when its top passes 88% of the screen; some stay hidden by design (the stations take turns)
  await page.evaluate(() => (window.__hidden = new Set(window.__design.unseen(innerHeight * 0.85))));
  const start = new URL(url).pathname;
  const away = start === "/blog" ? "/" : "/blog";
  await page.evaluate((path) => window.next.router.push(path), away);
  await arrive(away);
  // Back is pressed far down the other page: this one starts its script there, before the browser restores its place,
  // and leaves alone whatever it finds above the screen.
  await page.evaluate(() => {
    document.body.style.paddingBottom = "30000px";
    window.scrollTo(0, 30000);
  });
  await page.waitForTimeout(800);
  await page.evaluate(() => history.back());
  await arrive(start);
  await page.waitForTimeout(1500);
  await page.evaluate(HELPERS);
  const found = await page.evaluate(() => {
    const { found, report, unseen } = window.__design;
    report("hidden after leaving the page and coming back:", unseen(innerHeight * 0.85).filter((e) => !window.__hidden.has(e)), "What hides it must show it again when it stops: see revealOnScroll in PageMotion.tsx");
    return found;
  });
  await page.context().close();
  return found.map((f) => [f]);
}

/** The findings of a page's four visits, each once: at both widths, or with the one width it was seen at. */
function lines(found) {
  const seen = new Map();
  for (const [f, w] of found) seen.set(f, [...(seen.get(f) ?? []), ...(w ? [w] : [])]);
  return [...seen].map(([f, at]) => (at.length === 1 ? `at ${at[0]}px, ${f}` : f));
}

let failures = 0;
try {
  const [origin, browser] = await Promise.all([process.env.ORIGIN ?? serve(Number(process.env.PORT ?? 4568)), launch()]);
  const results = Object.fromEntries(PATHS.map((p) => [p, []]));
  const runs = PATHS.flatMap((p) => [[p, () => comeBack(browser, origin + p)], ...VIEWS.map((v) => [p, () => still(browser, origin + p, v)]), [p, () => unscripted(browser, origin + p)]]);
  await Promise.all(
    Array.from({ length: LANES }, async () => {
      for (let run = runs.shift(); run; run = runs.shift()) results[run[0]].push(...(await run[1]()));
    }),
  );
  await browser.close();
  for (const [path, found] of Object.entries(results)) {
    failures += found.length;
    console.log(found.length ? `FAIL ${path}\n${lines(found).map((f) => `     - ${f}`).join("\n")}` : `ok   ${path}`);
  }
} catch (e) {
  failures++;
  console.error(e.message);
}
process.exit(failures ? 1 : 0);
