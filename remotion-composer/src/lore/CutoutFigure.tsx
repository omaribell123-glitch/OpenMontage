import React from "react";
import type { BuiltinFigure, Expression } from "./types";

/**
 * Built-in flat cutout character, drawn as SVG so a story can be blocked out
 * and rendered before any character art exists. Two builds match the format:
 * "chibi" (big head, used for childhood) and "adult" (realistic-flat).
 *
 * The figure is split into the same parts a hand-made cutout rig has (body,
 * head, face) so the Puppet component can lean the body, tilt the head and
 * swap faces. Replace it with a LayeredFigure once real art is drawn.
 *
 * ViewBox is 200 x 400 with the feet at the bottom centre (100, 400).
 */

export const FIGURE_VIEWBOX = { w: 200, h: 400 };

export const neckPoint = (build: BuiltinFigure["build"]) =>
  build === "chibi" ? { x: 100, y: 205 } : { x: 100, y: 120 };

const darken = (hex: string, amt = 0.25) => {
  const n = parseInt(hex.replace("#", ""), 16);
  const r = Math.max(0, Math.round(((n >> 16) & 255) * (1 - amt)));
  const g = Math.max(0, Math.round(((n >> 8) & 255) * (1 - amt)));
  const b = Math.max(0, Math.round((n & 255) * (1 - amt)));
  return `rgb(${r},${g},${b})`;
};

export const FigureBody: React.FC<{ f: BuiltinFigure; silhouette?: boolean }> = ({ f, silhouette }) => {
  const outfit = silhouette ? "#120d09" : f.outfit ?? "#3b4a6b";
  const accent = silhouette ? "#120d09" : f.outfitAccent ?? darken(outfit, 0.3);
  const skin = silhouette ? "#120d09" : f.skin ?? "#e8b98f";
  const line = "#1b120c";
  if (f.build === "chibi") {
    return (
      <g stroke={line} strokeWidth={3} strokeLinejoin="round">
        {/* legs */}
        <rect x={78} y={330} width={18} height={62} rx={6} fill={accent} />
        <rect x={104} y={330} width={18} height={62} rx={6} fill={accent} />
        <ellipse cx={86} cy={394} rx={14} ry={6} fill={line} />
        <ellipse cx={114} cy={394} rx={14} ry={6} fill={line} />
        {/* torso */}
        <path d="M66 220 Q100 205 134 220 L140 336 Q100 346 60 336 Z" fill={outfit} />
        {/* arms */}
        <path d="M68 226 Q52 270 58 312" fill="none" stroke={outfit} strokeWidth={16} strokeLinecap="round" />
        <path d="M132 226 Q148 270 142 312" fill="none" stroke={outfit} strokeWidth={16} strokeLinecap="round" />
        <circle cx={58} cy={316} r={8} fill={skin} />
        <circle cx={142} cy={316} r={8} fill={skin} />
        <line x1={100} y1={222} x2={100} y2={330} stroke={darken(outfit, 0.35)} strokeWidth={2} />
      </g>
    );
  }
  return (
    <g stroke={line} strokeWidth={3} strokeLinejoin="round">
      <rect x={70} y={268} width={28} height={124} rx={8} fill={accent} />
      <rect x={102} y={268} width={28} height={124} rx={8} fill={accent} />
      <ellipse cx={82} cy={394} rx={18} ry={7} fill={line} />
      <ellipse cx={118} cy={394} rx={18} ry={7} fill={line} />
      {/* torso with shoulders */}
      <path d="M48 150 Q100 122 152 150 L146 280 Q100 292 54 280 Z" fill={outfit} />
      <path d="M88 132 L100 160 L112 132" fill={skin} />
      <path d="M50 156 Q36 214 44 262" fill="none" stroke={outfit} strokeWidth={22} strokeLinecap="round" />
      <path d="M150 156 Q164 214 156 262" fill="none" stroke={outfit} strokeWidth={22} strokeLinecap="round" />
      <circle cx={44} cy={268} r={10} fill={skin} />
      <circle cx={156} cy={268} r={10} fill={skin} />
      <path d="M100 162 L100 280" stroke={darken(outfit, 0.35)} strokeWidth={2} />
    </g>
  );
};

