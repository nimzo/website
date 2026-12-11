// Reads a browser's own description of itself (the User-Agent header and, in Chromium browsers, the "client hints")
// into three plain facts for the wait list: the kind of device, its operating system and the browser.
// A browser never says whether a computer is a laptop or a desktop, nor its make or model; phones may give a model.

/** What a Chromium browser adds to its User-Agent, when asked. Every part is optional: Safari and Firefox send none. */
export type Hints = {
  platform?: string;
  platformVersion?: string;
  mobile?: boolean;
  /** Browser names and major versions, e.g. `[{ brand: "Google Chrome", version: "131" }]`. */
  brands?: { brand: string; version: string }[];
  /** More than one touch point on a "Macintosh" is an iPad: its browser asks for desktop pages. */
  touchPoints?: number;
};

export type Device = { device: "Computer" | "Phone" | "Tablet" | "Unknown"; os: string; browser: string };

const BRAND_NAMES: Record<string, string> = { "Google Chrome": "Chrome", "Microsoft Edge": "Edge" };

/** `sec-ch-ua: "Chromium";v="131", "Google Chrome";v="131", "Not_A Brand";v="24"` as a list. */
export function parseBrands(header: string | null | undefined): { brand: string; version: string }[] {
  return [...(header ?? "").matchAll(/"([^"]*)";\s*v="([^"]*)"/g)].map((m) => ({ brand: m[1], version: m[2] }));
}

function browserOf(ua: string, brands: Hints["brands"]): string {
  // The browser's real name is in its brand list (Brave, Opera, Vivaldi and others say "Chrome" in the User-Agent).
  // Chromium is the engine, and the "Not A Brand" entry is a decoy browsers add on purpose.
  const own = brands?.find((b) => b.brand && b.brand !== "Chromium" && !/not.{0,3}a.{0,3}brand/i.test(b.brand));
  if (own) return `${BRAND_NAMES[own.brand] ?? own.brand} ${own.version.split(".")[0]}`.trim();
  const tests: [RegExp, string][] = [
    [/HeadlessChrome\/(\d+)/, "Headless Chrome"], // a script, not a person
    [/Edg(?:e|A|iOS)?\/(\d+)/, "Edge"],
    [/OPR\/(\d+)/, "Opera"],
    [/SamsungBrowser\/(\d+)/, "Samsung Internet"],
    [/(?:Firefox|FxiOS)\/(\d+)/, "Firefox"],
    [/(?:Chrome|CriOS)\/(\d+)/, "Chrome"],
    [/Version\/(\d+)(?:\.\d+)*.*Safari\//, "Safari"],
  ];
  for (const [re, name] of tests) {
    const m = ua.match(re);
    if (m) return `${name} ${m[1]}`;
  }
  return "Unknown";
}

function osOf(ua: string, h: Hints, iPad: boolean): string {
  const major = Number(h.platformVersion?.split(".")[0]);
  const version = h.platformVersion?.split(".").slice(0, 2).join(".").replace(/\.0$/, "");
  // Client hints first: the User-Agent's own version is frozen on macOS (10.15.7), Windows (10.0) and Android (10).
  if (h.platform === "Windows" && !Number.isNaN(major)) return major >= 13 ? "Windows 11" : major > 0 ? "Windows 10" : "Windows 8.1 or older";
  if (h.platform === "macOS") return version ? `macOS ${version}` : "macOS";
  if (h.platform === "Android") return version ? `Android ${version}` : "Android";
  if (h.platform === "Chrome OS" || h.platform === "Chromium OS") return "ChromeOS";
  if (h.platform === "Linux") return "Linux";

  const ios = ua.match(/(?:iPhone|CPU) OS (\d+)_(\d+)/);
  if (/iPhone|iPod/.test(ua)) return ios ? `iOS ${ios[1]}.${ios[2]}` : "iOS";
  if (iPad) return /iPad/.test(ua) && ios ? `iPadOS ${ios[1]}.${ios[2]}` : "iPadOS";
  if (/Windows NT 10/.test(ua)) return "Windows 10 or 11";
  if (/Windows/.test(ua)) return "Windows 8.1 or older";
  const mac = ua.match(/Mac OS X (\d+)[_.](\d+)/);
  if (mac) return mac[1] === "10" && mac[2] === "15" ? "macOS" : `macOS ${mac[1]}.${mac[2]}`;
  const android = ua.match(/Android (\d+(?:\.\d+)?)(;\s*K\))?/);
  if (android) return android[2] ? "Android" : `Android ${android[1]}`;
  if (/CrOS/.test(ua)) return "ChromeOS";
  if (/Linux/.test(ua)) return "Linux";
  return "Unknown";
}

export function describeDevice(userAgent: string | null | undefined, hints: Hints = {}): Device {
  const ua = userAgent ?? "";
  const iPad = /iPad/.test(ua) || (/Macintosh/.test(ua) && (hints.touchPoints ?? 0) > 1);
  const phone = hints.mobile === true || /iPhone|iPod/.test(ua) || /Android.*Mobile|Mobile.*Firefox/.test(ua);
  const tablet = iPad || (/Android/.test(ua) && !phone);
  const computer = /Windows|Macintosh|Linux|CrOS/.test(ua) || ["Windows", "macOS", "Linux", "Chrome OS", "Chromium OS"].includes(hints.platform ?? "");
  return {
    device: tablet ? "Tablet" : phone ? "Phone" : computer ? "Computer" : "Unknown",
    os: osOf(ua, hints, iPad),
    browser: browserOf(ua, hints.brands),
  };
}
