import { Weather } from "./Scenery";
import React from "react";
import { AbsoluteFill, Easing, Img, interpolate, random, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { loadAnton, loadPermanentMarker, loadPlayfair, loadSpaceGrotesk, loadSpecialElite } from "../lib/localFonts";
import { resolveAsset } from "../lib/resolveAsset";
import type { LoreProp, Point } from "./types";

const ANTON = loadAnton().fontFamily;
const TYPE = loadSpecialElite().fontFamily;
const MARKER = loadPermanentMarker().fontFamily;
const SERIF = loadPlayfair("normal", ["400", "700", "900"]).fontFamily;
const SANS = loadSpaceGrotesk(["500", "700"]).fontFamily;

export const INK = "#1b120c";
export const PAPER = "#f3e6c8";
export const RED = "#b3261e";

/** 0 -> 1 spring that starts `at` seconds into the shot. */
const useAppear = (at = 0, config = { damping: 13, stiffness: 160, mass: 0.7 }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  return spring({ frame: frame - Math.round(at * fps), fps, config });
};

/** Linear 0 -> 1 over `dur` seconds starting at `at`. */
const useProgress = (at: number, dur: number) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  return interpolate(frame / fps, [at, at + dur], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.inOut(Easing.cubic),
  });
};

const pct = (v: number) => `${v}%`;

/* ------------------------------------------------------------------ tags */

const Tag: React.FC<{ text: string; tilt?: number; size?: number; dark?: boolean; color?: string }> = ({
  text,
  tilt = -2,
  size = 40,
  dark,
  color,
}) => (
  <div
    style={{
      display: "inline-block",
      background: dark ? "#16110d" : "#fbf7ee",
      color: color ?? (dark ? "#efe4cc" : INK),
      border: `3px solid ${INK}`,
      borderRadius: 6,
      padding: `${size * 0.18}px ${size * 0.5}px`,
      fontFamily: ANTON,
      fontSize: size,
      letterSpacing: "0.03em",
      textTransform: "uppercase",
      transform: `rotate(${tilt}deg)`,
      boxShadow: "3px 4px 0 rgba(0,0,0,0.45)",
      whiteSpace: "nowrap",
    }}
  >
    {text}
  </div>
);

const Label: React.FC<{ p: Extract<LoreProp, { type: "label" }> }> = ({ p }) => {
  const s = useAppear(p.at);
  const draw = useProgress((p.at ?? 0) + 0.15, 0.45);
  const tilt = (random(`tilt-${p.text}`) - 0.5) * 6;
  return (
    <AbsoluteFill style={{ pointerEvents: "none" }}>
      {p.arrowTo ? (
        <svg width="100%" height="100%" viewBox="0 0 100 100" preserveAspectRatio="none" style={{ position: "absolute" }}>
          <path
            d={`M${p.x} ${p.y + 3} Q${(p.x + p.arrowTo.x) / 2 + 6} ${Math.min(p.y, p.arrowTo.y) - 4} ${p.arrowTo.x} ${p.arrowTo.y}`}
            fill="none"
            stroke="#fbf7ee"
            strokeWidth={0.35}
            pathLength={1}
            strokeDasharray={1}
            strokeDashoffset={1 - draw}
            vectorEffect="non-scaling-stroke"
            style={{ strokeWidth: 4 }}
          />
        </svg>
      ) : null}
      <div style={{ position: "absolute", left: pct(p.x), top: pct(p.y), transform: `translate(-50%,-50%) scale(${s})` }}>
        <Tag text={p.text} tilt={tilt} />
      </div>
    </AbsoluteFill>
  );
};

const Source: React.FC<{ p: Extract<LoreProp, { type: "source" }> }> = ({ p }) => {
  const o = useProgress(p.at ?? 0, 0.4);
  return (
    <div
      style={{
        position: "absolute",
        right: "2.2%",
        top: "3.2%",
        opacity: o * 0.9,
        background: "rgba(18,13,9,0.85)",
        color: "#e9dcc0",
        border: "1px solid #6b5a44",
        fontFamily: TYPE,
        fontSize: 22,
        letterSpacing: "0.18em",
        textTransform: "uppercase",
        padding: "6px 12px",
      }}
    >
      {p.text}
    </div>
  );
};

