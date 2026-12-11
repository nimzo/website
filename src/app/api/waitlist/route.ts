import { describeDevice, parseBrands } from "@/lib/device";
import { BUTTONS, checkAnswers, type JoinFrom } from "@/lib/waitlist";
import { saveSignup, type Signup } from "@/lib/waitlist-store";

// The wait list form posts here (src/components/waitlist/WaitlistDialog.tsx). The answers are checked again, the
// request adds what the visitor's connection and browser say about them, and the sign-up is saved. What is recorded,
// and why the form says so, is in docs/agents/workflow.md.

const FAILED = "We could not save your details. Please try again.";
const BUSY = "Too many sign-ups from this network. Please try again in a few minutes.";

const reply = (status: number, body: object) => Response.json(body, { status, headers: { "cache-control": "no-store" } });

/** A value the browser sent: untrusted, so one line, no control characters, capped. */
const str = (v: unknown, max = 200) => (typeof v === "string" ? v.replace(/\p{Cc}+/gu, " ").trim().slice(0, max) : "");
const num = (v: unknown, max: number) => (typeof v === "number" && Number.isFinite(v) && v >= 0 ? Math.min(Math.round(v), max) : null);
const size = (v: unknown) => {
  const [w, h] = Array.isArray(v) ? v.map((n) => num(n, 20000)) : [];
  return w && h ? `${w} × ${h}` : "";
};

// Five sign-ups per address every ten minutes. The count lives in this server instance only, so it slows one sender
// down without being a guarantee; a flood is a job for the host's firewall.
const WINDOW = 10 * 60_000;
const LIMIT = 5;
const recent = new Map<string, number[]>();
function tooMany(ip: string) {
  const now = Date.now();
  const times = (recent.get(ip) ?? []).filter((t) => now - t < WINDOW);
  const over = times.length >= LIMIT;
  if (!over) times.push(now);
  recent.set(ip, times);
  if (recent.size > 5000) for (const [key, list] of recent) if (list.every((t) => now - t >= WINDOW)) recent.delete(key);
  return over;
}

const countryName = new Intl.DisplayNames(["en"], { type: "region" });
const decoded = (v: string | null) => {
  try {
    return decodeURIComponent(v ?? "");
  } catch {
    return v ?? "";
  }
};

export async function POST(request: Request) {
  const h = request.headers;

  // Only this site's own pages may post here, so a form on another site cannot sign people up.
  const origin = h.get("origin");
  const host = h.get("x-forwarded-host") ?? h.get("host");
  if (!origin || !URL.canParse(origin) || new URL(origin).host !== host) return reply(403, { ok: false, message: FAILED });
  if (!h.get("content-type")?.startsWith("application/json")) return reply(415, { ok: false, message: FAILED });

  const raw = await request.text();
  let body: Record<string, unknown> | null = null;
  try {
    if (raw.length <= 16_000) body = JSON.parse(raw);
  } catch {}
  if (!body || typeof body !== "object") return reply(400, { ok: false, message: FAILED });

  // A field people never see was filled in: a script. It gets a person's answer and nothing is saved.
  if (str(body.fax)) return reply(200, { ok: true });

  const checked = checkAnswers((body.answers ?? {}) as Record<string, unknown>);
  if (!checked.ok) return reply(400, { ok: false, errors: checked.errors });

  // On Vercel the first address in x-forwarded-for is the visitor's, set by the platform (a client cannot forge it).
  const ip = str((h.get("x-forwarded-for") ?? "").split(",")[0], 60) || str(h.get("x-real-ip"), 60);
  if (tooMany(ip || "unknown")) return reply(429, { ok: false, message: BUSY });

  const v = (body.visit && typeof body.visit === "object" ? body.visit : {}) as Record<string, unknown>;
  const landing = str(v.landing, 500);
  const query = new URLSearchParams(landing.includes("?") ? landing.slice(landing.indexOf("?") + 1) : "");
  const utm = (key: string) => str(query.get(`utm_${key}`), 100);

  const userAgent = str(h.get("user-agent"), 500);
  const { device: kind, os, browser } = describeDevice(userAgent, {
    platform: str(h.get("sec-ch-ua-platform"), 40).replace(/"/g, "") || undefined,
    platformVersion: str(v.platformVersion, 20) || undefined,
    mobile: h.has("sec-ch-ua-mobile") ? h.get("sec-ch-ua-mobile") === "?1" : undefined,
    brands: parseBrands(str(h.get("sec-ch-ua"), 300)),
    touchPoints: num(v.touchPoints, 20) ?? undefined,
  });
  const languages = Array.isArray(v.languages) ? v.languages.slice(0, 6).map((l) => str(l, 20)).filter(Boolean) : [];
  const pixelRatio = typeof v.pixelRatio === "number" && v.pixelRatio > 0 && v.pixelRatio < 10 ? Math.round(v.pixelRatio * 100) / 100 : null;
  const country = str(h.get("x-vercel-ip-country"), 2).toUpperCase();
  const code = /^[A-Z]{2}$/.test(country) ? country : "";

  const signup: Signup = {
    signedUp: new Date().toISOString(),
    answers: checked.answers,
    visit: {
      button: typeof body.button === "string" && Object.hasOwn(BUTTONS, body.button) ? BUTTONS[body.button as JoinFrom] : "",
      page: str(v.page, 300),
      landing,
      referrer: str(v.referrer, 500),
      utm: { source: utm("source"), medium: utm("medium"), campaign: utm("campaign"), term: utm("term"), content: utm("content") },
      secondsOnSite: num(v.secondsOnSite, 604_800),
      secondsInForm: num(v.secondsInForm, 604_800),
    },
    connection: {
      ip,
      country: code && (countryName.of(code) ?? code),
      countryCode: code,
      region: str(h.get("x-vercel-ip-country-region"), 10),
      city: str(decoded(h.get("x-vercel-ip-city")), 100),
      timeZone: str(h.get("x-vercel-ip-timezone"), 60),
    },
    device: {
      kind,
      os,
      browser,
      architecture: [str(v.architecture, 20), str(v.bitness, 4) && `${str(v.bitness, 4)}-bit`].filter(Boolean).join(" "),
      model: str(v.model, 80),
      screen: [size(v.screen), pixelRatio && pixelRatio !== 1 ? `@${pixelRatio}x` : ""].filter(Boolean).join(" "),
      viewport: size(v.viewport),
      timeZone: str(v.timeZone, 60),
      languages: languages.length ? languages : str(h.get("accept-language"), 100).split(",").map((l) => l.split(";")[0].trim()).filter(Boolean),
      userAgent,
    },
  };

  try {
    await saveSignup(signup);
  } catch (error) {
    console.error("wait list: a sign-up was not saved.", error instanceof Error ? error.message : error);
    return reply(502, { ok: false, message: FAILED });
  }
  return reply(200, { ok: true });
}
