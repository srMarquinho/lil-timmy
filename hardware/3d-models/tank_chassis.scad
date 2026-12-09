// 3D-Printable LEGO Tank Chassis for Lil Timmy (Anycubic Kobra 1, PLA, 0.20 mm, NO supports!)
// Built for Option 2 parts (no extra LEGO Technic beams/axles needed!):
//   - 2x Red 2-pin Geekservos (rear drive, drop-in pockets + zip-tie slots)
//   - 4x LEGO Technic 57519 Large Sprocket Wheels (2 rear on Geekservos, 2 front on printed idlers)
//   - 1x LEGO Technic 57518 Tank Track Links pack (x54 -> ~25-26 links per side)
//   - 1x 4xAA switched battery holder (centred low inside the chassis bay)
//   - 3x TCRT5000 IR cliff sensors tucked cleanly UNDERNEATH inside flush floor bays!
//   - Basic LEGO bricks snap straight onto the removable top LEGO-stud bridge & rim!

include <lego.scad>;

// --- What to render / export as STL ---
//   "all"         -> Main chassis + removable LEGO-stud roof + 2x front idler pins (fits 220x220 bed!)
//   "chassis"     -> Main tank tub only
//   "stud_bridge" -> Removable 12x8 basic-LEGO-stud top deck (lifts off to change AA batteries!)
//   "idlers"      -> 2x front idler axle pins + 2x outer retaining collars
//   "fit_test"    -> Tiny 15-minute test piece (2x2 studs + pin hole + idler pin) to check FIT_TOL!
part = "all";

// --- Tunable dimensions (mm) ---
chassis_w   = 104.0;   // Outer width between left & right tracks (13 LEGO studs; total w/ tracks ~152 mm)
chassis_l   = 144.0;   // Outer length (18 LEGO studs — flush with front/rear of 57518 treads!)
base_t      = 3.2;     // Floor thickness (1 LEGO plate — hovers ~9-10 mm above the table!)
wall_t      = 6.0;     // Side wall thickness
wall_h      = 26.0;    // Side wall height (clears 21.5 mm Geekservos + 4xAA pack)

// Geekservo Red 2-pin body (~40 x 16 x 21.5 mm)
gs_l        = 40.0 + FIT_TOL * 2;
gs_w        = 16.0 + FIT_TOL * 2;
gs_pocket_t = 2.4;     // Inner retaining rib wall thickness

// Sprocket & tread geometry (LEGO 57518 links + 57519 sprockets)
// Symmetric 96 mm wheelbase leaves clean 24 mm front & rear overhangs for hidden cliff sensors.
wheelbase    = 96.0;   // 12 LEGO studs centre-to-centre (~25-26 links per side from a 54-link pack!)
rear_axle_y  = -wheelbase / 2;   // -48 mm
front_axle_y =  wheelbase / 2;   // +48 mm
gs_rear_y    = rear_axle_y - 10.0; // Rear Geekservo shaft sits ~10 mm forward of rear edge
axle_z       = base_t + 11.0; // Matches Geekservo shaft height above chassis floor (~14.2 mm)

// Under-chassis TCRT5000 IR cliff sensor bays (3x: front-left, front-right, rear-centre)
// Mounted face-down inside the chassis floor looking through 12 x 12 mm windows (~6-9 mm above table!)
cliff_pcb_l = 32.0 + FIT_TOL * 2;
cliff_pcb_w = 15.0 + FIT_TOL * 2;
cliff_rib_h = 4.0;
cliff_rib_t = 2.0;
cliff_win   = 12.0;    // Open floor window for the two IR LEDs
cliff_fy    = 58.5;    // Front sensor Y centre (10.5 mm ahead of front axle — sees edge before tracks!)
cliff_ry    = -58.5;   // Rear sensor Y centre (10.5 mm behind rear axle)

// Removable basic-LEGO-stud top deck (bridges over the 4xAA battery bay)
bridge_nx   = 11;      // 11 studs wide (88 mm)
bridge_ny   = 8;       // 8 studs deep (64 mm)
bridge_w    = bridge_nx * LEGO_PITCH;
bridge_d    = bridge_ny * LEGO_PITCH;
bridge_t    = 3.2;

// Front idler axle pin (prints upright on its flat flange — zero supports!)
idler_shaft_d = 4.65 - FIT_TOL * 0.25; // Smooth round shaft so 57519 sprocket spins freely
idler_shaft_l = wall_t + 16.5;         // Passes through side wall + 13.6 mm sprocket hub + collar

module rounded_rect(w, l, r = 4) {
    offset(r = r) offset(r = -r)
        square([w, l], center = true);
}

// --- 1. Main Tank Chassis Tub ---
module tank_chassis() {
    inner_w = chassis_w - wall_t * 2;

