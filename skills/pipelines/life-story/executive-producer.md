# Executive Producer — Life-Story Pipeline

## When to Use

You run the `life-story` pipeline (`pipeline_defs/life-story.yaml`): one
character's whole life told in second person as fast-cut illustrated cutout
animation, rendered by the `LifeStory` Remotion composition
(`remotion-composer/src/lore/`). You call each stage director in order,
review its artifact against the manifest's `review_focus`, and pass it on or
send it back. Shared EP mechanics (state object, send-backs, budget ledger,
checkpoints) are the same as `skills/pipelines/explainer/executive-producer.md`;
read that once, then apply the format rules below.

## Prerequisites

| Layer | Resource | Purpose |
|-------|----------|---------|
| Pipeline | `pipeline_defs/life-story.yaml` | Stages, gates, review focus |
| Format | `skills/creative/life-story-format.md` | Measured pacing, script and shot rules |
| Playbook | `styles/storybook-lore.yaml` | Palette, fonts, motion, audio |
| Renderer | `remotion-composer/src/lore/types.ts` | The `life_story` props contract |
| Meta | `skills/meta/reviewer.md`, `skills/meta/checkpoint-protocol.md` | Review and checkpoints |

## Gates You Enforce

1. **Originality (research, proposal).** The subject is original, public
   domain, historical, or owned by the user. Studio-owned characters are fan
   work at best: every drawing stays original, no other creator's branding,
   titles or scripts are copied, and the description must say it is
   unofficial. If the user insists on recreating a specific channel's videos,
   stop and explain.
2. **Sample first (proposal.sample).** Render 30-45 s (hook + prologue) with
   the real voice and art direction before producing the full runtime.
3. **Pacing (scene_plan, compose).** Planned and measured median shot length
   2-3 s; send back if the render's `scene_detect` median is over 3.5 s.
4. **Voice.** One calm baritone narrator for the whole video that sounds
   natural, with pauses and a few emphasised words. Free local default:
   `chatterbox_tts` with the synthetic narrator prompt; fallback `kokoro_tts`
   `am_fenrir`. Do not clone a real person's voice.
5. **Budget.** Character sheets and backgrounds dominate cost. Reuse
   backgrounds across shots; never generate one image per shot.

## EP State Additions

```
life_story:
  runtime_target_s: <from proposal>
  word_budget: <runtime_target_s * 2.6>
  chapters: <count>
  character_sheets: {<character>: {<life_stage>: <asset id>}}
  backgrounds: {<location>: <asset id>}
  measured: {median_shot_s, shots, lufs}
```

## Stage Order

research → proposal (+ sample) → script → scene_plan → assets → edit → compose → publish
