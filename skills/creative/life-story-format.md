# Life-Story Format ("Storybook Lore")

## When to Use

A brief asks for a long-form video that tells **one character's whole life in
second person** ("What if you were born as...", "Live X's entire life in 10
minutes", "X's whole life, but it's yours"), drawn as illustrated cutout
animation. Used by the `life-story` pipeline (`pipeline_defs/life-story.yaml`)
with the `storybook-lore` playbook and the `LifeStory` Remotion composition
(`remotion-composer/src/lore/`).

**Originality rule.** This is a *format*, not a template to copy. The subject
must be an original character, a public-domain or historical figure, or a
character the user owns. Never reproduce another channel's characters, art,
script or titles, and never present fan content as official. If the user asks
for a character owned by a studio, say that it is fan content, keep every
drawing original, and do not imitate another creator's channel branding.

## Reference Measurements

Measured on a 13:18 reference in this format (2026-12-15) with
`scene_detect`-style cut detection (ffmpeg `scene > 0.25`) and Whisper `small`:

| Metric | Value |
|---|---|
| Runtime | 13:18 (8-14 min is the format's range) |
| Shots | 273 |
| Mean / median shot | 2.9 s / 2.2 s |
| Shot length spread | <1 s: 15% · 1-2 s: 30% · 2-3 s: 22% · 3-5 s: 21% · 5-8 s: 7% · >8 s: 4% |
| Chapters | Prologue + 9, each 0:44-1:09, last two 2:26 and ~3:00 |
| Narration | ~2,090 words, ~157 wpm, voice on screen ~84% of runtime |
| Mix | about -17 LUFS integrated, music well under the voice |

**Pacing follows the drama:** fastest cutting in the hook and action chapters
(~1.8-1.9 s per shot), slowest in grief or quiet chapters (~3.5-3.9 s).

## Script Structure

```
COLD-OPEN HOOK (10-15 s)   Tease the three most extreme beats of the whole life,
                           ending on a twist line. "If you were born as X, you'd ...,
                           then ..., and ..."
SNAP BACK                  "But right now, you're a baby." Start at birth.
PROLOGUE (~1 min)          Family, birthplace, the one formative wound.
CHAPTERS I..N (~1 min ea)  One life stage or turning point each. Title = place or
                           event ("Harbour Town", "The Long Winter", "The Crossing").
LATE CHAPTERS (2-3 min)    The climax and its aftermath get the most room.
REFLECTION (20-30 s)       What the life adds up to; one callback to the prologue.
QUESTION CTA               Ask an open question about the character
                           ("How do you think they got the scar?") + "who next?"
```

Writing rules:

- **Second person, present tense, throughout.** "You're born...", "You freeze."
- **Short sentences.** Average 8-12 words. Fragments are fine: "No mask. No gun."
- **End every chapter on a hook line** that pulls into the next ("Remember that sound.").
- **Callbacks.** Plant a detail early and pay it off late.
- **Dry understatement** at the darkest moments; never melodrama.
- **Name sources on screen**, not in narration: a `source` tag per chapter
  ("ORIGINAL STORY · HARBOUR TOWN", or the book/archive used for a historical life).
- **Word budget:** duration_seconds x 2.6 words (157 wpm).

## Shot Vocabulary

Every shot is a still moment with motion from camera, puppets or props.
Map each narration beat to one of these (LifeStory prop/field in brackets):

| Shot | Use for | LifeStory |
|---|---|---|
| Character in set | Most beats | `set`/`background` + `puppets` |
| Close-up reaction | Emotional turn | Puppet `height` 120-160, `camera: push-in`, expression key |
| Silhouette | Threat, anonymous figures, memory | Puppet `silhouette: true` |
| First-person hands | Visceral action ("you dig out with...") | `image` prop of a hand drawing |
| Label tag | Every change of place, age, or time | `label` (with `arrowTo` to point) |
| Year card | Time jumps | `year` |
| Map + route | Travel, deployments | `map` |
| Corkboard | Groups, victims, suspects, progress | `corkboard` with photos popping in, `crossed` |
| Newspaper | Public reaction, reputation | `newspaper` (slams in) |
| Dossier | Targets, a hit list, "loose ends" | `dossier` with stamp + crossed/circled |
| Speech bubble | One key line of dialogue per scene, max | `speech` (`shout` for single words) |
| Flashback | Memories, callbacks | `flashback: true` (sepia) |
| Chapter card | Chapter opens | automatic from `chapters[].numeral/title` |
| Mid-roll ask | Around 1/3 runtime | `comment-card` |
| Ending | Final CTA | `storybook-end` |

Rules:

- **Median shot 2-3 s.** No more than 3 consecutive shots over 5 s.
- **Every shot moves**: camera move, a pose/expression key, or a prop entering.
- **One idea per shot.** If the narration sentence has two beats, use two shots.
- **Two character designs:** chibi (big head) for childhood, adult realistic-flat
  after the story's coming-of-age chapter. The switch itself shows growing up.
- **Red is reserved** for danger, blood, crossings-out, stamps and routes.

## Visual Production

- **Character sheets first.** One sheet per character per life stage: front
  view, 3-4 expressions (neutral, worried, angry, smile), 2 arm poses. Export
  body, head and face layers as transparent PNGs and use them as a
  `LayeredFigure`. Until art exists, use the built-in cutout figures
  (`BuiltinFigure`) to block out and time the whole video. Built-in options:
  `hairStyle` (short, buzz, long, bald, cap, spiky), `whiskers`,
  `headband` ({cloth, plate, overEye}), and `mask` (half, full, eyes, lower).
- **Built-in sets**: room, street, night, desert, interior-dark, paper,
  village, forest, waterfall, crater, mindscape.
- **Scenery props** draw behind the puppets: `beast` (a giant many-tailed
  creature, `tails`, `enter: rise`) and `monument` (a cliff of carved faces,
  `paint`, `newest`). `weather` (rain, embers, leaves, dust) overlays a shot.
- **Backgrounds**: one painted background per location, reused across shots
  with different camera moves. Generate with the playbook's
  `image_prompt_prefix`; keep characters out of background prompts.
- **Props**: draw photos/headshots for corkboards and dossiers from the same
  character sheets so faces stay on-model.
- **Finish**: `FilmLook` (grain, warm tint, vignette) is on by default.

## Audio

- **Voice:** one calm male baritone narrator. The reference measured a median
  pitch of about 138 Hz with an expressive ~11-12 semitone range. Free local
  default: `chatterbox_tts` (expressive, natural pauses and emphasis) with
  the synthetic baritone prompt `~/.chatterbox/narrator_prompt.wav`, made
  from Kokoro `am_fenrir` by `make install-life-story`. Fast fallback:
  `kokoro_tts` voice `am_fenrir` at `speed` 0.8 (or `bm_george`, UK).
  Piper is a last resort. Never clone a real narrator's voice from their
  videos; match the traits instead.
- **Delivery markup** (read by `chatterbox_tts`): write the script so it
  *performs*, not just reads:
  - `*word*` on the one word that carries a punch line. The whole line is
    delivered with more intensity, so keep that line short ("Your *father*.").
    At most one or two per chapter; overuse sounds like shouting.
  - `[pause]` (0.6 s) or `[pause 1.2]` before a reveal or after a heavy line.
  - A question followed by its answer as its own sentence
    ("The scariest thing in your house? Your *father*.") gets a natural beat.
  - Blank lines between paragraphs give a longer breath.
  - Short fragments ("No ship. No knife.") are grouped so they flow.
- **Music:** dark ambient orchestral bed at ~0.18 under voice; swell into
  chapter cards; drop out for the single most shocking line.
- **SFX:** sparse — a stamp thump, a door, a gunshot. Not on every cut.
- **Loudness:** master to about -16 to -14 LUFS for YouTube.

## Analysing a Reference in This Format

Use the pipeline's analysis tools rather than guessing:

1. `video_downloader` (yt-dlp) — or ask the user to upload the file if YouTube
   blocks the server ("Sign in to confirm you're not a bot").
2. `scene_detect` for cut times → shot-length stats per chapter.
3. `frame_sampler` every 10 s → contact sheets → look at style, palette, props.
4. `transcriber` (faster-whisper) → word count, wpm, hook and chapter lines.
5. Record the numbers in `video_analysis_brief` and compare against the table above.
