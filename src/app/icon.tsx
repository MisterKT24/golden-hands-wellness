import { ImageResponse } from "next/og";
import { readFile } from "node:fs/promises";
import { join } from "node:path";

export const size = { width: 64, height: 64 };
export const contentType = "image/png";

// Code-generated favicon: the Golden Hands badge cropped to fill the frame,
// seated on a white circle so it reads on any browser-tab background.
export default async function Icon() {
  const logo = await readFile(join(process.cwd(), "public", "golden-hands-logo.png"));
  const src = `data:image/png;base64,${logo.toString("base64")}`;
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          background: "white",
          borderRadius: "50%",
        }}
      >
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={src}
          width={64}
          height={64}
          style={{ objectFit: "cover", borderRadius: "50%" }}
          alt="Golden Hands"
        />
      </div>
    ),
    { ...size },
  );
}
