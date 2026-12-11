import { PrimaryButton, type LinkButtonProps } from "@/components/ui/primitives";
import type { JoinFrom } from "@/lib/waitlist";
import { waitlistOpen } from "@/lib/waitlist-store";

/**
 * A "Join the wait list" button. It is a link to the closing card on the home page that the wait list dialog turns
 * into "open the form" (it listens for clicks on any link to `/#join`), so it works as a plain link until the page's
 * script has loaded. Where sign-ups have nowhere to be saved (Vercel without the Notion variables, see
 * `waitlistOpen`), it is the link it was before the form existed: `href` and `external` are that link.
 */
export function JoinButton({ from, href, external, ...look }: { from: JoinFrom } & Omit<LinkButtonProps, "join">) {
  if (!waitlistOpen()) return <PrimaryButton href={href} external={external} {...look} />;
  return <PrimaryButton href="/#join" join={from} {...look} />;
}
