import { ImageResponse } from "next/og";

export const alt = "jobfitAI — check if your resume fits the job";
export const size = {
  width: 1200,
  height: 630,
};
export const contentType = "image/png";

export default function OpenGraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: "72px",
          background: "linear-gradient(180deg, #f3eee4 0%, #e9e1d2 100%)",
          color: "#1a1814",
        }}
      >
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: "16px",
            color: "#0f6a4d",
            fontSize: 36,
            fontWeight: 700,
          }}
        >
          <div
            style={{
              width: 56,
              height: 56,
              borderRadius: 16,
              background: "#0f6a4d",
              color: "#f7f3ea",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              fontSize: 22,
            }}
          >
            jf
          </div>
          jobfitAI
        </div>
        <div style={{ display: "flex", flexDirection: "column", gap: 18 }}>
          <div style={{ fontSize: 72, fontWeight: 700, lineHeight: 1.02 }}>
            Check if your resume fits the job.
          </div>
          <div style={{ fontSize: 30, color: "#655c52" }}>
            Upload a resume, paste an opening, and see the score before you apply.
          </div>
        </div>
      </div>
    ),
    size,
  );
}
