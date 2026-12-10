import { describe, expect, it } from "vitest";
import { resolveJoystickInput } from "../joystick.ts";

describe("resolveJoystickInput", () => {
  it("returns null direction inside the centre dead-zone", () => {
    const reading = resolveJoystickInput(4, -5, 50);
    expect(reading.direction).toBeNull();
    expect(reading.knobX).toBeCloseTo(4);
    expect(reading.knobY).toBeCloseTo(-5);
  });

  it("resolves all four drive directions clearly outside the dead-zone", () => {
    expect(resolveJoystickInput(0, -35, 50).direction).toBe("FWD");
    expect(resolveJoystickInput(0, 35, 50).direction).toBe("BACK");
    expect(resolveJoystickInput(-35, 0, 50).direction).toBe("LEFT");
    expect(resolveJoystickInput(35, 0, 50).direction).toBe("RIGHT");
  });

  it("clamps the visual knob offset to maxRadius when dragged outside the ring", () => {
    const reading = resolveJoystickInput(100, 0, 50);
    expect(reading.direction).toBe("RIGHT");
    expect(reading.knobX).toBeCloseTo(50);
    expect(reading.knobY).toBeCloseTo(0);

    const diagonal = resolveJoystickInput(80, 60, 50);
    expect(Math.hypot(diagonal.knobX, diagonal.knobY)).toBeCloseTo(50);
    expect(diagonal.direction).toBe("RIGHT");
  });

  it("handles zero or negative maxRadius safely", () => {
    expect(resolveJoystickInput(20, 20, 0)).toEqual({
      knobX: 0,
      knobY: 0,
      direction: null,
    });
  });
});