/* ---------------------------------------------------------------- speech */

const Speech: React.FC<{ p: Extract<LoreProp, { type: "speech" }> }> = ({ p }) => {
  const s = useAppear(p.at, { damping: 11, stiffness: 200, mass: 0.6 });
  const { width: W, height: H } = useVideoConfig();
  const bx = (p.x / 100) * W;
  const by = (p.y / 100) * H;
  const tx = (p.tailTo.x / 100) * W;
  const ty = (p.tailTo.y / 100) * H;
  const ang = Math.atan2(ty - by, tx - bx);
  const base = 26;
  const b1 = { x: bx + Math.cos(ang + Math.PI / 2) * base * 0.5, y: by + Math.sin(ang + Math.PI / 2) * base * 0.5 };
  const b2 = { x: bx + Math.cos(ang - Math.PI / 2) * base * 0.5, y: by + Math.sin(ang - Math.PI / 2) * base * 0.5 };
  return (
    <AbsoluteFill style={{ pointerEvents: "none", opacity: Math.min(1, s * 1.5) }}>
      <svg width={W} height={H} style={{ position: "absolute" }}>
        <path d={`M${b1.x} ${b1.y} L${tx} ${ty} L${b2.x} ${b2.y} Z`} fill="#fff" stroke={INK} strokeWidth={3} />
      </svg>
      <div
        style={{
          position: "absolute",
          left: bx,
          top: by,
          transform: `translate(-50%,-50%) scale(${s})`,
          background: "#fff",
          border: `3px solid ${INK}`,
          borderRadius: 40,
          padding: p.shout ? "14px 34px" : "14px 26px",
          maxWidth: W * 0.34,
          textAlign: "center",
          fontFamily: p.shout ? ANTON : SANS,
          fontWeight: 700,
          fontSize: p.shout ? 64 : 36,
          lineHeight: 1.15,
          color: INK,
          boxShadow: "4px 5px 0 rgba(0,0,0,0.35)",
        }}
      >
        {p.text}
      </div>
    </AbsoluteFill>
  );
};

/* ------------------------------------------------------------- corkboard */

const corkBackground =
  "radial-gradient(circle at 30% 30%, #c08a4f 0%, #a8733d 55%, #8a5b2c 100%)";

const Polaroid: React.FC<{ label: string; src?: string; at?: number; crossed?: boolean; tint?: string; w: number }> = ({
  label,
  src,
  at = 0,
  crossed,
  tint,
  w,
}) => {
  const s = useAppear(at);
  const cross = useProgress(at + 0.5, 0.35);
  const tilt = (random(`pol-${label}`) - 0.5) * 10;
  return (
    <div
      style={{
        width: w,
        background: "#f7f2e6",
        padding: w * 0.06,
        paddingBottom: w * 0.2,
        transform: `rotate(${tilt}deg) scale(${s})`,
        boxShadow: "4px 6px 10px rgba(0,0,0,0.45)",
        position: "relative",
      }}
    >
      <div style={{ position: "absolute", top: -8, left: "50%", width: 18, height: 18, marginLeft: -9, borderRadius: 9, background: RED, boxShadow: "1px 2px 2px rgba(0,0,0,0.5)" }} />
      <div style={{ width: "100%", aspectRatio: "1 / 1", background: tint ?? "#7b8a6a", overflow: "hidden", position: "relative" }}>
        {src ? (
          <Img src={resolveAsset(src)} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
        ) : (
          <svg viewBox="0 0 100 100" width="100%" height="100%">
            <circle cx={50} cy={40} r={20} fill="#2a1d14" opacity={0.75} />
            <path d="M15 100 Q50 55 85 100 Z" fill="#2a1d14" opacity={0.75} />
          </svg>
        )}
        {crossed ? (
          <svg viewBox="0 0 100 100" width="100%" height="100%" style={{ position: "absolute", inset: 0 }}>
            <path d="M8 8 L92 92 M92 8 L8 92" stroke={RED} strokeWidth={7} strokeLinecap="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - cross} fill="none" />
          </svg>
        ) : null}
      </div>
      <div style={{ fontFamily: MARKER, fontSize: w * 0.12, textAlign: "center", marginTop: w * 0.04, color: INK }}>{label}</div>
    </div>
  );
};

