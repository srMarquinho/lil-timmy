---
name: design-3d-part
description: >-
  Design or modify 3D-printable OpenSCAD parts in hardware/3d-models/ that fit
  LEGO Technic/studs, the Pixel 4, or tank treads and print cleanly on an
  Anycubic Kobra 1. Use when adding mounts, helmets, arms, or brackets.
---

# Design a 3D-Printable LEGO Part (Anycubic Kobra 1)

Create parts that snap onto LEGO Technic beams/pins and print cleanly without messy supports.

## Printer & LEGO Standards

- **Printer:** Anycubic Kobra 1 (220 × 220 × 250 mm bed, PLA, 0.4 mm nozzle, 0.20 mm layer height).
- **Shared LEGO library:** Always `include <lego.scad>;` from [hardware/3d-models/lego.scad](../../../hardware/3d-models/lego.scad) for `LEGO_PITCH` (8.0 mm), `LEGO_BEAM_W`, `technic_beam()`, `technic_pin_hole()`, `lego_stud_grid()`, and `FIT_TOL`.

## Steps

1. **Kid job 🧒:** Measure the real part (Pixel 4 with/without case, IR sensor, Grey 270° Geekservo) with a ruler or callipers and sketch where LEGO pins should attach.
2. **Design rules:**
   - Orient a flat side down on the build plate and keep overhangs ≤ 45° so no supports are needed.
   - Keep parts well inside `220 × 220 × 250 mm`.
   - For tank-tread cliff sensor mounts, position the IR sensor ~15–20 mm ahead of the front rollers and ~10 mm above the table.
   - Keep `FIT_TOL` tunable in `lego.scad`.
3. **Update docs:** Add any new `.scad` file and print orientation to [hardware/3d-models/README.md](../../../hardware/3d-models/README.md).
4. **Validate:** If `openscad` is installed (`which openscad`), test-render to `/tmp/part_check.stl`. Suggest printing a small 15-minute pin-fit test first!
