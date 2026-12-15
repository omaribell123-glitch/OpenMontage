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
   `kokoro_tts` with `voice: am_fenrir`, `speed: 0.8` (or the voice the user
   picked at proposal). Write paragraphs separated by blank lines so the tool
   adds the longer pause there. Render per chapter, then run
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