    difference() {
        union() {
            // Solid flat floor
            linear_extrude(base_t)
                rounded_rect(chassis_w, chassis_l, r = 4);

            // Left & right structural side walls
            for (sx = [-1, 1]) {
                translate([sx * (chassis_w / 2 - wall_t / 2), 0, wall_h / 2])
                    cube([wall_t, chassis_l - 8, wall_h], center = true);
            }

            // Front & rear bumper walls (12 mm tall — leaves room for wires & cliff sensors)
            for (sy = [-1, 1]) {
                translate([0, sy * (chassis_l / 2 - wall_t / 2), 6.0])
                    cube([chassis_w - 8, wall_t, 12.0], center = true);
            }

            // Inner Geekservo drop-in pocket ribs (left & right rear)
            for (sx = [-1, 1]) {
                // Inner wall beside Geekservo
                translate([
                    sx * (chassis_w / 2 - wall_t - gs_w - gs_pocket_t / 2),
                    gs_rear_y + gs_l / 2,
                    base_t + 10.0
                ])
                    cube([gs_pocket_t, gs_l + gs_pocket_t, 20.0], center = true);

                // Front stop rib of Geekservo pocket
                translate([
                    sx * (chassis_w / 2 - wall_t - gs_w / 2),
                    gs_rear_y + gs_l + gs_pocket_t / 2,
                    base_t + 10.0
                ])
                    cube([gs_w + gs_pocket_t, gs_pocket_t, 20.0], center = true);
            }

            // Low retaining ribs for the 3 under-chassis TCRT5000 IR cliff sensors
            // Front-left & front-right bays (oriented sideways along X, ahead of the 4xAA battery bay)
            for (sx = [-1, 1]) {
                translate([sx * 26.0, cliff_fy - cliff_pcb_w / 2 - cliff_rib_t / 2, base_t + cliff_rib_h / 2])
                    cube([cliff_pcb_l + cliff_rib_t * 2, cliff_rib_t, cliff_rib_h], center = true);
                translate([sx * (26.0 - cliff_pcb_l / 2 - cliff_rib_t / 2), cliff_fy, base_t + cliff_rib_h / 2])
                    cube([cliff_rib_t, cliff_pcb_w + cliff_rib_t * 2, cliff_rib_h], center = true);
            }
            // Rear-centre bay (tucked cleanly between the two Geekservo pockets)
            translate([0, cliff_ry + cliff_pcb_w / 2 + cliff_rib_t / 2, base_t + cliff_rib_h / 2])
                cube([cliff_pcb_l + cliff_rib_t * 2, cliff_rib_t, cliff_rib_h], center = true);
            for (sx = [-1, 1]) {
                translate([sx * (cliff_pcb_l / 2 + cliff_rib_t / 2), cliff_ry, base_t + cliff_rib_h / 2])
                    cube([cliff_rib_t, cliff_pcb_w + cliff_rib_t * 2, cliff_rib_h], center = true);
            }

            // Internal ledge tabs that support the removable LEGO-stud roof bridge
            for (sx = [-1, 1]) {
                translate([sx * (inner_w / 2 - 2.5), 10, wall_h - bridge_t - 2.5])
                    cube([5.0, bridge_d, 5.0], center = true);
            }

            // Top LEGO studs on the front & rear side-wall corners for basic LEGO bricks!
            for (sx = [-1, 1]) {
                for (iy = [-8, -7, 7, 8]) {
                    translate([sx * (chassis_w / 2 - wall_t / 2), iy * LEGO_PITCH, wall_h])
                        lego_stud();
                }
            }
        }

        // Open U-slots in the rear side walls so Geekservo shafts drop straight in (no supports!)
        for (sx = [-1, 1]) {
            translate([sx * (chassis_w / 2 - wall_t / 2), rear_axle_y, axle_z + 8.0])
                cube([wall_t + 2.0, 12.0, 16.0], center = true);
            translate([sx * (chassis_w / 2 - wall_t / 2), rear_axle_y, axle_z])
                rotate([0, 90, 0])
                    cylinder(h = wall_t + 2.0, d = 12.0, center = true);
        }

        // Front idler axle holes (left & right) at exact wheelbase ahead of Geekservo shafts
        for (sx = [-1, 1]) {
            translate([sx * (chassis_w / 2 - wall_t / 2), front_axle_y, axle_z])
                rotate([0, 90, 0])
                    cylinder(h = wall_t + 2.0, d = LEGO_PIN_HOLE_D + FIT_TOL, center = true);
        }

        // Built-in under-chassis IR cliff sensor floor windows + M3 / zip-tie holes (3x)
        // Front-left & front-right windows (IR LEDs point straight down at the outer front corners)
        for (sx = [-1, 1]) {
            translate([sx * 35.0, cliff_fy, base_t / 2])
                cube([cliff_win, cliff_win, base_t + 1.0], center = true);
            // M3 mounting hole (or zip-tie anchor) near inner side of PCB
            translate([sx * 20.0, cliff_fy, base_t / 2])
                cylinder(h = base_t + 1.0, d = 3.2, center = true);
        }
        // Rear-centre window + M3 mounting hole
        translate([0, cliff_ry, base_t / 2])
            cube([cliff_win, cliff_win, base_t + 1.0], center = true);
        translate([11.0, cliff_ry, base_t / 2])
            cylinder(h = base_t + 1.0, d = 3.2, center = true);

        // Front & rear Technic pin holes for optional LEGO bumpers, headlights, or external arms
        for (sy = [-1, 1]) {
            for (ix = [-4, -3, -2, 0, 2, 3, 4]) {
                translate([ix * LEGO_PITCH, sy * (chassis_l / 2 - wall_t / 2), 6.5])
                    rotate([90, 0, 0])
                        cylinder(h = wall_t + 2.0, d = LEGO_PIN_HOLE_D + FIT_TOL, center = true);
            }
        }

        // Zip-tie slots in the floor for Geekservos (rear left/right) and 4xAA battery box (centre)
        for (sx = [-1, 1], dy = [12, 28]) {
            translate([sx * (chassis_w / 2 - wall_t - gs_w / 2), gs_rear_y + dy, base_t / 2])
                cube([6.0, 3.5, base_t + 1.0], center = true);
        }
        for (sx = [-1, 1], y = [-12, 24]) {
            translate([sx * 24, y, base_t / 2])
                cube([3.5, 7.0, base_t + 1.0], center = true);
        }

        // Centre weight-saving & wiring pass-through slot under the battery bay
        translate([0, 6, base_t / 2])
            linear_extrude(base_t + 1.0, center = true)
                rounded_rect(26, 28, r = 5);
    }
}

