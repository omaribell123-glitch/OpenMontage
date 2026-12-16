import React from "react";
import {
  AbsoluteFill,
  CalculateMetadataFunction,
  Easing,
  Img,
  interpolate,
  Sequence,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { Audio } from "@remotion/media";
import { resolveAsset } from "../lib/resolveAsset";
import { FilmLook } from "./FilmLook";
import { FULL_FRAME_PROPS, LorePropView, ANTON, SERIF } from "./Props";
import { Puppet } from "./Puppet";
import { BuiltinSet } from "./Sets";
import { SCENERY_PROPS, SceneryView } from "./Scenery";
import type { CameraKey, CameraMove, Chapter, LifeStoryProps, Shot } from "./types";

/**
 * LifeStory: the "storybook lore" format. A character's whole life told in
 * second person, chapter by chapter, as fast-cut illustrated stills with
 * cutout puppets, story props and a film finish.
 *
 * Shots play back to back. Each chapter can open with a short chapter card
 * (numeral + title). Narration and music are single tracks laid over the
 * whole timeline; time shots to the narration (see skills/creative/
 * life-story-format.md).
 */

export const DEFAULT_CARD_SECONDS = 1.6;

type TimelineItem =
  | { kind: "card"; chapter: Chapter; from: number; frames: number }
  | { kind: "shot"; shot: Shot; from: number; frames: number; chapterIndex: number };

export const buildTimeline = (chapters: Chapter[], fps: number) => {
  const items: TimelineItem[] = [];
  let cursor = 0;
  chapters.forEach((chapter, chapterIndex) => {
    const card = chapter.cardSeconds ?? DEFAULT_CARD_SECONDS;
    if (card > 0) {
      const frames = Math.max(1, Math.round(card * fps));
      items.push({ kind: "card", chapter, from: cursor, frames });
      cursor += frames;
    }
    for (const shot of chapter.shots) {
      const frames = Math.max(1, Math.round(shot.duration * fps));
      items.push({ kind: "shot", shot, from: cursor, frames, chapterIndex });
      cursor += frames;
    }
  });
  return { items, totalFrames: Math.max(1, cursor) };
};

export const calculateLifeStoryMetadata: CalculateMetadataFunction<LifeStoryProps> = ({ props }) => {
  const fps = 30;
  return { durationInFrames: buildTimeline(props.chapters, fps).totalFrames, fps };
};

const CAMERA_PRESETS: Record<Exclude<CameraMove, object>, { from: CameraKey; to: CameraKey }> = {
  static: { from: { scale: 1.02 }, to: { scale: 1.02 } },
  "push-in": { from: { scale: 1.0 }, to: { scale: 1.1 } },
  "pull-out": { from: { scale: 1.12 }, to: { scale: 1.0 } },
  "pan-left": { from: { scale: 1.08, x: 3 }, to: { scale: 1.08, x: -3 } },
  "pan-right": { from: { scale: 1.08, x: -3 }, to: { scale: 1.08, x: 3 } },
  "drift-up": { from: { scale: 1.08, y: 3 }, to: { scale: 1.08, y: -2 } },
};

const Camera: React.FC<{ move?: CameraMove; children: React.ReactNode }> = ({ move = "push-in", children }) => {
  const frame = useCurrentFrame();
  const { durationInFrames } = useVideoConfig();
  const { from, to } = typeof move === "string" ? CAMERA_PRESETS[move] : move;
  const t = interpolate(frame, [0, Math.max(1, durationInFrames - 1)], [0, 1], {
    extrapolateRight: "clamp",
    easing: Easing.inOut(Easing.sin),
  });
  const lerp = (a = 0, b = 0) => a + (b - a) * t;
  const scale = lerp(from.scale ?? 1, to.scale ?? 1);
  const x = lerp(from.x, to.x);
  const y = lerp(from.y, to.y);
  return (
    <AbsoluteFill style={{ transform: `translate(${x}%, ${y}%) scale(${scale})`, transformOrigin: "50% 50%" }}>
      {children}
    </AbsoluteFill>
  );
};

const Transition: React.FC<{ kind: Shot["transition"] }> = ({ kind }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  if (!kind || kind === "cut") return null;
  const len = kind === "flash" ? 0.18 : 0.35;
  const o = interpolate(frame / fps, [0, len], [1, 0], { extrapolateRight: "clamp" });
  const color = kind === "flash" ? "#fff8e6" : "#000";
  return <AbsoluteFill style={{ background: color, opacity: o }} />;
};

const ShotView: React.FC<{ shot: Shot; grain: number; filmLook: boolean }> = ({ shot, grain, filmLook }) => {
  const props = shot.props ?? [];
  const full = props.filter((p) => FULL_FRAME_PROPS.has(p.type));
  const scenery = props.filter((p) => SCENERY_PROPS.has(p.type));
  const overlay = props.filter((p) => !FULL_FRAME_PROPS.has(p.type) && !SCENERY_PROPS.has(p.type));
  const bg = shot.background;
  return (
    <AbsoluteFill style={{ background: "#120b06", overflow: "hidden" }}>
      <Camera move={shot.camera}>
        {full.length === 0 ? (
          bg?.src ? (
            <Img src={resolveAsset(bg.src)} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
          ) : bg?.color || bg?.gradient ? (
            <AbsoluteFill style={{ background: bg.gradient ? `linear-gradient(${bg.gradient[0]}, ${bg.gradient[1]})` : bg.color }} />
          ) : (
            <BuiltinSet set={shot.set ?? "paper"} />
          )
        ) : null}
        {full.map((p, i) => (
          <LorePropView key={`f${i}`} p={p} />
        ))}
        {scenery.map((p, i) => (
          <SceneryView key={`s${i}`} p={p} />
        ))}
        {(shot.puppets ?? []).map((pp, i) => (
          <Puppet key={pp.id ?? i} spec={pp} index={i} />
        ))}
      </Camera>
      {overlay.map((p, i) => (
        <LorePropView key={`o${i}`} p={p} />
      ))}
      {filmLook ? <FilmLook grain={grain} flashback={shot.flashback} /> : null}
      <Transition kind={shot.transition} />
    </AbsoluteFill>
  );
};

const ChapterCard: React.FC<{ chapter: Chapter }> = ({ chapter }) => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames, width } = useVideoConfig();
  const inO = interpolate(frame, [0, 0.35 * fps], [0, 1], { extrapolateRight: "clamp" });
  const outO = interpolate(frame, [durationInFrames - 0.3 * fps, durationInFrames], [1, 0], { extrapolateLeft: "clamp" });
  const rule = interpolate(frame, [0.1 * fps, 0.7 * fps], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.out(Easing.cubic) });
  return (
    <AbsoluteFill style={{ background: "radial-gradient(circle, #2a1c10 0%, #0c0805 80%)", alignItems: "center", justifyContent: "center", opacity: Math.min(inO, outO) }}>
      <div style={{ fontFamily: SERIF, fontStyle: "italic", fontSize: width * 0.022, color: "#c9a46a", letterSpacing: "0.3em", textTransform: "uppercase" }}>{chapter.numeral}</div>
      <div style={{ height: 3, width: width * 0.18 * rule, background: "#8a2a1e", margin: "16px 0" }} />
      <div style={{ fontFamily: ANTON, fontSize: width * 0.05, color: "#f1e6cc", letterSpacing: "0.04em", textTransform: "uppercase", textShadow: "0 4px 0 #000" }}>{chapter.title}</div>
    </AbsoluteFill>
  );
};