const Corkboard: React.FC<{ p: Extract<LoreProp, { type: "corkboard" }> }> = ({ p }) => {
  const { width: W } = useVideoConfig();
  return (
    <AbsoluteFill style={{ background: corkBackground }}>
      <AbsoluteFill style={{ boxShadow: "inset 0 0 0 26px #4a2f17, inset 0 0 60px rgba(0,0,0,0.6)" }} />
      {(p.headers ?? []).map((h, i) => (
        <HeaderTag key={i} text={h.text} x={h.x} color={h.color} at={h.at ?? p.at} />
      ))}
      {p.photos.map((ph, i) => (
        <div key={i} style={{ position: "absolute", left: pct(ph.x), top: pct(ph.y), transform: "translate(-50%,-50%)" }}>
          <Polaroid label={ph.label} src={ph.src} at={ph.at} crossed={ph.crossed} tint={ph.tint} w={W * 0.085} />
        </div>
      ))}
    </AbsoluteFill>
  );
};

const HeaderTag: React.FC<{ text: string; x: number; color?: string; at?: number }> = ({ text, x, color, at }) => {
  const s = useAppear(at);
  return (
    <div style={{ position: "absolute", left: pct(x), top: "9%", transform: `translate(-50%,-50%) scale(${s})` }}>
      <Tag text={text} color={color} size={36} />
    </div>
  );
};

/* ------------------------------------------------------------- newspaper */

const Newspaper: React.FC<{ p: Extract<LoreProp, { type: "newspaper" }> }> = ({ p }) => {
  const s = useAppear(p.at, { damping: 15, stiffness: 120, mass: 0.9 });
  const { width: W, height: H } = useVideoConfig();
  const spin = interpolate(s, [0, 1], [-200, -3]);
  const scale = interpolate(s, [0, 1], [2.2, 1]);
  return (
    <AbsoluteFill style={{ background: "radial-gradient(circle, #4a3420 0%, #1e140c 100%)", alignItems: "center", justifyContent: "center" }}>
      <div
        style={{
          width: W * 0.42,
          minHeight: H * 0.78,
          background: PAPER,
          padding: W * 0.02,
          transform: `rotate(${spin}deg) scale(${scale})`,
          opacity: Math.min(1, s * 2),
          boxShadow: "10px 14px 30px rgba(0,0,0,0.6)",
          color: INK,
        }}
      >
        <div style={{ fontFamily: SERIF, fontWeight: 900, fontSize: W * 0.03, textAlign: "center", borderBottom: `3px double ${INK}`, paddingBottom: 6 }}>
          {p.masthead}
        </div>
        <div style={{ fontFamily: ANTON, fontSize: W * 0.042, lineHeight: 1.0, textAlign: "center", marginTop: 14, color: INK, textTransform: "uppercase" }}>
          {p.headline.split("|").map((line, i) => (
            <div key={i} style={{ color: i > 0 && p.accent ? p.accent : INK }}>
              {line}
            </div>
          ))}
        </div>
        {p.subhead ? (
          <div style={{ fontFamily: TYPE, fontSize: W * 0.011, textAlign: "center", marginTop: 8 }}>{p.subhead}</div>
        ) : null}
        <div style={{ display: "flex", gap: 14, marginTop: 16 }}>
          <div style={{ flex: "0 0 45%", aspectRatio: "4 / 5", background: "#b9ad94", border: `2px solid ${INK}`, overflow: "hidden" }}>
            {p.photo ? (
              <Img src={resolveAsset(p.photo)} style={{ width: "100%", height: "100%", objectFit: "cover", filter: "grayscale(1) contrast(1.1)" }} />
            ) : null}
          </div>
          <div style={{ flex: 1, display: "flex", flexDirection: "column", gap: 9 }}>
            {Array.from({ length: 12 }).map((_, i) => (
              <div key={i} style={{ height: 7, background: "#5b4c3a", opacity: 0.55, width: `${70 + random(`np-${i}`) * 30}%` }} />
            ))}
          </div>
        </div>
      </div>
    </AbsoluteFill>
  );
};

