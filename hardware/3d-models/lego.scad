// Shared LEGO-compatible dimensions (in millimeters) for Anycubic Kobra 1 PLA prints.
// Adjust FIT_TOL if pins/axles feel too tight or too loose on your printer!

LEGO_PITCH      = 8.0;    // Distance from center of one stud/hole to the next
LEGO_UNIT_H     = 3.2;    // Height of one LEGO plate (3 plates = 1 brick = 9.6 mm)
LEGO_BEAM_W     = 7.8;    // Width/height of a standard Technic beam
LEGO_STUD_D     = 4.8;    // Official stud diameter
LEGO_STUD_H     = 1.8;    // Stud height
LEGO_PIN_HOLE_D = 4.9;    // Technic pin hole inner diameter
LEGO_CBORE_D    = 6.1;    // Technic pin counterbore diameter
LEGO_CBORE_DPT  = 0.85;   // Counterbore depth
LEGO_AXLE_W     = 4.9;    // Cross-axle outer width
LEGO_AXLE_THK   = 1.8;    // Cross-axle blade thickness

FIT_TOL = 0.20;           // Printer tolerance (+ makes holes slightly roomier)
$fn = 40;

module lego_stud() {
    cylinder(h = LEGO_STUD_H, d = LEGO_STUD_D - FIT_TOL * 0.4);
}

module lego_stud_grid(nx = 2, ny = 2) {
    for (ix = [0 : nx - 1], iy = [0 : ny - 1]) {
        translate([ix * LEGO_PITCH, iy * LEGO_PITCH, 0])
            lego_stud();
    }
}

// Subtract this from a beam of thickness `thick` along the Z axis.
module technic_pin_hole(thick = LEGO_BEAM_W) {
    d_hole = LEGO_PIN_HOLE_D + FIT_TOL;
    d_cb   = LEGO_CBORE_D + FIT_TOL;
    translate([0, 0, -0.1])
        cylinder(h = thick + 0.2, d = d_hole);
    translate([0, 0, -0.1])
        cylinder(h = LEGO_CBORE_DPT + 0.1, d = d_cb);
    translate([0, 0, thick - LEGO_CBORE_DPT])
        cylinder(h = LEGO_CBORE_DPT + 0.1, d = d_cb);
}

// A rounded Technic beam with `holes` pin holes along X.
module technic_beam(holes = 5, thick = LEGO_BEAM_W) {
    r = LEGO_BEAM_W / 2;
    difference() {
        hull() {
            cylinder(h = thick, r = r);
            translate([(holes - 1) * LEGO_PITCH, 0, 0])
                cylinder(h = thick, r = r);
        }
        for (i = [0 : holes - 1]) {
            translate([i * LEGO_PITCH, 0, 0])
                technic_pin_hole(thick);
        }
    }
}

// Subtract this to create a LEGO cross-axle socket along Z.
module lego_axle_socket(depth = 10) {
    w = LEGO_AXLE_W + FIT_TOL;
    t = LEGO_AXLE_THK + FIT_TOL;
    translate([-w / 2, -t / 2, -0.1]) cube([w, t, depth + 0.2]);
    translate([-t / 2, -w / 2, -0.1]) cube([t, w, depth + 0.2]);
}
