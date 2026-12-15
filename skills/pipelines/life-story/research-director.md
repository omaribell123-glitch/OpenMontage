# Research Director — Life-Story Pipeline

## When to Use

First stage. Build the factual (or canonical) timeline of one life so the
script can tell it start to finish.

## Prerequisites

| Layer | Resource | Purpose |
|-------|----------|---------|
| Schema | `schemas/artifacts/research_brief.schema.json` | Artifact validation |
| Format | `skills/creative/life-story-format.md` | What the script will need |

## Process

1. **Confirm the subject is usable.** Original character (the user's notes or
   story bible are the source), public-domain/historical figure, or one the
   user owns. Record this in `landscape`.
2. **Build the life timeline.** Birth, family, the formative wound, training or
   apprenticeship, first test, betrayal or loss, peak, fall, ending (or
   present). Each event goes in `data_points` with a date or age and a source.
3. **Find turning points.** List at least 8 candidate chapters in
   `angles_discovered`, each grounded in specific events.
4. **Collect hook material.** The 3-5 most extreme or surprising beats of the
   whole life — the cold open teases these.
5. **Note gaps and contradictions** between sources; the script must not
   invent facts for a real person.
6. **If a reference video exists,** read the `video_analysis_brief` for its
   pacing and structure only — never its story or art.

## Output

A schema-valid `research_brief`: `topic` = the subject; `data_points` = the
dated timeline; `angles_discovered` = chapter candidates; `sources` = books,
archives, or the user's own bible.