/* ------------------------------------------------------------------- map */

const MapRoute: React.FC<{ p: Extract<LoreProp, { type: "map" }> }> = ({ p }) => {
  const draw = useProgress((p.at ?? 0) + 0.2, 1.4);
  const pin = useAppear((p.at ?? 0) + 1.5);
  const end = p.route[p.route.length - 1];
  const d = p.route.map((pt, i) => `${i === 0 ? "M" : "L"}${pt.x} ${pt.y}`).join(" ");
  return (
    <AbsoluteFill style={{ background: "radial-gradient(circle at 50% 40%, #e8d6ae 0%, #cdb17e 70%, #9c7f4f 100%)" }}>
      {p.src ? <Img src={resolveAsset(p.src)} style={{ width: "100%", height: "100%", objectFit: "cover", opacity: 0.9 }} /> : <MapDoodle />}
      <svg width="100%" height="100%" viewBox="0 0 100 100" preserveAspectRatio="none" style={{ position: "absolute", inset: 0 }}>
        <path d={d} fill="none" stroke={RED} style={{ strokeWidth: 5 }} vectorEffect="non-scaling-stroke" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - draw} strokeLinecap="round" />
      </svg>
      <div style={{ position: "absolute", left: pct(end.x), top: pct(end.y), transform: `translate(-50%,-100%) scale(${pin})`, transformOrigin: "50% 100%" }}>
        <svg width={34} height={46} viewBox="0 0 34 46">
          <path d="M17 45 C17 45 2 26 2 16 A15 15 0 0 1 32 16 C32 26 17 45 17 45 Z" fill={RED} stroke={INK} strokeWidth={2.5} />
          <circle cx={17} cy={16} r={6} fill="#fbf7ee" />
        </svg>
      </div>
      {(p.regions ?? []).map((r, i) => (
        <div key={i} style={{ position: "absolute", left: pct(r.x), top: pct(r.y), transform: "translate(-50%,-50%)", fontFamily: SERIF, fontStyle: "italic", fontSize: 30, letterSpacing: "0.3em", color: "#5b4630", textTransform: "uppercase" }}>
          {r.text}
        </div>
      ))}
      {(p.labels ?? []).map((l, i) => (
        <MapLabel key={i} text={l.text} x={l.x} y={l.y} at={(p.at ?? 0) + 1.6 + i * 0.2} />
      ))}
    </AbsoluteFill>
  );
};

const MapLabel: React.FC<{ text: string; x: number; y: number; at: number }> = ({ text, x, y, at }) => {
  const s = useAppear(at);
  return (
    <div style={{ position: "absolute", left: pct(x), top: pct(y), transform: `translate(-50%,-50%) scale(${s})` }}>
      <Tag text={text} size={32} />
    </div>
  );
};

