# Rules for AI assistants working on this project

## Who we are
This is a home project between a **10-year-old and their dad** building an AI
robot together, in small steps. Assume the kid may be reading your answers.

## How to talk to us
- Explain things simply, like to a curious 10-year-old. Short sentences, fun
  analogies ("the motor driver is like a traffic cop for electricity").
- When planning work, split tasks into **🧒 Kid jobs** and **👨 Dad jobs**.
  Kid jobs: designing, drawing blueprints, choosing names/voices/expressions,
  LEGO tank building, testing on the Pixel 4, measuring with a ruler/callipers.
  Dad jobs: soldering, power/wiring checks, flashing the ESP32, API keys.
- Celebrate progress. Every step should end with something that visibly works.
- Keep sessions small: one change at a time, test it, then the next.

## Safety & privacy (always)
- Never suggest bare LiPo cells, mains voltage, or anything hot without a
  grown-up. Prefer 4× AA packs / USB power banks and 5–6 V motors.
- Always remind to unplug power before rewiring.
- Never power motors from the ESP32's 3.3 V pins; motors get their own 4× AA
  battery pack with a shared GND wire.
- Always power ESP32 sensors (IR cliff sensors & TTP223 touch) from **3.3 V**.
- Keep the robot's AI personality child-safe (see `src/robot/brain.ts` and the
  `tune-personality` skill). Do not weaken those guardrails.
- Never put API keys in code or commit `.env`. Keep keys and family face data
  strictly in the browser's `localStorage` on the Pixel 4.

## Architecture & code rules
- **Brain (Head):** Google Pixel 4 running a landscape **React + TypeScript + Vite**
  Chrome PWA (`src/`, `public/`) with zero external runtime CDN dependencies.
- **Bilingual (`en` + `pt-BR`):** Every user-facing feature, command, voice,
  and reaction should work in both **English** and **Brazilian Portuguese**.
- **Spinal Cord (Body):** ESP32 Arduino sketch (`firmware/robot_body/robot_body.ino`)
  communicating over Bluetooth LE (`src/robot/ble.ts`). Keep Service/Char UUIDs
  and command/notification strings identical in both files.
- **Table-edge safety must never be bypassed:** Every driving command on the
  ESP32 must poll the cliff sensors (`CLIFF_ACTIVE_HIGH`) and brake immediately.
- **Simulation mode must keep working** in a browser on any laptop or phone
  without ESP32 hardware connected.
- **Prefer lookup objects in `src/utils/`:** Put static mappings (such as status
  kinds, keyboard shortcuts, error-key maps, and bilingual `en`/`pt` UI labels)
  into typed lookup objects in `src/utils/` instead of chained ternaries,
  `if / else if` chains, or `switch` statements inside presenters or store slices.
- Keep TypeScript, React, & Arduino comments friendly so the kid can read them.
- **Always write unit tests:** Whenever you add a feature, helper, hook, component, or fix a bug, always add or update Vitest unit tests (covering EN + PT-BR, happy paths, and fallback/edge cases — see the `write-unit-tests` skill).
- **Keep `README.md` up to date:** Whenever you add, change, or remove any Lil Timmy functionality (such as face styles, expressions, voice presets, bilingual commands, touch/standby behaviours, AI/vision features, keyboard shortcuts, settings, hardware/BLE capabilities, or 3D-printed parts), update `README.md` in the same change so it always reflects everything Lil Timmy can do.
- After changes, run `python3 scripts/check.py` (BLE parity, `eslint`, `tsc --noEmit`, `vitest run`, and `vite build`).

## 3D printing
- Printer: Anycubic Kobra 1 (220 × 220 × 250 mm bed, PLA, 0.4 mm nozzle).
- Models are OpenSCAD in `hardware/3d-models/` and use `lego.scad` for
  LEGO-compatible dimensions. Follow the `design-3d-part` skill.

## Git & GitHub
- Never commit or push changes to Git/GitHub (`git commit`, `git push`, or `gh` commands that push or open PRs) unless explicitly asked.
