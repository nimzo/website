import { llmsFullTxt } from "@/lib/llms";

/**
 * The same summary plus the full text of the home page answers and every article, for AI answer engines.
 * Kept out of search results (noindex) because it repeats pages that are indexed on their own.
 */
export function GET() {
  return new Response(llmsFullTxt(), {
    headers: { "Content-Type": "text/plain; charset=utf-8", "X-Robots-Tag": "noindex" },
  });
}
