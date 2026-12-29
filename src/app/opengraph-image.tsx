import { ImageResponse } from "next/og";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";
export default function Image() {
  return new ImageResponse(
    <div
      style={{
        width: "100%",
        height: "100%",
        display: "flex",
        flexDirection: "column",
        justifyContent: "space-between",
        padding: 70,
        background: "#eee7d9",
        color: "#262823",
      }}
    >
      <div style={{ fontSize: 36, fontFamily: "serif" }}>The Margin.</div>
      <div style={{ fontFamily: "serif", fontSize: 82, lineHeight: 1.05 }}>
        Ideas worth sitting with.
      </div>
      <div style={{ fontSize: 23, color: "#7c786e" }}>
        An independent journal
      </div>
    </div>,
    size,
  );
}