/** Hand-drawn generic coastline so a map works with no art. */
const MapDoodle: React.FC = () => (
  <svg width="100%" height="100%" viewBox="0 0 100 100" preserveAspectRatio="none" style={{ position: "absolute", inset: 0 }}>
    <path d="M0 30 Q12 26 18 34 T34 40 Q40 52 36 62 T46 80 Q52 92 60 100 L0 100 Z" fill="#d9c08e" stroke="#7a6040" strokeWidth={0.3} />
    <path d="M100 18 Q86 22 80 30 T70 44 Q74 56 82 60 T100 70 Z" fill="#d9c08e" stroke="#7a6040" strokeWidth={0.3} />
    <path d="M0 55 Q20 50 30 58" fill="none" stroke="#7a6040" strokeWidth={0.2} strokeDasharray="1 1" />
  </svg>
);

/* --------------------------------------------------------------- dossier */

const Dossier: React.FC<{ p: Extract<LoreProp, { type: "dossier" }> }> = ({ p }) => {
  const at = p.at ?? 0;
  const stamp = useAppear(at + 0.35 + p.cards.length * 0.15, { damping: 9, stiffness: 260, mass: 0.6 });
  const mark = useProgress(at + 1.2 + p.cards.length * 0.15, 0.5);
  const { width: W } = useVideoConfig();
  const cw = Math.min(W * 0.16, (W * 0.8) / Math.max(1, p.cards.length));
  return (
    <AbsoluteFill style={{ background: "#2a1d12", alignItems: "center", justifyContent: "center" }}>
      <div style={{ position: "absolute", inset: "7% 5%", background: "linear-gradient(#d8b878, #c7a25e)", borderRadius: 10, boxShadow: "inset 0 0 40px rgba(0,0,0,0.35), 8px 10px 20px rgba(0,0,0,0.5)" }} />
      <div style={{ display: "flex", gap: W * 0.018, marginTop: "6%" }}>
        {p.cards.map((c, i) => (
          <DossierCard key={i} c={c} w={cw} at={at + 0.1 + i * 0.15} mark={mark} />
        ))}
      </div>
      <div
        style={{
          position: "absolute",
          top: "14%",
          left: "50%",
          transform: `translate(-50%,-50%) rotate(-4deg) scale(${interpolate(stamp, [0, 1], [2.4, 1])})`,
          opacity: Math.min(1, stamp * 3),
          border: `6px solid ${RED}`,
          color: RED,
          fontFamily: ANTON,
          fontSize: W * 0.045,
          padding: "2px 26px",
          letterSpacing: "0.05em",
          textTransform: "uppercase",
          mixBlendMode: "multiply",
        }}
      >
        {p.stamp}
      </div>
    </AbsoluteFill>
  );
};

const DossierCard: React.FC<{ c: { label: string; src?: string; crossed?: boolean; circled?: boolean }; w: number; at: number; mark: number }> = ({
  c,
  w,
  at,
  mark,
}) => {
  const s = useAppear(at);
  return (
    <div style={{ width: w, background: "#f4efe2", padding: 8, transform: `scale(${s}) rotate(${(random(`dc-${c.label}`) - 0.5) * 5}deg)`, boxShadow: "3px 5px 8px rgba(0,0,0,0.4)" }}>
      <div style={{ position: "relative", aspectRatio: "3 / 4", background: "#8f8a7c", overflow: "hidden" }}>
        {c.src ? (
          <Img src={resolveAsset(c.src)} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
        ) : (
          <svg viewBox="0 0 100 133" width="100%" height="100%">
            <circle cx={50} cy={52} r={24} fill="#2a1d14" opacity={0.7} />
            <path d="M10 133 Q50 75 90 133 Z" fill="#2a1d14" opacity={0.7} />
          </svg>
        )}
        <svg viewBox="0 0 100 133" width="100%" height="100%" style={{ position: "absolute", inset: 0 }}>
          {c.crossed ? <path d="M10 12 L90 120 M90 12 L10 120" stroke={RED} strokeWidth={6} strokeLinecap="round" fill="none" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - mark} /> : null}
          {c.circled ? <ellipse cx={50} cy={66} rx={46} ry={62} stroke={RED} strokeWidth={4} fill="none" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - mark} /> : null}
        </svg>
      </div>
      <div style={{ fontFamily: TYPE, fontSize: w * 0.11, textAlign: "center", marginTop: 6, color: INK, textTransform: "uppercase", letterSpacing: "0.1em" }}>{c.label}</div>
    </div>
  );
};

