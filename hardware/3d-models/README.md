# 🖨️ 3D-Printable LEGO Tank Parts (Anycubic Kobra 1)

All models are written in [OpenSCAD](https://openscad.org/) (free!) and tuned for
**PLA on an Anycubic Kobra 1** (220 × 220 × 250 mm bed, 0.4 mm nozzle).

## Recommended Cura / slicer settings (Anycubic Kobra 1, PLA)
- **Layer height:** `0.20 mm`
- **Wall line count (perimeters):** `3` (`1.2 mm` — adds strength for the chassis & mounts!)
- **Infill:** `20%` **gyroid**
- **Supports:** **Off** (none needed when printed in the orientation listed below)
- **Build plate adhesion:** **Skirt** (or **Brim** for small parts like `cliff_sensor_lego_mount.scad`)
- **Temperature:** `200 °C` nozzle / `60 °C` bed (adjust if your PLA spool recommends otherwise)
- **Initial layer horizontal expansion (optional):** `-0.1 mm` to prevent "elephant's foot" so LEGO pins slide in cleanly

## Parts list (in print order)

| Step | File | Qty | What it does | Print orientation |
|---|---|---|---|---|
| **0 (Test first!)** | `tank_chassis.scad` (`part = "fit_test"`) | **×1** | Tiny **15-minute test piece** (2×2 LEGO studs + Technic pin hole + front idler pin) to check LEGO fit before printing big parts! | Flat on bed |
| **1** | `tank_chassis.scad` (`part = "all"`) | **×1** | Complete tank chassis tub for **2× Red Geekservos (SKU 104138, lying flat on their sides) + LEGO `57518`/`57519` treads**, **3× built-in under-chassis `TCRT5000` cliff-sensor bays**, removable **12×8 basic-LEGO-stud top deck**, and **2× front idler axle pins & collars** | Flat on bed |
| **2** | `pixel4_lego_helmet.scad` | **×1** | Holds the **Google Pixel 4 sideways (landscape)** on top of the LEGO tank, with optional cat ears or antennas! | Back flat on bed |
| **3** | `esp32_lego_plate.scad` | **×1** | Mounts the ESP32 + DRV8833 motor driver onto the LEGO tank chassis | Flat on bed |
| **4 (Optional)** | `cliff_sensor_lego_mount.scad` | **×3** | Optional external bumper arms if you ever want extra-long forward reach beyond the built-in under-chassis sensor bays | Flat side down |
| — | `lego.scad` | — | Shared LEGO dimensions & helper shapes (include file, don't print) | — |

## Tight or loose LEGO fit?
Every printer squishes plastic slightly differently. Always print **Step 0 (`fit_test`)** first!
1. Open `tank_chassis.scad` in OpenSCAD, change `part = "all";` to `part = "fit_test";`, render (`F6`), and export as STL (or run `openscad -D 'part="fit_test"' -o fit_test.stl tank_chassis.scad`).
2. Snap a real LEGO brick onto the 2×2 studs, test a Technic pin in the hole, and slide a `57519` sprocket onto the idler pin.
3. If the fit feels too tight or too loose, open `lego.scad` and nudge `FIT_TOL` by `0.05 mm`:
   - **Too tight?** Increase `FIT_TOL` (e.g. `0.20` → `0.25`).
   - **Too loose?** Decrease `FIT_TOL` (e.g. `0.20` → `0.15`).
