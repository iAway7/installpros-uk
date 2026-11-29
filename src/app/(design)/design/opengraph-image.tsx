import { readFile } from "node:fs/promises";
import path from "node:path";
import { ImageResponse } from "next/og";

// Node runtime, like the root share image: the logo is read off disk at build time.
export const alt = "InstallPros design system";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

/**
 * Share image for every /design page, so a link to the docs previews as the
 * design system and not as the Starlink sales page the root image is for.
 */
export default async function DesignOgImage() {
  const svg = await readFile(path.join(process.cwd(), "public/funnel/installpros-logo-colored-new.svg"));
  const logo = `data:image/svg+xml;base64,${svg.toString("base64")}`;

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "center",
          alignItems: "flex-start",
          padding: "80px",
          background: "#ffffff",
          color: "#09090b",
        }}
      >
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={logo} alt="" width={340} height={72} style={{ marginBottom: 56 }} />
        <div style={{ fontSize: 72, fontWeight: 700, lineHeight: 1.05, letterSpacing: -2, display: "flex" }}>Design system</div>
        <div style={{ marginTop: 28, fontSize: 32, color: "#52525b", display: "flex" }}>
          One set of tokens, two densities: the lead dashboard and the landing pages.
        </div>
      </div>
    ),
    size,
  );
}
