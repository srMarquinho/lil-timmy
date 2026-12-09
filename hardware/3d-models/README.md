# 🖨️ 3D-Printable LEGO Tank Parts (Anycubic Kobra 1)

All models are written in [OpenSCAD](https://openscad.org/) (free!) and tuned for
**PLA on an Anycubic Kobra 1** (220 × 220 × 250 mm bed, 0.4 mm nozzle).

## Recommended slicer settings
- **Layer height:** 0.20 mm
- **Infill:** 20% gyroid
- **Perimeters / walls:** 3 walls
- **Supports:** None needed when printed in the orientation listed below!

## Parts list

| File | What it does | Print orientation |
|---|---|---|
| `lego.scad` | Shared LEGO dimensions & helper shapes (include file, don't print) | — |
| `tank_chassis.scad` | Complete tank chassis tub for **2× Red Geekservos + LEGO `57518`/`57519` treads**, removable **11×8 basic-LEGO-stud top deck**, and **2× front idler axle pins** (plus a 15-min `fit_test` mode!) | Flat on bed |
| `pixel4_lego_helmet.scad` | Holds the **Google Pixel 4 sideways (landscape)** on top of the LEGO tank, with optional cat ears or antennas! | Back flat on bed |
| `esp32_lego_plate.scad` | Mounts the ESP32 + DRV8833 motor driver onto the LEGO tank chassis | Flat on bed |
| `cliff_sensor_lego_mount.scad` | Clips to the front/back LEGO corners and reaches out ahead of the tank tracks to hold downward IR table-edge sensors | Flat side down |

## Tight or loose LEGO fit?
Every printer squishes plastic slightly differently. Print a tiny 2-hole test piece
first! If LEGO pins feel too tight or too loose, open `lego.scad` and nudge
`FIT_TOL` by `0.05` mm:
- **Too tight?** Increase `FIT_TOL` (e.g. `0.20` → `0.25`).
- **Too loose?** Decrease `FIT_TOL` (e.g. `0.20` → `0.15`).
