// The wait list form: its questions, and the check the browser and the server both run on the answers.
// The choices below are also the options of the matching columns in the Notion database (see
// docs/agents/workflow.md): a choice renamed here shows up there as a new option. A comma in a choice is refused there.

export const ROLES = [
  "Platform or DevOps lead",
  "Platform or DevOps engineer",
  "Cloud architect",
  "Developer",
  "Engineering leadership",
  "Security or compliance",
  "Other",
] as const;

export const DEVELOPERS = ["Fewer than 50", "50 to 199", "200 to 499", "500 or more"] as const;

export const INDUSTRIES = [
  "Software and SaaS",
  "Financial services",
  "Healthcare and life sciences",
  "Retail and e-commerce",
  "Manufacturing",
  "Energy and utilities",
  "Telecom and media",
  "Public sector",
  "Consulting and IT services",
  "Other",
] as const;

export const IAC = ["Terraform", "OpenTofu", "Terraform and OpenTofu", "Another tool", "None yet"] as const;

/** The one question that takes several answers: the form shows these as boxes to tick. */
export const CLOUDS = ["AWS", "Azure", "Google Cloud", "Other"] as const;

export const HEARD = [
  "Search engine",
  "AI assistant",
  "LinkedIn",
  "Another social network",
  "Article or newsletter",
  "Conference or meetup",
  "Colleague or friend",
  "Brainboard",
  "The Nimzo team",
  "Other",
] as const;

/** The "Join the wait list" buttons, by where they sit. The one that opened the form is saved with the sign-up. */
export const BUTTONS = { nav: "Nav", hero: "Hero", closing: "Closing card", article: "Article" } as const;
export type JoinFrom = keyof typeof BUTTONS;

/** The form's eight questions, in its order. Every one is required; `cloud` holds one or more. */
export type Answers = {
  name: string;
  email: string;
  role: (typeof ROLES)[number];
  developers: (typeof DEVELOPERS)[number];
  industry: (typeof INDUSTRIES)[number];
  iac: (typeof IAC)[number];
  cloud: (typeof CLOUDS)[number][];
  heard: (typeof HEARD)[number];
};

export type FieldErrors = Partial<Record<keyof Answers, string>>;

/**
 * What the browser adds when the form is sent (src/components/waitlist/visit.ts collects it). Nothing here is stored
 * on the visitor's device, and nothing is sent unless they send the form. The server treats every part as untrusted.
 */
export type Visit = {
  /** The page the form was sent from, the first page of the visit with its query string, and what led to it. */
  page: string;
  landing: string;
  referrer: string;
  secondsOnSite: number;
  secondsInForm: number;
  screen: [width: number, height: number];
  viewport: [width: number, height: number];
  pixelRatio: number;
  timeZone: string;
  languages: string[];
  touchPoints: number;
  /** Chromium browsers only: the operating system's real version, the processor and, on phones, the model. */
  platformVersion?: string;
  architecture?: string;
  bitness?: string;
  model?: string;
};

/** What the form posts to /api/waitlist. `fax` is a field people never see; a script that fills it is not saved. */
export type JoinRequest = { answers: Record<string, string | string[]>; button: JoinFrom; fax: string; visit: Visit };

const line = (v: unknown, max: number) => (typeof v === "string" ? v.replace(/\s+/g, " ").trim().slice(0, max) : "");
const choice = <T extends string>(v: unknown, from: readonly T[]) => from.find((o) => o === v);
/** For a question that takes several answers: the ones sent that are on its list, each once, in the list's order. */
const choices = <T extends string>(v: unknown, from: readonly T[]) => from.filter((o) => (Array.isArray(v) ? v : [v]).includes(o));

/** Cleans the answers and says what is missing. The server runs this again: it never trusts the browser's check. */
export function checkAnswers(raw: Record<string, unknown>): { ok: true; answers: Answers } | { ok: false; errors: FieldErrors } {
  const name = line(raw.name, 100);
  const email = line(raw.email, 200).toLowerCase(); // 200 characters is the longest address a Notion email column takes
  const role = choice(raw.role, ROLES);
  const developers = choice(raw.developers, DEVELOPERS);
  const industry = choice(raw.industry, INDUSTRIES);
  const iac = choice(raw.iac, IAC);
  const cloud = choices(raw.cloud, CLOUDS);
  const heard = choice(raw.heard, HEARD);

  // In the form's order: the first field listed here is the one the form moves the focus to.
  const errors: FieldErrors = {};
  if (name.length < 2) errors.name = "Enter your name.";
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) errors.email = "Enter an email address, like ada@example.com.";
  if (!role) errors.role = "Choose your role.";
  if (!developers) errors.developers = "Choose the number of developers.";
  if (!industry) errors.industry = "Choose your industry.";
  if (!iac) errors.iac = "Choose your IaC tool.";
  if (!cloud.length) errors.cloud = "Choose at least one cloud.";
  if (!heard) errors.heard = "Choose how you heard about Nimzo.";
  if (Object.keys(errors).length || !role || !developers || !industry || !iac || !heard) return { ok: false, errors };

  return { ok: true, answers: { name, email, role, developers, industry, iac, cloud, heard } };
}
