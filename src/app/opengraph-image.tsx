import { ImageResponse } from "next/og";
import { readFile } from "node:fs/promises";
import { join } from "node:path";

export const alt = "Golden Hands Wellness — professional massage delivered to your office";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

// Branded social-share card rendered from the real logo + the Celestial Calm palette.
export default async function OpengraphImage() {
  const logo = await readFile(join(process.cwd(), "public", "golden-hands-logo.png"));
  const src = `data:image/png;base64,${logo.toString("base64")}`;

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          gap: 26,
          background: "linear-gradient(135deg, #eef2fb 0%, #e3dcf3 55%, #ead9c4 100%)",
          padding: 64,
        }}
      >
        <div
          style={{
            display: "flex",
            width: 184,
            height: 184,
            borderRadius: "50%",
            background: "white",
            alignItems: "center",
            justifyContent: "center",
            boxShadow: "0 24px 60px rgba(44,42,74,0.18)",
          }}
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={src}
            width={184}
            height={184}
            style={{ objectFit: "cover", borderRadius: "50%" }}
            alt="Golden Hands"
          />
        </div>
        <div style={{ fontSize: 72, fontWeight: 700, color: "#2c2a4a", letterSpacing: -1.5 }}>
          Golden Hands
        </div>
        <div style={{ fontSize: 30, color: "#6e62a8", letterSpacing: 6, textTransform: "uppercase" }}>
          Free your mind
        </div>
        <div style={{ fontSize: 28, color: "#454168", marginTop: 10, textAlign: "center" }}>
          Professional massage services delivered directly to you
        </div>
      </div>
    ),
    { ...size },
  );
}
