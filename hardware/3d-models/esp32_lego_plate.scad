// Flat LEGO Technic mounting plate for the ESP32 Dev Board + DRV8833 Motor Driver.
// Print flat on the bed — no supports needed! Use small zip-ties or double-sided tape.

include <lego.scad>;

plate_w = 88;
plate_d = 56;
plate_t = 3.2;

union() {
    difference() {
        linear_extrude(plate_t)
            offset(r = 3) offset(r = -3)
                square([plate_w, plate_d], center = true);

        // Zip-tie slots for ESP32 (left side) and DRV8833 (right side)
        for (x = [-28, -10, 14, 30]) {
            for (sy = [-1, 1]) {
                translate([x, sy * 16, -0.1])
                    cube([3.5, 6.0, plate_t + 0.2], center = true);
            }
        }
    }

    // Two LEGO Technic mounting flanges along front & back (9 holes)
    for (sy = [-1, 1]) {
        translate([-4 * LEGO_PITCH, sy * (plate_d / 2 + LEGO_BEAM_W / 2 - 1), 0])
            technic_beam(holes = 9, thick = LEGO_BEAM_W);
    }
}
