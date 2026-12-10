// Pure maths helper for the Gaming Remote's virtual thumbstick.
// Turns a finger offset (dx, dy) from the centre into a clamped knob position
// and one of the 4 body drive directions (or null inside the dead-zone).

export type DriveDirection = "FWD" | "BACK" | "LEFT" | "RIGHT";

export interface JoystickReading {
  knobX: number;
  knobY: number;
  direction: DriveDirection | null;
}

export const DEFAULT_DEAD_ZONE_RATIO = 0.24;

export function resolveJoystickInput(
  dx: number,
  dy: number,
  maxRadius: number,
  deadZoneRatio = DEFAULT_DEAD_ZONE_RATIO
): JoystickReading {
  if (maxRadius <= 0) {
    return { knobX: 0, knobY: 0, direction: null };
  }

  const dist = Math.hypot(dx, dy);
  const clampedDist = Math.min(dist, maxRadius);
  const scale = dist > 0 ? clampedDist / dist : 0;
  const knobX = dx * scale;
  const knobY = dy * scale;

  if (dist < maxRadius * deadZoneRatio) {
    return { knobX, knobY, direction: null };
  }

  let direction: DriveDirection;
  if (Math.abs(dx) > Math.abs(dy)) {
    direction = dx > 0 ? "RIGHT" : "LEFT";
  } else {
    direction = dy > 0 ? "BACK" : "FWD";
  }

  return { knobX, knobY, direction };
}
