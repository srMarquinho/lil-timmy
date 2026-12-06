// LEGO Technic bumper arm for a downward-facing IR table-edge (cliff) sensor
// (TCRT5000 / FC-51 / HW-201). Reaches ~18 mm ahead of the tank track rollers
// and keeps the sensor ~10 mm above the table so it brakes BEFORE the tracks go over!
// Print 3 of these (front-left, front-right, back). Flat side down, no supports.

include <lego.scad>;

sensor_pcb_w = 15.0;
sensor_pcb_l = 32.0;
pcb_thick    = 3.0;
reach_mm     = 18.0;    // Forward reach past the front LEGO beam
drop_mm      = 14.0;    // Drop down toward the table

union() {
    // Top LEGO Technic beam (3 holes) that pins to the tank chassis corner
    technic_beam(holes = 3, thick = LEGO_BEAM_W);

    // Forward reach + drop arm
    translate([LEGO_PITCH - 3.5, -reach_mm, 0])
        cube([7.0, reach_mm + LEGO_BEAM_W / 2, LEGO_BEAM_W]);
    translate([LEGO_PITCH - 3.5, -reach_mm, -drop_mm])
        cube([7.0, 8.0, drop_mm + LEGO_BEAM_W]);

    // Horizontal cradle pointing the IR LEDs straight down at the table
    translate([LEGO_PITCH - sensor_pcb_w / 2, -reach_mm - sensor_pcb_l + 8.0, -drop_mm]) {
        difference() {
            cube([sensor_pcb_w, sensor_pcb_l, pcb_thick + 2.0]);
            // Open window underneath so the two IR LEDs look straight down at the table!
            translate([2.5, 2.0, -0.1])
                cube([sensor_pcb_w - 5.0, 14.0, pcb_thick + 2.5]);
            // M3 screw hole (or small zip-tie) to hold the sensor board
            translate([sensor_pcb_w / 2, 20.0, -0.1])
                cylinder(h = pcb_thick + 2.5, d = 3.2);
        }
    }
}
