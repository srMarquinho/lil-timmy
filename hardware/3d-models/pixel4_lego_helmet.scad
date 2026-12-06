// Landscape Google Pixel 4 LEGO Helmet / Cradle for Anycubic Kobra 1!
// Pixel 4 size: 147.1 mm x 68.8 mm x 8.2 mm.
// If you keep a protective case on the Pixel 4, measure it and set case_extra below!
// Print BACK FLAT ON THE BED — no supports needed!

include <lego.scad>;

// --- Kid & Dad customizable options ---
ears       = "cat";     // "cat", "antennas", or "none"
case_extra = 0.0;       // Add e.g. 2.5 if keeping a thin phone case on

phone_l = 147.1 + case_extra + 0.6;
phone_w = 68.8  + case_extra + 0.6;
phone_t = 8.2   + case_extra + 0.6;

wall   = 3.0;
bezel  = 5.5;           // Front lip that gently keeps the phone from sliding forward
outer_l = phone_l + wall * 2;
outer_w = phone_w + wall * 2;
outer_d = phone_t + wall + 2.0;

module rounded_rect(w, h, r = 6) {
    offset(r = r) offset(r = -r)
        square([w, h], center = true);
}

module cat_ear() {
    linear_extrude(8.0)
        polygon([[-10, 0], [0, 18], [10, 0]]);
}

module antenna() {
    cylinder(h = 20, d = 4.5);
    translate([0, 0, 20]) sphere(d = 9);
}

union() {
    difference() {
        // Main helmet shell
        linear_extrude(outer_d)
            rounded_rect(outer_l, outer_w, r = 8);

        // Phone pocket (slides in from the top)
        translate([0, 0, wall])
            linear_extrude(phone_t + 3.0)
                rounded_rect(phone_l, phone_w, r = 6);

        // Open top slot so the Pixel 4 slides smoothly in and out!
        translate([0, outer_w / 2, wall + phone_t / 2 + 1])
            cube([phone_l - 6, wall * 3, phone_t + 4], center = true);

        // Back cutout for phone cooling & lighter print
        translate([0, 0, -0.1])
            linear_extrude(wall + 0.2)
                rounded_rect(phone_l - 22, phone_w - 22, r = 6);

        // USB-C charging + bottom speaker cutout on the right side
        translate([outer_l / 2 - wall / 2, 0, wall + phone_t / 2])
            cube([wall * 3, 34, phone_t + 2], center = true);
    }

    // Front retaining corner tabs so the phone stays put during tank driving
    for (sx = [-1, 1], sy = [-1, 1]) {
        translate([sx * (phone_l / 2 - bezel), sy * (phone_w / 2 - bezel), outer_d - 2.0])
            cylinder(h = 2.0, d = 10);
    }

    // Fun ears or antennas on top!
    if (ears == "cat") {
        for (sx = [-1, 1]) {
            translate([sx * 44, outer_w / 2 - 1, outer_d / 2 - 4])
                cat_ear();
        }
    } else if (ears == "antennas") {
        for (sx = [-1, 1]) {
            translate([sx * 40, outer_w / 2 - 1, outer_d / 2])
                rotate([-90, 0, 0])
                    antenna();
        }
    }

    // Two LEGO Technic mounting beams on the bottom to snap onto the tank chassis
    for (sx = [-1, 1]) {
        translate([sx * 32 - 1.5 * LEGO_PITCH, -outer_w / 2 - LEGO_BEAM_W + 1, outer_d / 2 - LEGO_BEAM_W / 2])
            technic_beam(holes = 4, thick = LEGO_BEAM_W);
    }
}