export const LifeStory: React.FC<LifeStoryProps> = ({
  chapters,
  narration,
  music,
  musicVolume = 0.18,
  watermark,
  filmLook = true,
  grain = 0.5,
}) => {
  const { fps, width } = useVideoConfig();
  const { items } = buildTimeline(chapters, fps);
  return (
    <AbsoluteFill style={{ background: "#000" }}>
      {items.map((item, i) =>
        item.kind === "card" ? (
          <Sequence key={i} from={item.from} durationInFrames={item.frames} name={`Chapter ${item.chapter.numeral}`}>
            <ChapterCard chapter={item.chapter} />
            {filmLook ? <FilmLook grain={grain} /> : null}
          </Sequence>
        ) : (
          <Sequence key={i} from={item.from} durationInFrames={item.frames} name={item.shot.note ?? `Shot ${i}`}>
            <ShotView shot={item.shot} grain={grain} filmLook={filmLook} />
          </Sequence>
        ),
      )}
      {watermark ? (
        <div style={{ position: "absolute", left: "1.6%", top: "2.4%", fontFamily: SERIF, fontSize: width * 0.0105, color: "rgba(240,228,204,0.55)" }}>{watermark}</div>
      ) : null}
      {narration ? <Audio src={resolveAsset(narration)} /> : null}
      {music ? <Audio src={resolveAsset(music)} volume={musicVolume} loop /> : null}
    </AbsoluteFill>
  );
};
