import React from "react";
import { AbsoluteFill, interpolate, random, useCurrentFrame, useVideoConfig } from "remotion";
import type { LoreProp } from "./types";

/**
 * Scenery props are drawn between the set and the puppets (so characters can
 * stand in front of them). Weather is drawn over everything.
 */

const line = "#1b120c";

const useFadeIn = (at = 0, secs = 0.6) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  return interpolate(frame, [at * fps, (at + secs) * fps], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
};

/* ---------------------------------------------------------------- beast */

export const Beast: React.FC<{ p: Extract<LoreProp, { type: "beast" }> }> = ({ p }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const o = useFadeIn(p.at, 0.8);
  const t = frame / fps;
  const color = p.color ?? "#e8742a";
  const dark = "#8a3a14";
  const eyes = p.eyes ?? "#ffd23a";
  const n = p.tails ?? 9;
  const rise = p.enter === "rise" ? (1 - o) * 30 : 0;
  // viewBox 400 x 300, body centred at (200, 200)
  const tails = Array.from({ length: n }).map((_, i) => {
    const spread = n > 1 ? i / (n - 1) : 0.5;
    const a = (-122 + spread * 112) * (Math.PI / 180) + Math.sin(t * 1.6 + i) * 0.08;
    const len = 160 + (i % 3) * 16;
    const x1 = 250 + Math.cos(a) * len * 0.5;
    const y1 = 190 + Math.sin(a) * len * 0.5 - 20;
    const x2 = 250 + Math.cos(a + 0.35) * len;
    const y2 = 190 + Math.sin(a + 0.35) * len;
    return <path key={i} d={`M250 190 Q${x1} ${y1} ${x2} ${y2} Q${x2 + 26} ${y2 + 14} ${x2 - 6} ${y2 + 34} Q${x1 + 34} ${y1 + 44} 266 214 Z`} fill={color} stroke={line} strokeWidth={3} />;
  });
  return (
    <div
      style={{
        position: "absolute",
        left: `${p.x}%`,
        top: `${p.y}%`,
        width: `${p.w}%`,
        transform: `translate(-50%,-50%) translateY(${rise}%) scaleX(${p.flip ? -1 : 1})`,
        opacity: o,
      }}
    >
      <svg viewBox="0 0 400 300" width="100%" style={{ overflow: "visible" }}>
        <g strokeLinejoin="round">
          {tails}
          {/* body */}
          <path d="M120 270 Q110 200 160 170 Q220 140 270 180 Q300 210 290 270 Z" fill={color} stroke={line} strokeWidth={3} />
          <path d="M150 270 L156 236 M260 270 L254 236" stroke={dark} strokeWidth={4} />
          {/* head */}
          <g transform={`rotate(${Math.sin(t * 0.9) * 2} 140 150)`}>
            <path d="M80 160 Q70 110 110 96 L96 40 L138 86 Q150 82 162 86 L190 36 L186 100 Q214 120 204 160 Q196 184 166 200 L146 222 L124 200 Q90 184 80 160 Z" fill={color} stroke={line} strokeWidth={3} />
            <path d="M104 56 L112 88 M184 52 L176 92" stroke={dark} strokeWidth={4} />
            {/* eyes */}
            <path d="M104 128 L132 136 L106 142 Z" fill={eyes} stroke={line} strokeWidth={2} />
            <path d="M184 128 L156 136 L182 142 Z" fill={eyes} stroke={line} strokeWidth={2} />
            <line x1={116} y1={131} x2={116} y2={140} stroke={line} strokeWidth={3} />
            <line x1={172} y1={131} x2={172} y2={140} stroke={line} strokeWidth={3} />
            {/* muzzle + teeth */}
            <ellipse cx={146} cy={214} rx={7} ry={5} fill={line} /><path d="M120 178 Q146 198 172 178" fill="none" stroke={line} strokeWidth={3} />
            <path d="M128 183 l4 8 l4 -6 l4 8 l4 -8 l4 8 l4 -8 l4 8 l4 -8" fill="none" stroke="#fff" strokeWidth={2} />
            <path d="M92 150 L72 146 M92 158 L70 160 M196 150 L216 146 M196 158 L218 160" stroke={dark} strokeWidth={3} />
          </g>
        </g>
      </svg>
    </div>
  );
};

/* ------------------------------------------------------------- monument */

const SPLASH = ["#e8742a", "#3f7fd0", "#d23a4a", "#5fbf5a", "#f2c230"];

