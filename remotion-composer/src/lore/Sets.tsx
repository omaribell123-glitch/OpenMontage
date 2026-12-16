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
    case "village":
      return svg(
        <>
          <defs>
            <linearGradient id="lore-village-sky" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor="#7fb2c9" />
              <stop offset="1" stopColor="#f1d9a6" />
            </linearGradient>
          </defs>
          <rect width={160} height={90} fill="url(#lore-village-sky)" />
          <path d="M0 50 Q30 38 60 46 T120 42 T160 46 L160 90 L0 90 Z" fill="#7a9a6a" />
          {Array.from({ length: 9 }).map((_, i) => {
            const x = i * 18 - 4;
            const h = 12 + ((i * 7) % 9);
            const roof = ["#a8452f", "#4f7a5a", "#b8653a", "#5d6f8a"][i % 4];
            return (
              <g key={i}>
                <rect x={x + 2} y={78 - h} width={16} height={h + 12} fill={i % 2 ? "#e8d3ad" : "#dcc39a"} stroke="#6b4a2e" strokeWidth={0.4} />
                <path d={`M${x} ${78 - h} Q${x + 10} ${74 - h - 5} ${x + 20} ${78 - h} Z`} fill={roof} stroke="#4a2f1c" strokeWidth={0.4} />
                <rect x={x + 6} y={82 - h} width={4} height={4} fill="#3a2a1c" opacity={0.7} />
              </g>
            );
          })}
          <rect y={84} width={160} height={6} fill="#b99a6c" />
        </>,
        "#7fb2c9",
      );
    case "forest":
      return svg(
        <>
          <rect width={160} height={90} fill="#2f4a33" />
          {Array.from({ length: 14 }).map((_, i) => (
            <rect key={`b${i}`} x={i * 12 - 2} y={0} width={5} height={90} fill="#24392a" />
          ))}
          <path d="M20 0 L40 0 L70 90 L30 90 Z" fill="#f4e3a8" opacity={0.08} />
          <path d="M100 0 L112 0 L128 90 L96 90 Z" fill="#f4e3a8" opacity={0.07} />
          {[8, 46, 92, 134].map((x, i) => (
            <rect key={`t${i}`} x={x} y={0} width={12 + (i % 2) * 4} height={90} fill="#4a3324" stroke="#2a1d14" strokeWidth={0.5} />
          ))}
          <rect y={76} width={160} height={14} fill="#33442a" />
          <ellipse cx={80} cy={78} rx={70} ry={3} fill="#3e5232" />
        </>,
        "#2f4a33",
      );
    case "waterfall":
      return svg(
        <>
          <rect width={160} height={90} fill="#6f8796" />
          <path d="M0 44 L50 48 L52 90 L0 90 Z" fill="#59636a" stroke="#3a4146" strokeWidth={0.5} />
          <path d="M160 44 L110 48 L108 90 L160 90 Z" fill="#59636a" stroke="#3a4146" strokeWidth={0.5} />
          {/* two great stone statues facing each other across the falls */}
          {[26, 134].map((x, i) => (
            <g key={x} transform={i ? `translate(${x} 0) scale(-1 1)` : `translate(${x} 0)`} fill="#7c868c" stroke="#3a4146" strokeWidth={0.6}>
              <ellipse cx={0} cy={12} rx={5} ry={6} />
              <path d="M-9 19 Q0 16 9 19 L8 45 L-8 45 Z" />
              <path d="M8 21 L18 26 L17 29 L7 26 Z" />
              <path d="M-8 21 L-11 36 L-8 37 L-5 24 Z" />
            </g>
          ))}
          <rect x={52} y={46} width={56} height={28} fill="#cfe2ea" />
          {Array.from({ length: 8 }).map((_, i) => (
            <rect key={i} x={54 + i * 7} y={46} width={1.4} height={28} fill="#eef6f8" opacity={0.8} />
          ))}
          <rect y={72} width={160} height={18} fill="#4f6f80" />
          <ellipse cx={80} cy={74} rx={34} ry={3} fill="#e8f2f5" opacity={0.7} />
        </>,
        "#6f8796",
      );
    case "crater":
      return svg(
        <>
          <rect width={160} height={90} fill="#a88a68" />
          <rect width={160} height={36} fill="#c9a77a" />
          <ellipse cx={80} cy={66} rx={92} ry={30} fill="#6e5440" />
          <ellipse cx={80} cy={70} rx={70} ry={20} fill="#5a4334" />
          {[10, 30, 128, 146].map((x, i) => (
            <path key={x} d={`M${x} 40 l4 -8 l3 5 l5 -10 l3 13 Z`} fill="#4a382a" opacity={0.8 - i * 0.1} />
          ))}
          <circle cx={120} cy={12} r={7} fill="#f2e2b8" opacity={0.6} />
        </>,
        "#a88a68",
      );
    case "mindscape":
      return svg(
        <>
          <rect width={160} height={90} fill="#141210" />
          <rect y={62} width={160} height={28} fill="#1f2a2a" />
          <ellipse cx={80} cy={70} rx={60} ry={4} fill="#3a5252" opacity={0.6} />
          {Array.from({ length: 11 }).map((_, i) => (
            <rect key={i} x={10 + i * 14} y={0} width={4} height={64} fill="#2c2620" stroke="#0a0806" strokeWidth={0.4} />
          ))}
          <rect x={0} y={4} width={160} height={3} fill="#2c2620" />
        </>,
        "#141210",
      );
    case "paper":
    default:
      return <AbsoluteFill style={{ background: "radial-gradient(circle, #ecdcb8 0%, #c9ad7c 100%)" }} />;
  }
};
