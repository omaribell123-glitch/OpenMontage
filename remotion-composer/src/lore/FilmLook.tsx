import React from "react";
import { AbsoluteFill, random, useCurrentFrame } from "remotion";

/**
 * The aged-storybook finish laid over every shot: animated film grain, a warm
 * paper tint, a heavy vignette and a faint exposure flicker. Grain re-seeds
 * every 2 frames (12-15 fps "on twos"), which reads as film rather than noise.
 */
export const FilmLook: React.FC<{ grain?: number; flashback?: boolean }> = ({
  grain = 0.5,
  flashback = false,
}) => {
  const frame = useCurrentFrame();
  const step = Math.floor(frame / 2);
  const seed = Math.floor(random(`grain-${step}`) * 1000);
  const flicker = 0.03 * (random(`flicker-${step}`) - 0.5);
  const filterId = `lore-grain-${step}`;

  return (
    <AbsoluteFill style={{ pointerEvents: "none" }}>
      {flashback ? (
        <AbsoluteFill style={{ background: "#7a5a2e", mixBlendMode: "color", opacity: 0.85 }} />
      ) : null}
      {/* warm paper tint */}
      <AbsoluteFill style={{ background: "#c9a46a", mixBlendMode: "multiply", opacity: flashback ? 0.35 : 0.14 }} />
      <AbsoluteFill style={{ opacity: grain * 0.55, mixBlendMode: "overlay" }}>
        <svg width="100%" height="100%" preserveAspectRatio="none">
          <filter id={filterId}>
            <feTurbulence type="fractalNoise" baseFrequency="0.85" numOctaves="2" seed={seed} stitchTiles="stitch" />
            <feColorMatrix type="saturate" values="0" />
          </filter>
          <rect width="100%" height="100%" filter={`url(#${filterId})`} />
        </svg>
      </AbsoluteFill>
      {/* vignette */}
      <AbsoluteFill
        style={{
          background:
            "radial-gradient(ellipse at center, rgba(0,0,0,0) 45%, rgba(10,6,2,0.55) 85%, rgba(5,3,1,0.85) 100%)",
        }}
      />
      <AbsoluteFill style={{ background: flicker > 0 ? "#fff" : "#000", opacity: Math.abs(flicker) }} />
    </AbsoluteFill>
  );
};
