import { ImageResponse } from "next/og";

export const size = { width: 512, height: 512 };
export const contentType = "image/png";

export default function Icon() {
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", alignItems: "center", justifyContent: "center", background: "linear-gradient(145deg,#071426,#123a8a 58%,#ff6b35)", color: "white", fontSize: 300, fontWeight: 900, fontFamily: "sans-serif" }}>
        F
      </div>
    ),
    size,
  );
}
