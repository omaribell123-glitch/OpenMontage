import React from "react";
import { Img, interpolate, random, useCurrentFrame, useVideoConfig, Easing } from "remotion";
import { resolveAsset } from "../lib/resolveAsset";
import { FIGURE_VIEWBOX, FigureBody, FigureHead, neckPoint } from "./CutoutFigure";
import type { BuiltinFigure, LayeredFigure, Puppet as PuppetSpec, PuppetKey } from "./types";

const isBuiltin = (f: PuppetSpec["figure"]): f is BuiltinFigure => "build" in f;

/** Numeric keys ease over 0.25 s (a cutout "pose hit"); expression and body art snap. */
const POSE_EASE_S = 0.25;

const sampleNumber = (keys: PuppetKey[], t: number, field: "headTilt" | "bodyLean" | "x" | "y", base: number) => {
  let value = base;
  let prev = base;
  for (const k of keys) {
    const v = k[field];
    if (v === undefined) continue;
    if (t >= k.at + POSE_EASE_S) {
      value = v;
      prev = v;
    } else if (t >= k.at) {
      value = interpolate(t, [k.at, k.at + POSE_EASE_S], [prev, v], { easing: Easing.out(Easing.cubic) });
      prev = v;
    }
  }
  return value;
};

const sampleSnap = (keys: PuppetKey[], t: number, field: "expression" | "body"): string | undefined => {
  let value: string | undefined;
  for (const k of keys) if (t >= k.at && k[field] !== undefined) value = k[field] as string;
  return value;
};

export const Puppet: React.FC<{ spec: PuppetSpec; index: number }> = ({ spec, index }) => {
  const frame = useCurrentFrame();
  const { fps, height: H, width: W } = useVideoConfig();
  const t = frame / fps;
  const keys = [...(spec.keys ?? [])].sort((a, b) => a.at - b.at);
  const idle = spec.idle !== false;

  const x = sampleNumber(keys, t, "x", spec.x);
  const y = sampleNumber(keys, t, "y", spec.y);
  const headTilt = sampleNumber(keys, t, "headTilt", 0);
  const bodyLean = sampleNumber(keys, t, "bodyLean", 0);
  let expression = sampleSnap(keys, t, "expression") ?? "neutral";

  // Blink for ~4 frames every 2.6-4.2 s, offset per puppet.
  if (idle && (expression === "neutral" || expression === "worried" || expression === "angry")) {
    const period = 2.6 + random(`blink-${index}`) * 1.6;
    const phase = (t + random(`blink-off-${index}`) * period) % period;
    if (phase < 4 / fps) expression = "closed";
  }
  const bob = idle ? Math.sin((t + index) * 2 * Math.PI * 0.35) * 0.006 : 0;

  const enterT = interpolate(t, [0, 0.4], [0, 1], { extrapolateRight: "clamp", easing: Easing.out(Easing.cubic) });
  const enter = spec.enter ?? "none";
  const enterDx = enter === "slide-left" ? (1 - enterT) * -12 : enter === "slide-right" ? (1 - enterT) * 12 : 0;
  const enterDy = enter === "rise" ? (1 - enterT) * 6 : 0;
  const opacity = enter === "none" ? 1 : enterT;

  const hPx = (spec.height / 100) * H;
  const wPx = (hPx * FIGURE_VIEWBOX.w) / FIGURE_VIEWBOX.h;
  const left = ((x + enterDx) / 100) * W - wPx / 2;
  const top = ((y + enterDy) / 100) * H - hPx * (1 + bob);

  const style: React.CSSProperties = {
    position: "absolute",
    left,
    top,
    width: wPx,
    height: hPx,
    opacity,
    transform: `scaleX(${spec.flip ? -1 : 1})`,
    filter: spec.silhouette ? "brightness(0.25)" : "drop-shadow(0 6px 6px rgba(0,0,0,0.35))",
  };

  if (isBuiltin(spec.figure)) {
    const f = spec.figure;
    const neck = neckPoint(f.build);
    return (
      <div style={style}>
        <svg viewBox={`0 0 ${FIGURE_VIEWBOX.w} ${FIGURE_VIEWBOX.h}`} width="100%" height="100%" overflow="visible">
          <g transform={`rotate(${bodyLean} 100 400)`}>
            <FigureBody f={f} silhouette={spec.silhouette} />
            <g transform={`rotate(${headTilt} ${neck.x} ${neck.y})`}>
              <FigureHead f={f} expression={expression} silhouette={spec.silhouette} />
            </g>
          </g>
        </svg>
      </div>
    );
  }

  const f = spec.figure as LayeredFigure;
  const neck = f.neck ?? { x: 50, y: 18 };
  const bodySrc = sampleSnap(keys, t, "body") ?? f.body;
  const faceSrc = (f.faces?.find((x) => x.expression === expression) ?? f.faces?.find((x) => x.expression === "neutral"))?.src;
  const layer: React.CSSProperties = { position: "absolute", inset: 0, width: "100%", height: "100%", objectFit: "contain" };
  return (
    <div style={style}>
      <div style={{ position: "absolute", inset: 0, transform: `rotate(${bodyLean}deg)`, transformOrigin: "50% 100%" }}>
        <Img src={resolveAsset(bodySrc)} style={layer} />
        <div style={{ position: "absolute", inset: 0, transform: `rotate(${headTilt}deg)`, transformOrigin: `${neck.x}% ${neck.y}%` }}>
          <Img src={resolveAsset(f.head)} style={layer} />
          {faceSrc ? <Img src={resolveAsset(faceSrc)} style={layer} /> : null}
        </div>
      </div>
    </div>
  );
};
