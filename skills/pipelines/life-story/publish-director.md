# Publish Director — Life-Story Pipeline

## When to Use

Package the finished video for upload.

## Prerequisites

| Layer | Resource | Purpose |
|-------|----------|---------|
| Tool | `export_bundle` | Export package |
| Prior | `render_report`, `final_review`, `script`, `proposal_packet` | Video, chapters, sources |

## Process

1. **Title:** the format's question hook, about the subject ("What if you were
   born as <subject>?" / "<subject>'s whole life, but it's yours").
2. **Description:** 2-3 sentence teaser in second person; chapter timestamps
   taken from the rendered chapter-card times; a sources line; for fan work
   a clear "unofficial fan work, not affiliated with..." line; closing
   question and "who should be born next?".
3. **Disclosure:** if any imagery or the voice was AI-generated, flag it in
   the platform's altered/synthetic content setting and say so in the log.
4. **Thumbnail concept:** the character's most iconic look, one strong
   emotion, 2-4 words max.
5. **Export** with `export_bundle`; write `publish_log`.
