import { afterEach, describe, expect, it, vi } from "vitest";
import { EYE_COLOUR_PALETTE, pickRandomEyeColour } from "../eyeColours.ts";

describe("eyeColours", () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it("contains only valid lowercase 6-digit hex colours for <input type=\"color\">", () => {
    expect(EYE_COLOUR_PALETTE.length).toBeGreaterThanOrEqual(8);
    for (const colour of EYE_COLOUR_PALETTE) {
      expect(colour).toMatch(/^#[0-9a-f]{6}$/);
    }
    expect(new Set(EYE_COLOUR_PALETTE).size).toBe(EYE_COLOUR_PALETTE.length);
  });

  it("picks a different colour from the current eye colour (case-insensitive)", () => {
    vi.spyOn(Math, "random").mockReturnValue(0);
    const current = EYE_COLOUR_PALETTE[0].toUpperCase();
    const picked = pickRandomEyeColour(current);

    expect(picked).toBe(EYE_COLOUR_PALETTE[1]);
    expect(picked).not.toBe(EYE_COLOUR_PALETTE[0]);
  });

  it("picks a valid palette colour when starting from a custom hex colour", () => {
    vi.spyOn(Math, "random").mockReturnValue(0.5);
    const picked = pickRandomEyeColour("#123456");

    expect(EYE_COLOUR_PALETTE).toContain(picked);
  });
});
