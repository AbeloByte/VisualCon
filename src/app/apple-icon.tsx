import { ImageResponse } from "next/og";
import { MARK_SLABS, MARK_VIEWBOX } from "@/components/brand/mark";

// Home-screen icon for iOS: the mark on a full ink square (iOS rounds the corners itself).
export const size = { width: 180, height: 180 };
export const contentType = "image/png";

export default function AppleIcon() {
  const edge = { stroke: "#1A1A1A", strokeWidth: 1.5, strokeLinejoin: "round" as const };
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", alignItems: "center", justifyContent: "center", background: "#1A1A1A" }}>
        <svg viewBox={MARK_VIEWBOX} width={132} height={132}>
          <polygon points={MARK_SLABS.bottom} fill="#F5F4EE" fillOpacity={0.35} {...edge} />
          <polygon points={MARK_SLABS.middle} fill="#F5F4EE" {...edge} />
          <polygon points={MARK_SLABS.top} fill="#2563EB" {...edge} />
        </svg>
      </div>
    ),
    size,
  );
}
