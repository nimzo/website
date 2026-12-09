import { readFileSync } from "node:fs";
import { join } from "node:path";
import { ImageResponse } from "next/og";

/**
 * Social share image (Open Graph and Twitter), 1200×630, in the site's paper theme: the wordmark, a headline with an
 * optional serif accent line, and a mono label. Rendered at build time; fonts are the TTFs in assets/fonts.
 */
// Read synchronously: async file reads count as uncached data under Cache Components and would stop the images
// from being prerendered.
// The renderer measures words without GPOS kerning but draws them with it, which leaves wide gaps after words with
// kerned pairs ("Terraform"). Renaming the GPOS table in memory turns that kerning off for both, so spacing is even.
const font = (file: string) => {
  const buf = readFileSync(join(process.cwd(), "assets/fonts", file));
  for (let i = 0, n = buf.readUInt16BE(4); i < n; i++) {
    const at = 12 + 16 * i;
    if (buf.toString("latin1", at, at + 4) === "GPOS") buf.write("GPOx", at, "latin1");
  }
  return buf;
};

export function ogImage({ label, title, accent }: { label: string; title: string; accent?: string }) {
  const [geist, mono, serif] = [font("Geist-Medium.ttf"), font("GeistMono-Medium.ttf"), font("InstrumentSerif-Italic.ttf")];
  const logo = readFileSync(join(process.cwd(), "public/brand/nimzo-logo-light.svg"), "base64");
  const size = title.length + (accent?.length ?? 0) > 58 ? 62 : 74;
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          position: "relative",
          background: "#f4efe8",
          padding: "68px 110px",
          fontFamily: "Geist",
        }}
      >
        {/* the blueprint guides of the site */}
        <div style={{ position: "absolute", left: 60, top: 0, bottom: 0, width: 1, background: "#ddd3c6" }} />
        <div style={{ position: "absolute", right: 60, top: 0, bottom: 0, width: 1, background: "#ddd3c6" }} />
        {/* eslint-disable-next-line @next/next/no-img-element -- ImageResponse only takes plain img */}
        <img src={`data:image/svg+xml;base64,${logo}`} width={171} height={39} alt="" />
        <div style={{ display: "flex", flexDirection: "column", maxWidth: 980 }}>
          <div style={{ fontSize: size, lineHeight: 1.06, letterSpacing: "-0.02em", color: "#1a1512" }}>{title}</div>
          {accent && (
            <div style={{ fontFamily: "Instrument Serif", fontSize: size * 1.08, lineHeight: 1.08, color: "#e67445" }}>{accent}</div>
          )}
        </div>
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            fontFamily: "Geist Mono",
            fontSize: 19,
            letterSpacing: "0.08em",
            textTransform: "uppercase",
            color: "#8c8177",
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
            <div style={{ width: 10, height: 10, borderRadius: 5, background: "#e67445" }} />
            {label}
          </div>
          <div>www.nimzo.com</div>
        </div>
      </div>
    ),
    {
      width: 1200,
      height: 630,
      fonts: [
        { name: "Geist", data: geist, weight: 500, style: "normal" },
        { name: "Geist Mono", data: mono, weight: 500, style: "normal" },
        { name: "Instrument Serif", data: serif, weight: 400, style: "italic" },
      ],
    },
  );
}
