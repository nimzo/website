import { llmsTxt } from "@/lib/llms";

/** llms.txt (https://llmstxt.org): what Nimzo is and where its pages are, for AI answer engines. Prerendered. */
export function GET() {
  return new Response(llmsTxt(), { headers: { "Content-Type": "text/plain; charset=utf-8" } });
}
