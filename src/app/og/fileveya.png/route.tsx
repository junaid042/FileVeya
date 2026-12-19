import { ImageResponse } from "next/og";
import { siteName, socialImage } from "@/lib/seo";

export const dynamic = "force-static";

export function GET() {
  return new ImageResponse(
    <div style={{
      display: "flex", flexDirection: "column", justifyContent: "center",
      width: "100%", height: "100%", padding: "0 88px", color: "#f3edff",
      backgroundImage: "linear-gradient(125deg, #181525, #3c2364)",
    }}>
      <div style={{ display: "flex", alignItems: "center", gap: 20, fontSize: 36, color: "#d9c5ff" }}>
        <div style={{ display: "flex", width: 30, height: 30, borderRadius: 9, background: "#ab8aff" }} />
        {siteName}
      </div>
      <div style={{ display: "flex", fontWeight: 700, fontSize: 74, marginTop: 32 }}>Free PDF and image tools</div>
      <div style={{ display: "flex", fontSize: 34, color: "#d9c5ff", marginTop: 24 }}>Process files privately in your browser.</div>
    </div>,
    { width: socialImage.width, height: socialImage.height },
  );
}
