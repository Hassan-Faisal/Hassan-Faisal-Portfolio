import { readFileSync } from "node:fs";
import { join } from "node:path";
import { ImageResponse } from "next/og";

export const alt = "Hassan Faisal — AI Engineer";
export const size = {
  width: 1200,
  height: 630,
};
export const contentType = "image/png";

function getAvatarDataUri(): string {
  const buf = readFileSync(join(process.cwd(), "public", "avatar.png"));
  return `data:image/png;base64,${buf.toString("base64")}`;
}

export default function OpenGraphImage() {
  const avatarSrc = getAvatarDataUri();
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: "64px 72px",
          background: "#0c0a09",
          color: "#fafaf9",
          fontFamily: "sans-serif",
          position: "relative",
        }}
      >
        {/* Warm radial glow */}
        <div
          style={{
            position: "absolute",
            top: "-140px",
            right: "-100px",
            width: "560px",
            height: "560px",
            borderRadius: "9999px",
            background:
              "radial-gradient(circle, rgba(249,115,22,0.28) 0%, rgba(249,115,22,0) 70%)",
          }}
        />
        <div
          style={{
            position: "absolute",
            bottom: "-160px",
            left: "-120px",
            width: "460px",
            height: "460px",
            borderRadius: "9999px",
            background:
              "radial-gradient(circle, rgba(234,88,12,0.18) 0%, rgba(234,88,12,0) 70%)",
          }}
        />

        {/* Top bar */}
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            position: "relative",
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: "16px" }}>
            <img
              src={avatarSrc}
              alt="Hassan Faisal"
              width={56}
              height={56}
              style={{
                width: "56px",
                height: "56px",
                borderRadius: "9999px",
                border: "3px solid #f97316",
                objectFit: "cover",
                background: "#ffffff",
              }}
            />
            <div
              style={{
                fontSize: "24px",
                fontWeight: 700,
                color: "#fafaf9",
                letterSpacing: "-0.02em",
              }}
            >
              Hassan Faisal
            </div>
          </div>

          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: "10px",
              padding: "10px 18px",
              borderRadius: "9999px",
              border: "1px solid rgba(249,115,22,0.35)",
              background: "rgba(249,115,22,0.1)",
              color: "#fb923c",
              fontSize: "16px",
              fontWeight: 500,
            }}
          >
            <div
              style={{
                width: "8px",
                height: "8px",
                borderRadius: "9999px",
                background: "#f97316",
              }}
            />
            Associate AI Engineer · Deep Cognitive Solutions
          </div>
        </div>

        {/* Center headline */}
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            gap: "20px",
            position: "relative",
          }}
        >
          <div
            style={{
              display: "flex",
              flexWrap: "wrap",
              fontSize: "74px",
              fontWeight: 800,
              lineHeight: 1.05,
              letterSpacing: "-0.03em",
            }}
          >
            <span style={{ color: "#f97316" }}>AI Engineer</span>
          </div>
          <div
            style={{
              fontSize: "26px",
              lineHeight: 1.45,
              color: "#a8a29e",
              maxWidth: "880px",
            }}
          >
            Multi-agent architectures, RAG pipelines, and production automation
            — built on real infrastructure, not demos.
          </div>
        </div>

        {/* Bottom strip */}
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            borderTop: "1px solid #292524",
            paddingTop: "24px",
            position: "relative",
          }}
        >
          <div style={{ display: "flex", gap: "12px" }}>
            {[
              "Best Product Award",
              "2 ICNGC Papers",
              "LangGraph · RAG · FastAPI",
            ].map((pill) => (
              <div
                key={pill}
                style={{
                  padding: "8px 16px",
                  borderRadius: "9999px",
                  border: "1px solid #292524",
                  background: "#1c1917",
                  color: "#d6d3d1",
                  fontSize: "16px",
                }}
              >
                {pill}
              </div>
            ))}
          </div>

          <div
            style={{
              fontSize: "18px",
              color: "#78716c",
              fontWeight: 600,
            }}
          >
            hassanfaisal.com
          </div>
        </div>
      </div>
    ),
    {
      ...size,
    },
  );
}
