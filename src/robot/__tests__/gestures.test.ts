import { afterEach, describe, expect, it, vi } from "vitest";
import { TouchGestureDetector } from "../gestures.ts";

describe("TouchGestureDetector (strokes, double-taps, and taps)", () => {
  afterEach(() => {
    vi.useRealTimers();
  });

  it("triggers stroke and emits heart particles when swiped across the face", () => {
    vi.useFakeTimers();
    const pets: string[] = [];
    const particles: Array<[number, number]> = [];
    const detector = new TouchGestureDetector({
      onPet: (spot) => pets.push(spot),
      onStrokeParticle: (x, y) => particles.push([x, y]),
    });

    detector.pointerDown(1, 100, 100, 1000);
    detector.pointerMove(1, 130, 100, 1020);
    detector.pointerMove(1, 175, 100, 1050);
    detector.pointerUp(1, 175, 100, 800, 400, 1060);

    vi.advanceTimersByTime(500);
    expect(pets).toEqual(["stroke"]);
    expect(particles.length).toBeGreaterThan(0);
    detector.dispose();
  });

  it("triggers double_tap immediately and skips single tap when tapped twice quickly", () => {
    vi.useFakeTimers();
    const pets: string[] = [];
    let doubleTapVisuals = 0;
    const detector = new TouchGestureDetector({
      onPet: (spot) => pets.push(spot),
      onDoubleTapVisual: () => {
        doubleTapVisuals += 1;
      },
    });

    detector.pointerDown(1, 200, 100, 1000);
    detector.pointerUp(1, 202, 100, 800, 400, 1040);

    detector.pointerDown(2, 205, 102, 1180);
    detector.pointerUp(2, 205, 102, 800, 400, 1210);

    expect(pets).toEqual(["double_tap"]);
    expect(doubleTapVisuals).toBe(1);

    vi.advanceTimersByTime(500);
    expect(pets).toEqual(["double_tap"]);
    detector.dispose();
  });

  it("triggers a normal tap after the double-tap window expires", () => {
    vi.useFakeTimers();
    const pets: string[] = [];
    const detector = new TouchGestureDetector({
      onPet: (spot) => pets.push(spot),
    });

    detector.pointerDown(1, 400, 80, 1000);
    detector.pointerUp(1, 400, 80, 800, 400, 1030);
    expect(pets).toEqual([]);

    vi.advanceTimersByTime(400);
    expect(pets).toEqual(["head"]);
    detector.dispose();
  });
});
