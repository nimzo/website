import "server-only";
import { appendFile, mkdir } from "node:fs/promises";
import path from "node:path";
import type { Device } from "@/lib/device";
import type { Answers } from "@/lib/waitlist";

/** One sign-up: the visitor's answers, and what the site recorded with them (docs/agents/workflow.md lists it all). */
export type Signup = {
  signedUp: string;
  answers: Answers;
  visit: {
    button: string;
    page: string;
    landing: string;
    referrer: string;
    utm: Record<"source" | "medium" | "campaign" | "term" | "content", string>;
    secondsOnSite: number | null;
    secondsInForm: number | null;
  };
  /** From the request: the address it came from, and where the host places that address. */
  connection: { ip: string; country: string; countryCode: string; region: string; city: string; timeZone: string };
  device: {
    kind: Device["device"];
    os: string;
    browser: string;
    architecture: string;
    model: string;
    screen: string;
    viewport: string;
    timeZone: string;
    languages: string[];
    userAgent: string;
  };
};

// Sign-ups go to a Notion database, through a Notion integration that can only insert rows (it cannot read the list).
// The two variables are set in Vercel; WAITLIST_NOTION_API only exists so a test can point this at a stand-in server.
const notion = () => {
  const token = process.env.WAITLIST_NOTION_TOKEN;
  const source = process.env.WAITLIST_NOTION_DATA_SOURCE;
  return token && source ? { token, source } : null;
};
const API = process.env.WAITLIST_NOTION_API ?? "https://api.notion.com";
// 2025-09-03 is the version that addresses a database by its data source; newer versions are not needed here.
const VERSION = "2025-09-03";

/**
 * Whether a sign-up has somewhere to go: the Notion database when its two variables are set, a local file on a
 * developer's machine. On Vercel without the variables the form stays off and the buttons keep their old targets,
 * so the site never shows a form it cannot save.
 */
export const waitlistOpen = () => notion() !== null || !process.env.VERCEL;

const text = (s: string) => ({ rich_text: s ? [{ text: { content: s.slice(0, 2000) } }] : [] });
const pick = (s: string | undefined) => (s ? { select: { name: s } } : undefined);
const pickAll = (all: readonly string[]) => ({ multi_select: all.map((name) => ({ name })) });

/** The row's columns, by the names they have in the Notion database. */
function columns({ answers: a, visit: v, connection: c, device: d }: Signup) {
  const all = {
    Name: { title: [{ text: { content: a.name } }] },
    Email: { email: a.email },
    Role: pick(a.role),
    Developers: pick(a.developers),
    Industry: pick(a.industry),
    "Infrastructure as code": pick(a.iac),
    "Cloud provider": pickAll(a.cloud),
    "How you heard about Nimzo": pick(a.heard),
    Button: pick(v.button),
    Page: text(v.page),
    "Landing page": text(v.landing),
    Referrer: text(v.referrer),
    "UTM source": text(v.utm.source),
    "UTM medium": text(v.utm.medium),
    "UTM campaign": text(v.utm.campaign),
    "IP address": text(c.ip),
    Country: text(c.country),
    City: text([c.city, c.region].filter(Boolean).join(", ")),
    Device: pick(d.kind),
    "Operating system": text(d.os),
    Browser: text(d.browser),
    Screen: text(d.screen),
    "Time zone": text(d.timeZone),
    Language: text(d.languages[0] ?? ""),
    "User agent": text(d.userAgent),
  };
  return Object.fromEntries(Object.entries(all).filter(([, value]) => value !== undefined));
}

/** The whole record as JSON, inside the row's page. Split between lines: one piece of Notion text holds 2,000 characters. */
function record(signup: Signup) {
  const pieces = [""];
  for (const l of JSON.stringify(signup, null, 2).split("\n")) {
    if (pieces[pieces.length - 1].length + l.length > 1800) pieces.push("");
    pieces[pieces.length - 1] += `${l}\n`;
  }
  return [{ type: "code", code: { language: "json", rich_text: pieces.map((content) => ({ text: { content } })) } }];
}

const pause = (ms: number) => new Promise((r) => setTimeout(r, ms));

/** Adds a page to the database. One more try when Notion is busy or unreachable; never on an answer that would not change. */
async function addPage(properties: object, children: object, { token, source }: { token: string; source: string }) {
  for (let attempt = 1; ; attempt++) {
    const res = await fetch(`${API}/v1/pages`, {
      method: "POST",
      headers: { authorization: `Bearer ${token}`, "content-type": "application/json", "notion-version": VERSION },
      body: JSON.stringify({ parent: { type: "data_source_id", data_source_id: source }, properties, children }),
      cache: "no-store",
      signal: AbortSignal.timeout(6000),
    }).catch((error: unknown) => {
      if (attempt > 1) throw error;
      return null;
    });
    if (res && res.status !== 429 && res.status < 500) return res;
    if (attempt > 1) return res!;
    await pause(res?.status === 429 ? Math.min(Number(res.headers.get("retry-after")) || 1, 3) * 1000 : 400);
  }
}

/** Notion's reason for a refusal, for the server log. Its messages can quote the value they refused: that part is cut. */
async function reason(res: Response) {
  const body = (await res.json().catch(() => null)) as { code?: string; message?: string } | null;
  return `${res.status} ${body?.code ?? ""}: ${(body?.message ?? "").split(" instead was")[0].slice(0, 200)}`;
}

async function saveToNotion(signup: Signup, to: { token: string; source: string }) {
  let res = await addPage(columns(signup), record(signup), to);
  if (res.status === 400) {
    // A column was renamed, removed or retyped in Notion. Keep the sign-up anyway: the name as the row's title
    // ("title" is that column's id whatever it is called) and the full record in its page.
    console.error(`wait list: Notion refused the columns, so the row has its record only. ${await reason(res)}`);
    res = await addPage({ title: { title: [{ text: { content: signup.answers.name } }] } }, record(signup), to);
  }
  if (!res.ok) throw new Error(`Notion answered ${await reason(res)}`);
}

/** On a developer's machine: one line of JSON per sign-up in .data/waitlist.jsonl (not committed). */
async function saveToFile(signup: Signup) {
  const dir = path.join(process.cwd(), ".data");
  await mkdir(dir, { recursive: true });
  await appendFile(path.join(dir, "waitlist.jsonl"), `${JSON.stringify(signup)}\n`);
}

/** Saves a sign-up, or throws: the visitor is told it was not saved rather than thanked for nothing. */
export async function saveSignup(signup: Signup) {
  const to = notion();
  if (to) return saveToNotion(signup, to);
  if (!process.env.VERCEL) return saveToFile(signup);
  throw new Error("the wait list has nowhere to save: set WAITLIST_NOTION_TOKEN and WAITLIST_NOTION_DATA_SOURCE");
}
