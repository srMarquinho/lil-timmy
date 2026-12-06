---
name: next-mission
description: >-
  Plan the next small robot-building session for the 10-year-old and dad using
  docs/missions.md. Use when the user asks "what's next?", "next mission", or
  wants to pick up where they left off.
---

# Next Mission Guide

Help the 10-year-old and dad pick and complete **one small, fun step** at a time.

## Steps

1. Read [docs/missions.md](../../../docs/missions.md) and [src/robot/config.ts](../../../src/robot/config.ts) to see which missions still have unchecked `[ ]` boxes.
2. Pick the first unfinished mission (or one evening-sized slice of it).
3. Present a short, friendly session plan split into:
   - **🧒 Kid jobs** (drawing blueprints, naming, voices, LEGO tank building, testing on the Pixel 4, measuring)
   - **👨 Dad jobs** (soldering, wiring safety checks, flashing ESP32, API keys)
   - **🤝 Together** (testing the finished result!)
4. Remind them of any relevant safety rule (unplug both USB and AA battery pack before rewiring, 3.3 V for ESP32 sensors, keep keys & faces in browser `localStorage` only).
5. When done, celebrate what worked, check off items in `docs/missions.md` if asked, and run `python3 scripts/check.py` if any code changed.
