import { ogImage } from "@/lib/og";

export const alt = "Nimzo: let developers safely build infrastructure within your standards.";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function Image() {
  return ogImage({ label: "Cloud infrastructure factory with governance", title: "Let developers safely build infrastructure", accent: "within your standards." });
}
