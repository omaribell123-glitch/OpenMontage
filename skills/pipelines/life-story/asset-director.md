# Asset Director — Life-Story Pipeline

## When to Use

Produce the narration, character art, backgrounds, prop photos and music.

## Prerequisites

| Layer | Resource | Purpose |
|-------|----------|---------|
| Schema | `schemas/artifacts/asset_manifest.schema.json` | Artifact validation |
| Prior | `scene_plan`, `script`, `proposal_packet` | What to make, budget |
| Playbook | `styles/storybook-lore.yaml` § asset_generation | Prompt prefix, anchors |
| Tools | `tts_selector`/`piper_tts`, `image_selector`, `bg_remove`, `music_gen`/`music_library`, `transcriber` | Production |

## Process

1. **Narration first.** One voice for the whole script. Free local default:
   `chatterbox_tts` (keeps the script's `*emphasis*` and `[pause]` markup,
   default synthetic baritone prompt). It runs about 4x slower than real time
   on CPU, so narrate per chapter and start it early. If Chatterbox is not
   installed or time is short, use `kokoro_tts` (`am_fenrir`, speed 0.8);
   strip the `*` and `[pause]` markup first. Listen to the first chapter
   before rendering the rest. Render per chapter, then run
   `transcriber` (faster-whisper, word timestamps) on each file so the edit
   stage can cut on sentence boundaries.
2. **Character sheets** (drawn/generated art plan only). One per character
   per life stage: neutral, worried, angry, smile faces; 2 arm poses. Prompt
   with the playbook `image_prompt_prefix`, plain background, front view.
   Cut layers with `bg_remove` into `body`, `head` and per-expression `faces`
   PNGs for a `LayeredFigure`.
   *Block-out plan:* skip this; use `BuiltinFigure` specs instead.
3. **Backgrounds.** One per location, no characters, no text, 16:9.
4. **Prop photos.** Headshots for corkboards/dossiers/newspapers, generated
   from the same character sheets so faces stay on-model.
5. **Music.** One dark ambient bed (or 2-3 cues for long videos). Volume is
   set in the edit stage, not baked in.
6. **Record everything** in `asset_manifest` with paths, tool, cost.

Never generate one image per shot: reuse backgrounds and sheets.
