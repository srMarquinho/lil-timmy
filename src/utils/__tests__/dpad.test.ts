import { describe, expect, it } from "vitest";
import { DPAD_ROWS } from "../dpad.ts";
import { SETTINGS_LABELS } from "../settingsLabels.ts";

describe("DPAD_ROWS", () => {
  it("contains every manual tank move command exactly once with bilingual labels", () => {
    const commands = DPAD_ROWS.flat();
    expect(commands).toEqual(["FWD", "LEFT", "STOP", "RIGHT", "BACK", "DANCE"]);
    expect(new Set(commands).size).toBe(commands.length);

    for (const cmd of commands) {
      expect(SETTINGS_LABELS.en.body.dpad[cmd].length).toBeGreaterThan(0);
      expect(SETTINGS_LABELS.pt.body.dpad[cmd].length).toBeGreaterThan(0);
    }
  });
});