/* ------------------------------------------------------------ year card */

const Year: React.FC<{ p: Extract<LoreProp, { type: "year" }> }> = ({ p }) => {
  const s = useAppear(p.at, { damping: 16, stiffness: 90, mass: 1 });
  const { width: W } = useVideoConfig();
  return (
    <AbsoluteFill style={{ alignItems: "center", justifyContent: "center", flexDirection: "column", gap: 10 }}>
      {p.caption ? <Tag text={p.caption} size={34} dark /> : null}
      <div style={{ fontFamily: ANTON, fontSize: W * 0.11, color: "#f4ead2", letterSpacing: "0.04em", opacity: s, transform: `scale(${interpolate(s, [0, 1], [1.25, 1])})`, textShadow: "0 6px 0 #1b120c, 0 0 40px rgba(0,0,0,0.6)" }}>
        {p.text}
      </div>
    </AbsoluteFill>
  );
};

/* ---------------------------------------------------------------- image */

const ImageProp: React.FC<{ p: Extract<LoreProp, { type: "image" }> }> = ({ p }) => {
  const s = useAppear(p.at, p.enter === "slam" ? { damping: 10, stiffness: 260, mass: 0.6 } : undefined);
  const scale = p.enter === "fade" ? 1 : p.enter === "slam" ? interpolate(s, [0, 1], [1.8, 1]) : s;
  return (
    <div style={{ position: "absolute", left: pct(p.x), top: pct(p.y), width: pct(p.w), transform: `translate(-50%,-50%) rotate(${p.rotate ?? 0}deg) scale(${scale})`, opacity: p.enter === "fade" ? s : Math.min(1, s * 2) }}>
      <Img src={resolveAsset(p.src)} style={{ width: "100%" }} />
    </div>
  );
};

/* --------------------------------------------------------- comment card */

const CommentCard: React.FC<{ p: Extract<LoreProp, { type: "comment-card" }> }> = ({ p }) => {
  const s = useAppear(p.at);
  const typed = useProgress((p.at ?? 0) + 0.4, 1.2);
  const { width: W } = useVideoConfig();
  const text = "Add a comment...";
  return (
    <AbsoluteFill style={{ alignItems: "center", justifyContent: "flex-start", paddingTop: "6%" }}>
      <div style={{ width: W * 0.42, background: "rgba(22,17,13,0.94)", border: "1px solid #5a4a38", borderRadius: 14, padding: "18px 24px", transform: `translateY(${(1 - s) * -40}px)`, opacity: s, color: "#efe4cc", fontFamily: SANS, boxShadow: "0 10px 30px rgba(0,0,0,0.5)" }}>
        <div style={{ fontFamily: SERIF, fontWeight: 700, fontSize: 28 }}>{p.question}</div>
        <div style={{ marginTop: 12, borderBottom: "1px solid #6b5a44", paddingBottom: 6, color: "#a8977c", fontSize: 20 }}>{text.slice(0, Math.round(typed * text.length))}</div>
        {p.author ? (
          <div style={{ marginTop: 12, fontSize: 20, display: "flex", gap: 10, alignItems: "center" }}>
            <div style={{ width: 28, height: 28, borderRadius: 14, background: "#8a6a44" }} />
            <b>{p.author}</b>
          </div>
        ) : null}
      </div>
    </AbsoluteFill>
  );
};

/* ------------------------------------------------------ storybook ending */

