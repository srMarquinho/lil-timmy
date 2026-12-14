# 🖨️ 3D-Printable Pixel 4 LEGO Head (Anycubic Kobra 1)

Lil Timmy's tank body is **100% LEGO** built on a **`16×16` LEGO plate (`91405`)**, so the **only** 3D-printed part you need is the optional **Pixel 4 LEGO Helmet** (written in free [OpenSCAD](https://openscad.org/) and tuned for **PLA on an Anycubic Kobra 1**, 220 × 220 × 250 mm bed, 0.4 mm nozzle).

## Recommended Cura / slicer settings (Anycubic Kobra 1, PLA)
- **Layer height:** `0.20 mm`
- **Wall line count (perimeters):** `3` (`1.2 mm` — strong corners for the phone pocket!)
- **Infill:** `20%` **gyroid**
- **Supports:** **Off** (none needed when printed **back flat on the bed**)
- **Build plate adhesion:** **Skirt**
- **Temperature:** `200 °C` nozzle / `60 °C` bed (adjust if your PLA spool recommends otherwise)
- **Initial layer horizontal expansion (optional):** `-0.1 mm` to prevent "elephant's foot" so the LEGO stud sockets grip cleanly

## Files

| File | Qty | What it does | Print orientation |
|---|---|---|---|
| `pixel4_lego_helmet.scad` | **×1** | Holds the **Google Pixel 4 sideways (landscape)** on top of the `16×16` LEGO plate (`91405`) via a built-in `12×2` LEGO-stud base (zero Technic pins needed!), with optional cat ears or antennas! | Back flat on bed |
| `lego.scad` | — | Shared LEGO dimensions & helper shapes (include file, don't print) | — |

## Customising & Tuning LEGO Fit
1. Open `pixel4_lego_helmet.scad` in OpenSCAD:
   - Choose `ears = "cat"`, `"antennas"`, or `"none"`.
   - Measure your Pixel 4 (if keeping a protective case on, set `case_extra`, e.g. `2.5`).
2. Render (`F6`) and export as STL, then slice and print **back flat on the bed**.
3. If the `12×2` LEGO stud sockets feel too tight or too loose on the `16×16` plate, open `lego.scad` and nudge `FIT_TOL` by `0.05 mm`:
   - **Too tight?** Increase `FIT_TOL` (e.g. `0.20` → `0.25`).
   - **Too loose?** Decrease `FIT_TOL` (e.g. `0.20` → `0.15`).
