import { ImageResponse } from "next/og";

export const runtime = "edge";
export const size = { width: 180, height: 180 };
export const contentType = "image/png";

export default function AppleIcon() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          background: "linear-gradient(135deg, #06b6d4 0%, #0d9488 100%)",
          borderRadius: "36px",
        }}
      >
        <div
          style={{
            width: "100px",
            height: "100px",
            borderRadius: "24px",
            background: "#05070d",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            border: "6px solid #22d3ee",
          }}
        >
          <div
            style={{
              width: "44px",
              height: "44px",
              borderRadius: "10px",
              background: "#22d3ee",
            }}
          />
        </div>
      </div>
    ),
    { ...size }
  );
}
