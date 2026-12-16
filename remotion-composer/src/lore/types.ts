/**
 * Data contract for the LifeStory composition ("storybook lore" format).
 *
 * A life story is a list of shots. Each shot is one still-image moment: a
 * painted background, zero or more cutout puppets, and story props (tags,
 * corkboards, newspapers, maps...). Motion comes from slow camera moves,
 * puppet pose/expression swaps and props popping in on cue, not from
 * generated video. Measured on the reference format: median shot 2.2 s,
 * mean 2.9 s, 75% of shots under 3 s.
 *
 * Positions and sizes are percentages of the frame (0-100) so one story
 * renders at any resolution. Times (`at`) are seconds from the shot start.
 */

export type Point = { x: number; y: number };

export type CameraMove =
  | "static"
  | "push-in"
  | "pull-out"
  | "pan-left"
  | "pan-right"
  | "drift-up"
  | { from: CameraKey; to: CameraKey };

export type CameraKey = { scale?: number; x?: number; y?: number };

export type Transition = "cut" | "fade" | "dip-black" | "flash";

/** Built-in cutout expressions, also usable as keys for custom face art. */
export type Expression =
  | "neutral"
  | "smile"
  | "worried"
  | "angry"
  | "sad"
  | "shock"
  | "closed";

export type BuiltinFigure = {
  /** Big-head child design, or the adult realistic-flat design. */
  build: "chibi" | "adult";
  skin?: string;
  hair?: string;
  /** "short" | "buzz" | "long" | "bald" | "cap" | "spiky" */
  hairStyle?: "short" | "buzz" | "long" | "bald" | "cap" | "spiky";
  outfit?: string;
  outfitAccent?: string;
  /** Optional mask drawn over the face (e.g. a painted mask design). */
  mask?: { color: string; pattern?: "half" | "full" | "eyes" | "lower" };
  /** Three thin marks on each cheek. */
  whiskers?: boolean;
  /** Cloth band with a metal plate across the forehead (or slanted over one eye). */
  headband?: { cloth?: string; plate?: string; overEye?: boolean };
};

/** A puppet made from separately drawn layers (PNG/SVG with transparency). */
export type LayeredFigure = {
  body: string;
  head: string;
  /** Face images drawn over the head, one per expression ("neutral" is the fallback). */
  faces?: { expression: string; src: string }[];
  /** Head pivot as % of the body image (where the neck sits). Default 50/18. */
  neck?: Point;
};

export type PuppetKey = {
  at: number;
  expression?: Expression | string;
  /** Degrees. */
  headTilt?: number;
  bodyLean?: number;
  x?: number;
  y?: number;
  /** Swap to a different arm pose / body drawing (layered figures only). */
  body?: string;
};

export type Puppet = {
  id?: string;
  figure: BuiltinFigure | LayeredFigure;
  /** Feet position, % of frame. */
  x: number;
  y: number;
  /** Figure height, % of frame height. */
  height: number;
  flip?: boolean;
  /** Breathing bob + automatic blinks. Default true. */
  idle?: boolean;
  enter?: "none" | "fade" | "slide-left" | "slide-right" | "rise";
  /** Silhouette (dark cut-out) for distant or anonymous figures. */
  silhouette?: boolean;
  keys?: PuppetKey[];
};

type Timed = { at?: number };

export type LoreProp =
  | (Timed & { type: "label"; text: string; x: number; y: number; arrowTo?: Point })
  | (Timed & { type: "source"; text: string })
  | (Timed & { type: "speech"; text: string; x: number; y: number; tailTo: Point; shout?: boolean })
  | (Timed & {
      type: "corkboard";
      headers?: { text: string; x: number; color?: string; at?: number }[];
      photos: { label: string; src?: string; x: number; y: number; at?: number; crossed?: boolean; tint?: string }[];
    })
  | (Timed & {
      type: "newspaper";
      masthead: string;
      headline: string;
      subhead?: string;
      photo?: string;
      accent?: string;
    })
  | (Timed & {
      type: "map";
      route: Point[];
      labels?: { text: string; x: number; y: number }[];
      regions?: { text: string; x: number; y: number }[];
      src?: string;
    })
  | (Timed & {
      type: "dossier";
      stamp: string;
      cards: { label: string; src?: string; crossed?: boolean; circled?: boolean }[];
    })
  | (Timed & { type: "year"; text: string; caption?: string })
  | (Timed & { type: "image"; src: string; x: number; y: number; w: number; enter?: "pop" | "fade" | "slam"; rotate?: number })
  | (Timed & { type: "comment-card"; question: string; author?: string })
  | (Timed & { type: "storybook-end"; question: string; prompt?: string; handle?: string })
  /** Scenery: a giant many-tailed beast drawn behind the puppets. x/y = centre, w = width (% of frame). */
  | (Timed & { type: "beast"; x: number; y: number; w: number; color?: string; eyes?: string; tails?: number; flip?: boolean; enter?: "fade" | "rise" })
  /** Scenery: a cliff of carved stone faces across the top of the frame. */
  | (Timed & { type: "monument"; faces: number; paint?: boolean; newest?: boolean })
  /** Overlay weather/particles. */
  | (Timed & { type: "weather"; kind: "rain" | "embers" | "leaves" | "dust" });

export type Shot = {
  /** Seconds. */
  duration: number;
  background?: { src?: string; color?: string; gradient?: [string, string] };
  /** Built-in painted set used when no background image is given. */
  set?: "room" | "street" | "night" | "desert" | "interior-dark" | "paper" | "village" | "forest" | "waterfall" | "crater" | "mindscape";
  camera?: CameraMove;
  /** Sepia memory look for flashbacks. */
  flashback?: boolean;
  puppets?: Puppet[];
  props?: LoreProp[];
  /** How this shot enters. Default "cut". */
  transition?: Transition;
  /** Free text: what the narration says over this shot (for reviewers). */
  note?: string;
};

export type Chapter = {
  /** Roman numeral or "Prologue". */
  numeral: string;
  title: string;
  shots: Shot[];
  /** Seconds the chapter card holds. Default 1.6. 0 disables the card. */
  cardSeconds?: number;
};

export type LifeStoryProps = {
  chapters: Chapter[];
  narration?: string;
  music?: string;
  /** 0-1. Default 0.18 (music sits well under the voice). */
  musicVolume?: number;
  /** Corner watermark, e.g. "@yourchannel". */
  watermark?: string;
  /** Grain + vignette + paper texture. Default true. */
  filmLook?: boolean;
  /** 0-1. Default 0.5. */
  grain?: number;
};
