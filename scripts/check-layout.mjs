// Layout check: builds nothing, starts the production server, then scrolls the whole page at a range of widths and
// fails if the page can scroll sideways anywhere, or if the page throws errors. Also runs once with reduced motion.
// Run after `npm run build`:  npm run check:layout
// Needs Google Chrome installed (or run `npx playwright install chromium` once).
import { spawn } from "node:child_process";
import { chromium } from "playwright-core";

const PORT = Number(process.env.PORT ?? 4567);
const URL = `http://localhost:${PORT}`;
const WIDTHS = [320, 375, 390, 430, 600, 768, 820, 1024, 1180, 1280, 1366, 1440, 1600, 1920];

const server = spawn("npx", ["next", "start", "-p", String(PORT)], { stdio: "ignore" });
const stop = () => server.kill("SIGTERM");
process.on("exit", stop);

async function waitForServer() {
  for (let i = 0; i < 60; i++) {
    try {
      const res = await fetch(URL);
      if (res.ok) return;
    } catch {}
    await new Promise((r) => setTimeout(r, 500));
  }
  throw new Error(`server did not start on ${URL}`);
}

async function launch() {
  try {
    return await chromium.launch({ channel: "chrome" });
  } catch {
    return await chromium.launch(); // a Playwright-installed Chromium
  }
}

/** Scrolls the page top to bottom and returns the widest the page got, plus anything sticking out past the viewport. */
async function scan(page) {
  const height = await page.evaluate(() => document.documentElement.scrollHeight);
  let worst = null;
  for (let y = 0; y < height; y += 400) {
    await page.evaluate((y) => window.scrollTo(0, y), y);
    await page.waitForTimeout(80);
    const r = await page.evaluate(() => {
      const vw = document.documentElement.clientWidth;
      const sw = document.documentElement.scrollWidth;
      if (sw <= vw) return null;
      const out = [];
      for (const el of document.querySelectorAll("body *")) {
        const b = el.getBoundingClientRect();
        if (b.width && b.right > vw + 1) out.push(`${el.tagName.toLowerCase()}.${String(el.className?.baseVal ?? el.className).slice(0, 80)}`);
        if (out.length > 4) break;
      }
      return { sw, vw, out };
    });
    if (r && (!worst || r.sw > worst.sw)) worst = { ...r, y };
  }
  return worst;
}

let failures = 0;
try {
  await waitForServer();
  const browser = await launch();
  const runs = [...WIDTHS.map((w) => ({ w, reduced: false })), { w: 1440, reduced: true }, { w: 390, reduced: true }];
  for (const { w, reduced } of runs) {
    const ctx = await browser.newContext({ viewport: { width: w, height: 900 }, reducedMotion: reduced ? "reduce" : "no-preference" });
    const page = await ctx.newPage();
    const errors = [];
    page.on("pageerror", (e) => errors.push(e.message));
    page.on("console", (m) => m.type() === "error" && errors.push(m.text()));
    await page.goto(URL, { waitUntil: "networkidle" });
    await page.waitForTimeout(500);
    const worst = await scan(page);
    const label = `${w}px${reduced ? " reduced motion" : ""}`;
    if (worst) {
      failures++;
      console.log(`FAIL ${label}: page is ${worst.sw}px wide in a ${worst.vw}px viewport (at scroll ${worst.y}). Sticking out: ${worst.out.join(" | ")}`);
    }
    if (errors.length) {
      failures++;
      console.log(`FAIL ${label}: page errors: ${errors.slice(0, 3).join(" | ")}`);
    }
    if (!worst && !errors.length) console.log(`ok   ${label}`);
    await ctx.close();
  }
  await browser.close();
} catch (e) {
  failures++;
  console.error(e.message);
} finally {
  stop();
}
process.exit(failures ? 1 : 0);
