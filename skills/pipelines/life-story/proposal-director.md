# Proposal Director — Life-Story Pipeline

## When to Use

Turn the research timeline into 2-3 distinct concepts and get the user's
approval before anything is generated.

## Prerequisites

| Layer | Resource | Purpose |
|-------|----------|---------|
| Schema | `schemas/artifacts/proposal_packet.schema.json` | Artifact validation |
| Prior | `research_brief`, optional `video_analysis_brief` | Timeline and reference pacing |
| Format | `skills/creative/life-story-format.md` | Runtime, word and shot budgets |
| Playbook | `styles/storybook-lore.yaml` | Default look |

## Process

1. **Run preflight** (AGENT_GUIDE.md) for TTS, image and music availability.
2. **Write 2-3 concepts** that differ in hook, chapter split and tone (e.g.
   chronological with a cold open; told from the moment of death backwards;
   one chapter per decade). State for each: runtime (8-14 min typical, or a
   shorter 3-5 min cut), chapter list, word budget (runtime_s x 2.6), and the
   cold-open hook line.
3. **Art plan.** Pick one:
   - *Block-out*: built-in cutout figures and sets (free, instant; good for a
     draft or animatic).
   - *Drawn/generated*: one character sheet per character per life stage +
     one painted background per location (cost = sheets + backgrounds).
4. **Voice and music.** Read the hook with `chatterbox_tts` (default
   narrator prompt) and let the user approve it; offer `kokoro_tts`
   `am_fenrir` / `bm_george` as faster alternatives. Dark ambient score.
5. **Render runtime.** Present both composition runtimes per the AGENT_GUIDE
   "Present Both Composition Runtimes" rule, with the honest tradeoff:
   - **Remotion** — the `LifeStory` composition (puppets, props, film look,
     chapter cards) exists here, so this is the ready path.
   - **HyperFrames** — available as a runtime, but there is no LifeStory port;
     choosing it means hand-building every shot type in HTML/GSAP first.
   Wait for the user's choice, then set `render_runtime` to `"remotion"` or
   `"hyperframes"` (normally `"remotion"`) and `renderer_family: "life-story"`, and log a
   `render_runtime_selection` decision in `decision_log` with the reason.
6. **Sample.** After approval, produce the 30-45 s sample (hook + prologue)
   and get a second approval before full production.

## Output

`proposal_packet` with the selected concept, itemised cost, and approval;
`decision_log` entries for renderer and voice choices.
