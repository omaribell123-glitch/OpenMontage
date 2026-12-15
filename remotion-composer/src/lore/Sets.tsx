import React from "react";
import { AbsoluteFill } from "remotion";
import type { Shot } from "./types";

/**
 * Built-in painted sets: flat shapes in the muted storybook palette, used to
 * block out a story before real background paintings exist. Each is drawn in
 * a 160 x 90 viewBox and stretched to the frame.
 */
export const BuiltinSet: React.FC<{ set: NonNullable<Shot["set"]> }> = ({ set }) => {
  const svg = (children: React.ReactNode, bg: string) => (
    <AbsoluteFill style={{ background: bg }}>
      <svg width="100%" height="100%" viewBox="0 0 160 90" preserveAspectRatio="xMidYMid slice">
        {children}
      </svg>
    </AbsoluteFill>
  );

  switch (set) {
    case "room":
      return svg(
        <>
          <rect width={160} height={60} fill="#b98a6a" />
          {Array.from({ length: 16 }).map((_, i) => (
            <rect key={i} x={i * 10 + 4} y={0} width={1.2} height={60} fill="#a87a5c" />
          ))}
          <rect y={60} width={160} height={30} fill="#7a2f22" />
          <rect y={58} width={160} height={3} fill="#5a3a26" />
          <rect x={20} y={18} width={22} height={18} fill="#6f8fa8" stroke="#3a2a1c" strokeWidth={1.2} />
          <rect x={64} y={30} width={30} height={20} fill="#4f7a5a" stroke="#2a1d14" strokeWidth={1} />
          <rect x={120} y={36} width={16} height={24} fill="#6b4a2e" />
          <circle cx={128} cy={33} r={4} fill="#f2d48a" opacity={0.85} />
        </>,
        "#b98a6a",
      );
    case "street":
      return svg(
        <>
          <rect width={160} height={90} fill="#5b6f86" />
          {Array.from({ length: 8 }).map((_, i) => (
            <g key={i}>
              <rect x={i * 20} y={20} width={20} height={52} fill={i % 2 ? "#8a3b2c" : "#97452f"} stroke="#4a1f16" strokeWidth={0.4} />
              <rect x={i * 20 + 4} y={28} width={5} height={8} fill={i % 3 === 0 ? "#f0c878" : "#2b3440"} />
              <rect x={i * 20 + 11} y={28} width={5} height={8} fill="#2b3440" />
              <rect x={i * 20 + 7} y={54} width={6} height={18} fill={["#2f5a3a", "#7a1f1f", "#1f3a6a"][i % 3]} />
            </g>
          ))}
          <rect y={72} width={160} height={18} fill="#4a4e52" />
        </>,
        "#5b6f86",
      );
    case "night":
      return svg(
        <>
          <rect width={160} height={90} fill="#141c33" />
          <circle cx={126} cy={18} r={6} fill="#f3ecd2" />
          <circle cx={126} cy={18} r={12} fill="#f3ecd2" opacity={0.12} />
          <path d="M0 70 Q40 60 80 68 T160 64 L160 90 L0 90 Z" fill="#0b1020" />
        </>,
        "#141c33",
      );
    case "desert":
      return svg(
        <>
          <defs>
            <linearGradient id="lore-dusk" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor="#c4553a" />
              <stop offset="1" stopColor="#f0a35a" />
            </linearGradient>
          </defs>
          <rect width={160} height={90} fill="url(#lore-dusk)" />
          <path d="M0 58 Q30 48 60 56 T120 52 T160 56 L160 90 L0 90 Z" fill="#9c5a32" />
          <rect y={66} width={160} height={24} fill="#c98a4e" />
        </>,
        "#c4553a",
      );
    case "interior-dark":
      return svg(
        <>
          <rect width={160} height={90} fill="#1f2630" />
          {Array.from({ length: 9 }).map((_, r) =>
            Array.from({ length: 8 }).map((__, c) => (
              <rect key={`${r}-${c}`} x={c * 20 + (r % 2) * 10} y={r * 10} width={19} height={9} fill="#26303c" />
            )),
          )}
          <path d="M80 6 L50 80 L110 80 Z" fill="#f3e2b0" opacity={0.16} />
          <ellipse cx={80} cy={80} rx={30} ry={5} fill="#f3e2b0" opacity={0.18} />
          <rect x={74} y={4} width={12} height={3} fill="#f6e7b4" />
        </>,
        "#1f2630",
      );
    case "paper":
    default:
      return <AbsoluteFill style={{ background: "radial-gradient(circle, #ecdcb8 0%, #c9ad7c 100%)" }} />;
  }
};
