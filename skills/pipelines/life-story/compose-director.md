# Compose Director — Life-Story Pipeline

## When to Use

Render the final video with `video_compose` and verify it against the format.

## Prerequisites

| Layer | Resource | Purpose |
|-------|----------|---------|
| Tool | `video_compose` (Remotion path, `renderer_family: life-story` → `LifeStory`) | Render |
| Tools | `scene_detect`, `frame_sampler`, `audio_mixer` | Verification and loudness |
| Prior | `edit_decisions` with `life_story` | Props |

## Runtime Routing

Route by the locked `edit_decisions.render_runtime`; never swap it silently.

- `render_runtime: "remotion"` (normal): render the `LifeStory` composition as
  below.
- `render_runtime: "hyperframes"`: there is no LifeStory port for
  HyperFrames. Stop and surface this to the user; only continue if they
  approved hand-built HyperFrames shots at proposal and those exist, and use
  `hyperframes_compose` (lint and validate before rendering).

## Process

1. **Render:** `video_compose` with `edit_decisions`; it stages local media
   (`narration`, `music`, `src`, `body`, `head`, `photo`) and renders the
   `LifeStory` composition. If Remotion cannot download its browser, pass
   `remotion_browser_executable` (a local Chromium / headless shell).
2. **Draft first** at `scale` 0.5 if the runtime is long; full scale for
   final.
3. **Verify pacing:** run `scene_detect` on the render; median shot 2-3 s,
   mean under 3.5 s. Report per-chapter averages.
4. **Verify look:** `frame_sampler` every 10 s; check characters on-model,
   tags readable at 720p, film look present.
5. **Verify audio:** integrated loudness about -16 to -14 LUFS; voice clear
   over music. Normalise with `audio_mixer` / ffmpeg `loudnorm` if needed.
6. **Write** `render_report` and `final_review` with the measured numbers.
