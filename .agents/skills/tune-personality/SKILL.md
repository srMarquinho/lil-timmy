---
name: tune-personality
description: >-
  Customise the robot's name, interests, speaking style, voice presets, or
  bilingual offline jokes/facts while preserving strict child-safety guardrails.
  Use when changing how the robot talks or sounds.
---

# Tune Robot Personality & Voice

Help the 10-year-old customise their bilingual robot buddy safely.

## Steps

1. Inspect [src/robot/config.ts](../../../src/robot/config.ts) (`robotName`, `personality`, `voicePresets`), [src/robot/i18n/offlineFun.ts](../../../src/robot/i18n/offlineFun.ts) (`OFFLINE_JOKES`, `OFFLINE_FACTS`), [src/robot/i18n/reactions.ts](../../../src/robot/i18n/reactions.ts) (`TOUCH_REACTIONS`), and [src/robot/brain.ts](../../../src/robot/brain.ts).
2. Let the kid customise:
   - Default robot name & eye colour (`DEFAULT_CONFIG`)
   - Favourite topics (`likes` in English and `likesPt` in Brazilian Portuguese)
   - New voice presets in `voicePresets` (`pitch` 0.1–2.0, `rate` 0.5–2.0) — also add PT-BR/EN aliases in `src/robot/commands.ts` if desired
   - New jokes or fun science facts in both `en` and `pt` in `src/robot/i18n/offlineFun.ts`
3. **Safety guardrail check (mandatory):**
   - Never weaken or remove the child-safety rules in `Brain.buildSystemPrompt()` in `src/robot/brain.ts`.
   - Keep answers short (1–3 sentences), kind, informal, and age-appropriate for a 10-year-old.
4. **Validate:** Run `python3 scripts/check.py` and test both English and Portuguese chats/voices in Chrome (`npm run dev`).