const StorybookEnd: React.FC<{ p: Extract<LoreProp, { type: "storybook-end" }> }> = ({ p }) => {
  const open = useAppear(p.at, { damping: 18, stiffness: 70, mass: 1 });
  const frame = useCurrentFrame();
  const flame = 1 + Math.sin(frame * 0.7) * 0.06 + (random(`fl-${Math.floor(frame / 3)}`) - 0.5) * 0.08;
  const { width: W, height: H } = useVideoConfig();
  const pageW = W * 0.28;
  const pageH = H * 0.72;
  return (
    <AbsoluteFill style={{ background: "radial-gradient(circle at 30% 45%, #3a2616 0%, #120b06 75%)", alignItems: "center", justifyContent: "center" }}>
      {/* candle */}
      <div style={{ position: "absolute", left: "12%", top: "38%", width: 26, height: H * 0.2, background: "#efe6d2", borderRadius: 4 }} />
      <div style={{ position: "absolute", left: "12%", top: "38%", marginLeft: 3, marginTop: -44, width: 20, height: 40, borderRadius: "50% 50% 50% 50% / 60% 60% 40% 40%", background: "radial-gradient(circle at 50% 70%, #fff6c8, #ffb12e 60%, rgba(255,120,0,0))", transform: `scale(${flame})` }} />
      <div style={{ position: "absolute", left: "4%", top: "20%", width: W * 0.25, height: W * 0.25, borderRadius: "50%", background: "radial-gradient(circle, rgba(255,190,90,0.22), rgba(255,190,90,0))" }} />
      <div style={{ display: "flex", transform: `scale(${interpolate(open, [0, 1], [0.92, 1])})`, opacity: open }}>
        <div style={{ width: pageW, height: pageH, background: PAPER, borderRadius: "8px 0 0 8px", padding: pageW * 0.1, boxShadow: "inset -18px 0 30px rgba(0,0,0,0.18)", color: INK, display: "flex", flexDirection: "column", alignItems: "center", gap: 18 }}>
          <div style={{ fontFamily: SERIF, fontWeight: 900, fontSize: pageW * 0.085, textAlign: "center", marginTop: pageH * 0.08 }}>{p.question}</div>
          {p.prompt ? <div style={{ fontFamily: SERIF, fontStyle: "italic", fontSize: pageW * 0.05, textAlign: "center" }}>{p.prompt}</div> : null}
          {p.handle ? <div style={{ marginTop: "auto", fontFamily: TYPE, fontSize: pageW * 0.055, color: RED }}>{p.handle}</div> : null}
        </div>
        <div style={{ width: pageW, height: pageH, background: PAPER, borderRadius: "0 8px 8px 0", padding: pageW * 0.1, boxShadow: "inset 18px 0 30px rgba(0,0,0,0.18)", display: "flex", flexDirection: "column", alignItems: "center" }}>
          <div style={{ fontFamily: SERIF, fontStyle: "italic", fontSize: pageW * 0.05, color: "#6b5a44" }}>the next life</div>
          <div style={{ marginTop: 14, width: "100%", height: "38%", border: "3px dashed #8a7658" }} />
        </div>
      </div>
    </AbsoluteFill>
  );
};

/* -------------------------------------------------------------- dispatch */

export const LorePropView: React.FC<{ p: LoreProp }> = ({ p }) => {
  switch (p.type) {
    case "label":
      return <Label p={p} />;
    case "source":
      return <Source p={p} />;
    case "speech":
      return <Speech p={p} />;
    case "corkboard":
      return <Corkboard p={p} />;
    case "newspaper":
      return <Newspaper p={p} />;
    case "map":
      return <MapRoute p={p} />;
    case "dossier":
      return <Dossier p={p} />;
    case "year":
      return <Year p={p} />;
    case "image":
      return <ImageProp p={p} />;
    case "comment-card":
      return <CommentCard p={p} />;
    case "storybook-end":
      return <StorybookEnd p={p} />;
    case "weather":
      return <Weather p={p} />;
    default:
      return null;
  }
};

/** Full-frame props replace the shot's set; everything else overlays it. */
export const FULL_FRAME_PROPS = new Set(["corkboard", "newspaper", "map", "dossier", "storybook-end"]);

export { Tag, ANTON, TYPE, SERIF };
export type { Point };
