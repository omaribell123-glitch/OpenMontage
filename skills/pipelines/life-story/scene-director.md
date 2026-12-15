# Scene Director — Life-Story Pipeline

## When to Use

Break every chapter of the script into shots using the LifeStory shot
vocabulary.

## Prerequisites

| Layer | Resource | Purpose |
|-------|----------|---------|
| Schema | `schemas/artifacts/scene_plan.schema.json` | Artifact validation |
| Prior | `script`, `proposal_packet` | Narration and art plan |
| Format | `skills/creative/life-story-format.md` § Shot Vocabulary | Shot types and rules |
| Renderer | `remotion-composer/src/lore/types.ts` | What each shot can contain |

## Process

1. **One shot per narration beat.** Estimate each beat's seconds at 157 wpm.
   Split any beat over ~5 s into two shots unless it is a deliberate hold.
2. **Pick the shot type** from the vocabulary table (character in set,
   close-up reaction, silhouette, first-person hands, map, corkboard,
   newspaper, dossier, year card, flashback...). Record it in `description`
   and the LifeStory field in `overlay_notes`.
3. **Motion per shot:** camera (`push-in`, `pull-out`, `pan-left/right`,
   `drift-up`, `static`) in `movement`, plus puppet keys or props entering.
4. **Tags:** a `label` or `year` at every change of place, age or time; one
   `source` tag per chapter.
5. **Characters:** in `character_actions`, name the character, life-stage
   design (chibi or adult) and expression changes.
6. **Reuse:** list each location once in `required_assets`; many shots share
   one background with different camera moves.
7. **Variety check:** at least 5 shot types; no more than 3 consecutive
   shots over 5 s; no 3 consecutive shots of the same type.

Scene `type`: use `character_scene` for puppet shots, `diagram` for maps,
corkboards and dossiers, `text_card` for year cards, `generated` for
newspaper and other props.
