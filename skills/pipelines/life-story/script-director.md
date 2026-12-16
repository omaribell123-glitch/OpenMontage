# Script Director — Life-Story Pipeline

## When to Use

Write the full narration from the approved concept.

## Prerequisites

| Layer | Resource | Purpose |
|-------|----------|---------|
| Schema | `schemas/artifacts/script.schema.json` | Artifact validation |
| Prior | `proposal_packet`, `research_brief` | Concept, timeline, sources |
| Format | `skills/creative/life-story-format.md` § Script Structure | The rules |
| Meta | `skills/meta/voice-performance-director.md` | TTS delivery cues |

## Process

1. **Budget words:** runtime_s x 2.6. Split per chapter: prologue ~1 min,
   chapters ~1 min each, the last two chapters 2-3 min each.
2. **Cold open (10-15 s):** "If you were born as X, you'd ...", three extreme
   beats, a twist line. Then: "But right now, you're a baby."
3. **Chapters:** one `section` per chapter, `id` = chapter numeral, label =
   chapter title. Second person, present tense, sentences of 8-12 words.
4. **Hook lines:** end each chapter on a line that pulls forward.
5. **Callback:** plant one concrete detail early; pay it off late.
6. **Tone:** dry understatement at the darkest beats. No melodrama, no
   "in this video".
7. **Mark the performance** for `chatterbox_tts` (format skill § Delivery
   markup): `*word*` on one or two punch lines per chapter, `[pause]` before
   reveals, blank lines between paragraphs.
8. **Close:** a short reflection, then an open question to the viewer about
   the character and "who should be born next?".
9. **Check facts** against the research timeline; never invent events for a
   real person.

## Output

Schema-valid `script` with `sections` per chapter, word count within ±10%.
