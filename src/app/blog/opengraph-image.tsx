import { ogImage } from "@/lib/og";

export const alt = "Nimzo blog: practical guides on Terraform and policy as code.";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function Image() {
  return ogImage({ label: "Nimzo blog", title: "Practical guides on", accent: "Terraform and policy as code." });
}
