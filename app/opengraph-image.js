import { ImageResponse } from "next/og";
import { readFile } from "node:fs/promises";
import { join } from "node:path";

export const alt = "ExamHelper: notes that quiz you back. Practice questions for any exam.";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

const archivo = await readFile(join(process.cwd(), "assets/Archivo-SemiExpanded-Black.ttf"));

// Share card in the site's look: toner type on white, highlighter, a photocopied answer sheet.
export default function Image() {
  const hl = { background: "#f6eb2c", padding: "0 14px" };
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", background: "#fff", color: "#1c1b19", padding: "64px 72px", fontFamily: "sans-serif" }}>
        <div style={{ display: "flex", flexDirection: "column", justifyContent: "space-between", width: "58%" }}>
          <div style={{ fontSize: 34, fontFamily: "Archivo" }}>ExamHelper</div>
          <div style={{ display: "flex", flexDirection: "column", fontSize: 88, fontFamily: "Archivo", lineHeight: 1, letterSpacing: -3 }}>
            <div>Notes that</div>
            <div style={{ display: "flex" }}><span style={hl}>quiz you</span></div>
            <div style={{ display: "flex" }}><span style={hl}>back</span>.</div>
          </div>
          <div style={{ fontSize: 28, color: "#4a4843" }}>Practice questions for any exam. Free, no login.</div>
        </div>
        <div style={{ display: "flex", flexDirection: "column", width: "42%", marginLeft: 40, padding: "36px 32px", background: "#fcfbf8", transform: "rotate(2deg)", boxShadow: "0 18px 40px rgba(28,27,25,0.3), inset 10px 0 18px -8px rgba(28,27,25,0.45)", alignSelf: "center" }}>
          <div style={{ fontSize: 20, color: "#4a4843", borderBottom: "2px solid #1c1b19", paddingBottom: 8, marginBottom: 18 }}>Featured: AWS CLF-C02</div>
          {["Resource pooling", "Rapid elasticity", "Broad network access"].map((t, k) => (
            <div key={t} style={{ display: "flex", alignItems: "center", fontSize: 26, margin: "8px 0" }}>
              <div style={{ width: 34, height: 34, borderRadius: 17, border: k === 1 ? "3px solid #a50e27" : "2px solid #1c1b19", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 18, fontWeight: 700, marginRight: 14 }}>{"ABC"[k]}</div>
              <span style={k === 1 ? { background: "#f6eb2c", padding: "0 6px" } : {}}>{t}</span>
            </div>
          ))}
          <div style={{ fontSize: 24, color: "#a50e27", marginTop: 16, fontStyle: "italic" }}>Correct! Scaling out and in to match demand.</div>
        </div>
      </div>
    ),
    { ...size, fonts: [{ name: "Archivo", data: archivo, style: "normal", weight: 900 }] }
  );
}