const Eyes: React.FC<{ e: Expression | string; cx: number; cy: number; gap: number; r: number }> = ({ e, cx, cy, gap, r }) => {
  const line = "#1b120c";
  const xs = [cx - gap, cx + gap];
  if (e === "closed") {
    return (
      <g stroke={line} strokeWidth={3} fill="none" strokeLinecap="round">
        {xs.map((x) => (
          <path key={x} d={`M${x - r} ${cy} Q${x} ${cy + r * 0.7} ${x + r} ${cy}`} />
        ))}
      </g>
    );
  }
  if (e === "smile") {
    return (
      <g stroke={line} strokeWidth={3} fill="none" strokeLinecap="round">
        {xs.map((x) => (
          <path key={x} d={`M${x - r} ${cy + 2} Q${x} ${cy - r} ${x + r} ${cy + 2}`} />
        ))}
      </g>
    );
  }
  const big = e === "shock" || e === "worried" ? 1.35 : 1;
  return (
    <g>
      {xs.map((x) => (
        <g key={x}>
          <ellipse cx={x} cy={cy} rx={r * big} ry={r * 1.15 * big} fill="#fff" stroke={line} strokeWidth={2} />
          <circle cx={x} cy={cy + 1} r={r * 0.55} fill={line} />
        </g>
      ))}
    </g>
  );
};

const Brows: React.FC<{ e: Expression | string; cx: number; cy: number; gap: number; w: number }> = ({ e, cx, cy, gap, w }) => {
  const tilt = e === "angry" ? 6 : e === "worried" || e === "sad" ? -6 : 0;
  return (
    <g stroke="#1b120c" strokeWidth={4} strokeLinecap="round">
      <line x1={cx - gap - w} y1={cy - tilt} x2={cx - gap + w} y2={cy + tilt} />
      <line x1={cx + gap - w} y1={cy + tilt} x2={cx + gap + w} y2={cy - tilt} />
    </g>
  );
};

const Mouth: React.FC<{ e: Expression | string; cx: number; cy: number; w: number }> = ({ e, cx, cy, w }) => {
  const line = "#1b120c";
  if (e === "smile") return <path d={`M${cx - w} ${cy} Q${cx} ${cy + w} ${cx + w} ${cy}`} fill="none" stroke={line} strokeWidth={3} strokeLinecap="round" />;
  if (e === "shock") return <ellipse cx={cx} cy={cy + 2} rx={w * 0.45} ry={w * 0.6} fill={line} />;
  if (e === "sad") return <path d={`M${cx - w} ${cy + 4} Q${cx} ${cy - w * 0.6} ${cx + w} ${cy + 4}`} fill="none" stroke={line} strokeWidth={3} strokeLinecap="round" />;
  if (e === "worried")
    return <path d={`M${cx - w} ${cy} q${w / 2} -5 ${w} 0 t${w} 0`} fill="none" stroke={line} strokeWidth={3} strokeLinecap="round" />;
  if (e === "angry") return <line x1={cx - w} y1={cy + 2} x2={cx + w} y2={cy} stroke={line} strokeWidth={4} strokeLinecap="round" />;
  return <line x1={cx - w * 0.7} y1={cy} x2={cx + w * 0.7} y2={cy} stroke={line} strokeWidth={3} strokeLinecap="round" />;
};