// --- 2. Removable Basic-LEGO-Stud Roof Bridge (11 x 8 studs) ---
// Sits flush on the internal chassis ledges over the 4xAA battery bay.
// Prints completely flat on the bed (zero supports!) and lifts off to swap AA batteries.
module stud_bridge() {
    union() {
        // Flat LEGO plate
        translate([0, 0, bridge_t / 2])
            cube([bridge_w, bridge_d, bridge_t], center = true);

        // Full 11 x 8 grid of basic LEGO studs on top
        translate([-(bridge_nx - 1) * LEGO_PITCH / 2, -(bridge_ny - 1) * LEGO_PITCH / 2, bridge_t])
            lego_stud_grid(nx = bridge_nx, ny = bridge_ny);
    }
}

// --- 3. Front Idler Axle Pin + Retaining Collar (print 2x, upright, zero supports!) ---
module idler_axle_pin() {
    union() {
        // Flat inner flange (sits inside the chassis wall)
        cylinder(h = 2.4, d = 9.5);
        // Smooth round shaft (passes through wall + LEGO 57519 sprocket hub)
        translate([0, 0, 2.4])
            cylinder(h = idler_shaft_l, d = idler_shaft_d);
    }
}

module idler_collar() {
    // Push-fit outer retaining ring (add a tiny dab of hot glue or rubber band if loose)
    difference() {
        cylinder(h = 3.2, d = 9.5);
        translate([0, 0, -0.1])
            cylinder(h = 3.4, d = idler_shaft_d + FIT_TOL * 0.6);
    }
}

// --- 4. Quick 15-minute FIT_TOL Test Coupon ---
module fit_test_coupon() {
    union() {
        // 2x2 LEGO stud pad
        translate([0, 0, 1.6]) cube([16, 16, 3.2], center = true);
        translate([-LEGO_PITCH / 2, -LEGO_PITCH / 2, 3.2])
            lego_stud_grid(nx = 2, ny = 2);

        // Single Technic pin hole next to it
        translate([16, 0, 0])
            technic_beam(holes = 2, thick = wall_t);

        // Sample idler pin + collar
        translate([42, 0, 0]) idler_axle_pin();
        translate([56, 0, 0]) idler_collar();
    }
}

// --- Render selected part (all flat on Z = 0 for Anycubic Kobra 1!) ---
if (part == "chassis") {
    tank_chassis();
} else if (part == "stud_bridge") {
    stud_bridge();
} else if (part == "idlers") {
    for (i = [0, 1]) {
        translate([i * 16, 0, 0])  idler_axle_pin();
        translate([i * 16, 16, 0]) idler_collar();
    }
} else if (part == "fit_test") {
    fit_test_coupon();
} else {
    // "all" layout — total footprint ~180 x 128 mm (fits easily on Anycubic Kobra 1 220x220 bed!)
    tank_chassis();

    // Removable 11x8 basic-LEGO-stud top deck (rotated 90 deg, flat bottom on bed, ZERO supports!)
    translate([chassis_w / 2 + bridge_d / 2 + 10, 16, 0])
        rotate([0, 0, 90])
            stud_bridge();

    // 2x front idler pins + 2x retaining collars tucked beside the chassis
    for (i = [0, 1]) {
        translate([chassis_w / 2 + 18 + i * 16, -42, 0]) idler_axle_pin();
        translate([chassis_w / 2 + 18 + i * 16, -56, 0]) idler_collar();
    }
}
