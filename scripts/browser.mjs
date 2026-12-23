// What check-layout.mjs and check-design.mjs share: the production build, served, and a browser to look at it.
import { spawn } from "node:child_process";
import { cpus } from "node:os";
import { fileURLToPath } from "node:url";
import { chromium } from "playwright-core";

/** Serves the last `npm run build` on `port`, until this process ends. Resolves with its address once it answers. */
export async function serve(port) {
  const server = spawn("npx", ["next", "start", "-p", String(port)], { stdio: "ignore" });
  process.on("exit", () => server.kill("SIGTERM"));
  const origin = `http://localhost:${port}`;
  for (let i = 0; i < 60; i++) {
    try {
      if ((await fetch(origin)).ok) return origin;
    } catch {}
    await new Promise((r) => setTimeout(r, 500));
  }
  throw new Error(`server did not start on ${origin}`);
}

/**
 * Google Chrome, or a Chromium installed once with `npx playwright install chromium`. The Intel build of Node on a Mac
 * with an Apple chip starts Chrome as an Intel program too, and the checks then take many times longer: there, a script
 * starts the build for the chip.
 */
export async function launch() {
  const translated = process.platform === "darwin" && process.arch === "x64" && /Apple/.test(cpus()[0].model);
  try {
    return await chromium.launch(translated ? { executablePath: fileURLToPath(new URL("chrome-native.sh", import.meta.url)) } : { channel: "chrome" });
  } catch {
    return await chromium.launch();
  }
}
