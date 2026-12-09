---
name: add-robot-ability
description: >-
  Add a new trick, bilingual voice command, facial expression, petting reaction,
  or ESP32 tank move while keeping browser simulation mode working. Use when the
  user wants to teach the robot a new ability.
---

# Add a Robot Ability

Every new trick must work in **both** English and Brazilian Portuguese (`en` + `pt-BR`) and keep browser simulation mode working.

## Steps

1. **Choose the right files:**
   - New bilingual voice/typed order → `src/types.ts`, `src/robot/commands.ts` (`parseCommand` with EN + PT-BR aliases, accent-insensitive), and `src/App.presenter.ts` (`runCommand` inside `usePresenter()`)
   - New facial expression → `src/types.ts` (`Expression`), `src/robot/i18n/faces.ts` (`EXPRESSIONS`), `src/robot/commands.ts` (`FACE_ALIASES`), and `src/components/faceStyles/`
   - New petting or cliff reaction → `src/robot/i18n/reactions.ts` (`TOUCH_REACTIONS` / `CLIFF_REACTIONS` in both `en` and `pt`)
   - New tank movement → `src/robot/ble.ts` + `firmware/robot_body/robot_body.ino` (`handleCommand`), keeping the **100 Hz cliff safety check** active during the entire move!
2. **Keep UUIDs & command names in sync:** `src/robot/ble.ts` and `firmware/robot_body/robot_body.ino` must always share identical Service/Char UUIDs and ASCII command strings.
3. **Keep code kid-readable & typed:** Add friendly comments and unit tests in the matching `src/robot/__tests__/<module>.test.ts` (or `src/components/__tests__/faceStyles.test.ts` for new expressions).
4. **Update `README.md`:** Document the new ability, command, expression, voice preset, or hardware behaviour in `README.md` so the documentation always stays up to date.
5. **Validate:** Run `python3 scripts/check.py` (BLE parity, `tsc --noEmit`, `vitest run`, and `vite build` must pass with exit code `0`), then invite the kid to try the trick in Chrome!
