# Edit Director — Life-Story Pipeline

## When to Use

Turn the scene plan and assets into `edit_decisions` with a `life_story`
block that the LifeStory composition renders directly.

## Prerequisites

| Layer | Resource | Purpose |
|-------|----------|---------|
| Schema | `schemas/artifacts/edit_decisions.schema.json` (`life_story`) | Artifact validation |
| Renderer | `remotion-composer/src/lore/types.ts` | Exact props contract |
| Example | `remotion-composer/src/lore/sampleStory.ts` | A complete working story |
| Prior | `scene_plan`, `asset_manifest`, `script` | Shots, files, narration |

## Process

1. **Set** `renderer_family: "life-story"`, `render_runtime: "remotion"`,
   carried forward from the proposal.
2. **Build `life_story.chapters`** in script order. Each chapter: `numeral`,
   `title`, `cardSeconds` (1.6 default, 0 for the prologue/cold open), and
   `shots`.
3. **Time shots to the voice.** Use the word timestamps: each shot starts on
   a sentence or clause boundary; durations sum to the narration length
   within 0.5 s. Put chapter cards in narration pauses (insert a pause in the
   narration if needed).
4. **Fill each shot** from the scene plan: `background.src` or `set`,
   `camera`, `puppets` (with `keys` for expression and pose hits timed to the
   words), `props` with `at` times, `flashback`, `transition` (`cut` by
   default; `flash` for violence, `dip-black` for death or time skips).
5. **Audio:** `narration` = the full narration file (concatenate chapters
   first with `audio_mixer`), `music` = the bed, `musicVolume` ~0.18.
6. **`cuts`:** still required by the schema. Emit one cut per shot (source =
   background path or the shot note) for audit; LifeStory reads only
   `life_story`.
7. **Draft check:** render stills at a few frames
   (`npx remotion still src/index.tsx LifeStory --props=...`) before handing
   off.
