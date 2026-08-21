import { ImageResponse } from "next/og";

export const runtime = "edge";
export const size = { width: 32, height: 32 };
export const contentType = "image/png";

export default function Icon() {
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
          borderRadius: "8px",
        }}
      >
        <div
          style={{
            width: "18px",
            height: "18px",
            borderRadius: "4px",
            background: "#05070d",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            border: "1.5px solid #22d3ee",
          }}
        >
          <div
            style={{
              width: "8px",
              height: "8px",
              borderRadius: "2px",
              background: "#22d3ee",
            }}
          />
        </div>
      </div>
    ),
    { ...size }
  );
}