export const Monument: React.FC<{ p: Extract<LoreProp, { type: "monument" }> }> = ({ p }) => {
  const o = useFadeIn(p.at, 0.5);
  const paint = useFadeIn((p.at ?? 0) + 0.4, 1.2);
  const glow = useFadeIn((p.at ?? 0) + 0.6, 1.4);
  const n = Math.max(1, p.faces);
  const span = 150 / n;
  return (
    <AbsoluteFill style={{ opacity: o }}>
      <svg width="100%" height="100%" viewBox="0 0 160 90" preserveAspectRatio="xMidYMid slice">
        <path d="M0 0 L160 0 L160 40 Q120 46 80 42 Q40 46 0 40 Z" fill="#9c8a72" stroke="#5a4a38" strokeWidth={0.6} />
        {Array.from({ length: n }).map((_, i) => {
          const x = 5 + span * (i + 0.5);
          const isNew = p.newest && i === n - 1;
          return (
            <g key={i}>
              {isNew ? <ellipse cx={x} cy={20} rx={span * 0.5} ry={18} fill="#f6d77a" opacity={glow * 0.35} /> : null}
              <path
                d={`M${x - span * 0.3} 10 Q${x} ${2} ${x + span * 0.3} 10 L${x + span * 0.26} 26 Q${x} 36 ${x - span * 0.26} 26 Z`}
                fill={isNew ? "#b5a284" : "#a99678"}
                stroke="#5a4a38"
                strokeWidth={0.6}
              />
              <path d={`M${x - span * 0.16} 17 h${span * 0.1} M${x + span * 0.06} 17 h${span * 0.1}`} stroke="#4a3c2c" strokeWidth={0.9} />
              <path d={`M${x} 19 v4 M${x - span * 0.08} 27 h${span * 0.16}`} stroke="#4a3c2c" strokeWidth={0.6} />
              {p.paint ? (
                <g opacity={paint}>
                  <circle cx={x - span * 0.12} cy={16} r={2.4} fill={SPLASH[i % 5]} />
                  <path d={`M${x + span * 0.04} 14 q4 4 0 10 q-3 -3 0 -10`} fill={SPLASH[(i + 2) % 5]} />
                  <path d={`M${x - span * 0.2} 24 l${span * 0.4} -2`} stroke={SPLASH[(i + 3) % 5]} strokeWidth={1.4} />
                </g>
              ) : null}
            </g>
          );
        })}
      </svg>
    </AbsoluteFill>
  );
};

/* -------------------------------------------------------------- weather */

export const Weather: React.FC<{ p: Extract<LoreProp, { type: "weather" }> }> = ({ p }) => {
  const frame = useCurrentFrame();
  const { width: W, height: H } = useVideoConfig();
  const o = useFadeIn(p.at, 0.5);
  const count = p.kind === "rain" ? 120 : p.kind === "dust" ? 60 : 40;
  return (
    <AbsoluteFill style={{ opacity: o, pointerEvents: "none" }}>
      <svg width={W} height={H}>
        {Array.from({ length: count }).map((_, i) => {
          const sx = random(`wx${i}`) * W;
          const sy = random(`wy${i}`) * H;
          if (p.kind === "rain") {
            const y = (sy + frame * 46) % (H + 80) - 40;
            const x = (sx - frame * 6 + W) % W;
            return <line key={i} x1={x} y1={y} x2={x - 6} y2={y + 38} stroke="#c8d6e0" strokeWidth={2} opacity={0.45} />;
          }
          if (p.kind === "embers") {
            const y = H - ((sy + frame * (2 + random(`ws${i}`) * 3)) % H);
            const x = sx + Math.sin(frame / 14 + i) * 20;
            return <circle key={i} cx={x} cy={y} r={2 + random(`wr${i}`) * 3} fill="#ffb24a" opacity={0.7} />;
          }
          if (p.kind === "dust") {
            const x = (sx + frame * 1.2) % W;
            const y = sy + Math.sin(frame / 20 + i) * 10;
            return <circle key={i} cx={x} cy={y} r={1.5 + random(`wr${i}`) * 2} fill="#e8d6b0" opacity={0.35} />;
          }
          const y = (sy + frame * 3) % (H + 40) - 20;
          const x = (sx + Math.sin(frame / 18 + i) * 40 + frame * 2) % W;
          return <ellipse key={i} cx={x} cy={y} rx={9} ry={4} transform={`rotate(${(frame * 4 + i * 40) % 360} ${x} ${y})`} fill={i % 2 ? "#6f9a4a" : "#a8b84a"} opacity={0.8} />;
        })}
      </svg>
    </AbsoluteFill>
  );
};

export const SCENERY_PROPS = new Set(["beast", "monument"]);

export const SceneryView: React.FC<{ p: LoreProp }> = ({ p }) => {
  if (p.type === "beast") return <Beast p={p} />;
  if (p.type === "monument") return <Monument p={p} />;
  return null;
};
