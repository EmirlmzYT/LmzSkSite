import { ImageResponse } from "next/og";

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
          justifyContent: "center",
          padding: "72px",
          background: "linear-gradient(135deg, #050b0f 0%, #0b2630 55%, #18bfd1 100%)",
          color: "#f2fbff",
          fontFamily: "sans-serif",
        }}
      >
        <div
          style={{
            fontSize: 24,
            letterSpacing: "0.22em",
            textTransform: "uppercase",
            color: "#1ac4d6",
            fontWeight: 700,
          }}
        >
          Resmî Web Sitesi
        </div>
        <div
          style={{
            marginTop: 20,
            fontSize: 72,
            fontWeight: 800,
            lineHeight: 1.05,
          }}
        >
          LMZSK Spor Kulübü
        </div>
        <div
          style={{
            marginTop: 24,
            fontSize: 30,
            color: "#cfeaf2",
          }}
        >
          Branşlar • Duyurular • Etkinlikler • Ön Kayıt
        </div>
      </div>
    ),
    size,
  );
}
