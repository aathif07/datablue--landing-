import { ImageResponse } from "next/og"

export const runtime = "edge"
export const alt = "DataBlue — The Google SERP API built for the AI era"
export const size = { width: 1200, height: 630 }
export const contentType = "image/png"

export default async function Image() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          background: "#0a0a0a",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: "80px",
          fontFamily: "sans-serif",
        }}
      >
        <div
          style={{
            display: "flex",
            alignItems: "center",
            color: "#3b82f6",
            fontSize: "32px",
            fontWeight: 600,
            letterSpacing: "-0.02em",
          }}
        >
          DataBlue
        </div>

        <div
          style={{
            display: "flex",
            color: "#ffffff",
            fontSize: "84px",
            fontWeight: 700,
            lineHeight: 1.05,
            letterSpacing: "-0.04em",
            maxWidth: "1040px",
          }}
        >
          The Google SERP API built for the AI era
        </div>

        <div
          style={{
            display: "flex",
            alignItems: "center",
            color: "#3b82f6",
            fontSize: "28px",
            fontWeight: 500,
            letterSpacing: "-0.01em",
          }}
        >
          DataBlue · datablue.dev
        </div>
      </div>
    ),
    { ...size }
  )
}