export const FigureHead: React.FC<{ f: BuiltinFigure; expression: Expression | string; silhouette?: boolean }> = ({
  f,
  expression,
  silhouette,
}) => {
  const skin = silhouette ? "#120d09" : f.skin ?? "#e8b98f";
  const hair = silhouette ? "#120d09" : f.hair ?? "#2a1d14";
  const line = "#1b120c";
  const style = f.hairStyle ?? "short";
  const chibi = f.build === "chibi";
  // Head geometry: chibi = big round head, adult = narrower jaw.
  const cx = 100;
  const cy = chibi ? 130 : 78;
  const rx = chibi ? 72 : 34;
  const ry = chibi ? 70 : 44;
  const headPath = chibi
    ? undefined
    : `M${cx - rx} ${cy - 18} Q${cx - rx} ${cy - ry} ${cx} ${cy - ry} Q${cx + rx} ${cy - ry} ${cx + rx} ${cy - 18} L${cx + rx - 4} ${cy + 16} Q${cx + 16} ${cy + ry + 2} ${cx} ${cy + ry} Q${cx - 16} ${cy + ry + 2} ${cx - rx + 4} ${cy + 16} Z`;

  const face = silhouette ? null : (
    <g>
      <Brows e={expression} cx={cx} cy={cy - (chibi ? 18 : 12)} gap={chibi ? 24 : 14} w={chibi ? 10 : 7} />
      <Eyes e={expression} cx={cx} cy={cy + (chibi ? 2 : -2)} gap={chibi ? 24 : 14} r={chibi ? 9 : 5} />
      <Mouth e={expression} cx={cx} cy={cy + (chibi ? 34 : 24)} w={chibi ? 12 : 9} />
      {chibi && expression === "worried" ? <path d="M156 96 q8 12 0 20 q-8 -8 0 -20" fill="#7fc6ff" stroke={line} strokeWidth={2} /> : null}
    </g>
  );

  // Spiky hair: zigzag crown across the top of the head plus a fringe of bangs.
  const spikyPath = () => {
    const n = chibi ? 9 : 7;
    const pts: string[] = [];
    const a0 = Math.PI + 0.12;
    const a1 = 2 * Math.PI - 0.12;
    for (let i = 0; i <= n * 2; i++) {
      const a = a0 + ((a1 - a0) * i) / (n * 2);
      const k = i % 2 === 1 ? (chibi ? 1.5 : 1.62) : 0.98;
      pts.push(`${(cx + Math.cos(a) * rx * (i % 2 === 1 ? 1.12 : 1.04) * (k > 1 ? 1 : 1)).toFixed(1)} ${(cy + Math.sin(a) * ry * k).toFixed(1)}`);
    }
    const bangs: string[] = [];
    const nb = chibi ? 5 : 4;
    const yUp = cy - ry * 0.62;
    const yTip = cy - ry * (chibi ? 0.3 : 0.36);
    for (let i = 0; i <= nb * 2; i++) {
      const x = cx + rx * 0.98 - (rx * 1.96 * i) / (nb * 2);
      bangs.push(`${x.toFixed(1)} ${(i % 2 === 1 ? yTip : yUp).toFixed(1)}`);
    }
    return `M${pts.join(" L")} L${bangs.join(" L")} Z`;
  };

  const band =
    f.headband && !silhouette ? (
      <g transform={f.headband.overEye ? `rotate(-16 ${cx} ${cy})` : undefined}>
        <rect
          x={cx - rx * 1.04}
          y={f.headband.overEye ? cy - ry * 0.28 : cy - ry * 0.66}
          width={rx * 2.08}
          height={ry * 0.24}
          rx={ry * 0.05}
          fill={f.headband.cloth ?? "#26324a"}
        />
        <rect
          x={cx - rx * 0.42}
          y={(f.headband.overEye ? cy - ry * 0.28 : cy - ry * 0.66) - ry * 0.02}
          width={rx * 0.84}
          height={ry * 0.28}
          rx={ry * 0.04}
          fill={f.headband.plate ?? "#c9ccd2"}
        />
        {/* engraved swirl mark (generic) */}
        <path
          d={`M${cx} ${(f.headband.overEye ? cy - ry * 0.16 : cy - ry * 0.54)} m${-rx * 0.1} 0 a${rx * 0.1} ${ry * 0.07} 0 1 1 ${rx * 0.2} 0 a${rx * 0.06} ${ry * 0.045} 0 1 1 ${-rx * 0.12} 0`}
          fill="none"
          stroke="#5b6068"
          strokeWidth={2}
        />
      </g>
    ) : null;

  const whiskers =
    f.whiskers && !silhouette ? (
      <g stroke={line} strokeWidth={chibi ? 2.6 : 1.8} strokeLinecap="round">
        {[-1, 1].map((side) =>
          [0, 1, 2].map((i) => {
            const x0 = cx + side * rx * 0.42;
            const y0 = cy + ry * (0.12 + i * 0.1);
            return <line key={`${side}${i}`} x1={x0} y1={y0} x2={x0 + side * rx * 0.24} y2={y0 + (i - 1) * ry * 0.03} />;
          }),
        )}
      </g>
    ) : null;

  const lowerMask =
    f.mask?.pattern === "lower" && !silhouette ? (
      <g>
        <clipPath id={`lore-head-${f.build}`}>
          {chibi ? <ellipse cx={cx} cy={cy} rx={rx} ry={ry} /> : <path d={headPath} />}
        </clipPath>
        <rect x={cx - rx - 2} y={cy + ry * (chibi ? 0.16 : 0.12)} width={rx * 2 + 4} height={ry} fill={f.mask.color} clipPath={`url(#lore-head-${f.build})`} />
      </g>
    ) : null;

  const mask =
    f.mask && f.mask.pattern !== "lower" && !silhouette ? (
      f.mask.pattern === "half" ? (
        <path d={headPath ?? ""} fill={f.mask.color} clipPath="url(#lore-half)" opacity={0.95} />
      ) : f.mask.pattern === "eyes" ? (
        <rect x={cx - rx} y={cy - 14} width={rx * 2} height={22} fill={f.mask.color} opacity={0.92} />
      ) : (
        <path d={headPath ?? ""} fill={f.mask.color} opacity={0.95} />
      )
    ) : null;

  return (
    <g stroke={line} strokeWidth={3} strokeLinejoin="round">
      <defs>
        <clipPath id="lore-half">
          <rect x={cx} y={0} width={200} height={400} />
        </clipPath>
      </defs>
      {chibi ? <ellipse cx={cx} cy={cy} rx={rx} ry={ry} fill={skin} /> : <path d={headPath} fill={skin} />}
      {chibi ? (
        <>
          <circle cx={cx - rx + 2} cy={cy + 6} r={10} fill={skin} />
          <circle cx={cx + rx - 2} cy={cy + 6} r={10} fill={skin} />
        </>
      ) : null}
      {style === "bald" ? null : style === "cap" ? (
        <path d={`M${cx - rx - 4} ${cy - (chibi ? 22 : 16)} Q${cx} ${cy - ry - 30} ${cx + rx + 4} ${cy - (chibi ? 22 : 16)} Z`} fill={hair} />
      ) : style === "spiky" ? (
        <path d={spikyPath()} fill={hair} />
      ) : style === "long" ? (
        <path
          d={`M${cx - rx - 4} ${cy + ry * 0.9} Q${cx - rx - 10} ${cy - ry - 6} ${cx} ${cy - ry - 8} Q${cx + rx + 10} ${cy - ry - 6} ${cx + rx + 4} ${cy + ry * 0.9} L${cx + rx - 6} ${cy - 10} Q${cx} ${cy - ry + 10} ${cx - rx + 6} ${cy - 10} Z`}
          fill={hair}
        />
      ) : (
        <path
          d={`M${cx - rx} ${cy - (chibi ? 14 : 8)} Q${cx - rx + 2} ${cy - ry - (style === "buzz" ? 2 : 12)} ${cx} ${cy - ry - (style === "buzz" ? 2 : 10)} Q${cx + rx - 2} ${cy - ry - (style === "buzz" ? 2 : 12)} ${cx + rx} ${cy - (chibi ? 14 : 8)} Q${cx + 10} ${cy - ry + (chibi ? 26 : 16)} ${cx - rx} ${cy - (chibi ? 14 : 8)} Z`}
          fill={hair}
        />
      )}
      {band}
      {mask}
      {face}
      {whiskers}
      {lowerMask}
    </g>
  );
};
