import { describe, expect, it } from "vitest";
import { SETTINGS_LABELS } from "../settingsLabels.ts";
import { SETTINGS_TAB_IDS } from "../settingsTabs.ts";

function collectLeafPaths(obj: Record<string, unknown>, prefix = ""): Record<string, unknown> {
  const result: Record<string, unknown> = {};
  for (const [key, value] of Object.entries(obj)) {
    const path = prefix ? `${prefix}.${key}` : key;
    if (value && typeof value === "object") {
      Object.assign(result, collectLeafPaths(value as Record<string, unknown>, path));
    } else {
      result[path] = value;
    }
  }
  return result;
}

describe("SETTINGS_LABELS", () => {
  it("has matching nested keys and non-empty strings in English and Portuguese", () => {
    const enLeaves = collectLeafPaths(SETTINGS_LABELS.en as unknown as Record<string, unknown>);
    const ptLeaves = collectLeafPaths(SETTINGS_LABELS.pt as unknown as Record<string, unknown>);

    expect(Object.keys(enLeaves).sort()).toEqual(Object.keys(ptLeaves).sort());

    for (const [path, value] of Object.entries(enLeaves)) {
      expect(typeof value, `en.${path}`).toBe(typeof ptLeaves[path]);
      if (typeof value === "string") {
        expect(value.trim().length, `en.${path}`).toBeGreaterThan(0);
        expect((ptLeaves[path] as string).trim().length, `pt.${path}`).toBeGreaterThan(0);
      }
    }
  });

  it("provides a non-empty label for every tab ID in both languages", () => {
    for (const tabId of SETTINGS_TAB_IDS) {
      expect(SETTINGS_LABELS.en.tabs[tabId].length).toBeGreaterThan(0);
      expect(SETTINGS_LABELS.pt.tabs[tabId].length).toBeGreaterThan(0);
    }
  });

  it("labels the faces settings tab and card as Familiar Faces in both languages", () => {
    expect(SETTINGS_LABELS.en.tabs.faces).toBe("Familiar Faces");
    expect(SETTINGS_LABELS.en.faces.title).toContain("Familiar Faces");
    expect(SETTINGS_LABELS.pt.tabs.faces).toBe("Rostos Conhecidos");
    expect(SETTINGS_LABELS.pt.faces.title).toContain("Rostos Conhecidos");
  });

  it("includes dynamic values in templated label functions in both languages", () => {
    for (const lang of ["en", "pt"] as const) {
      const labels = SETTINGS_LABELS[lang];
      expect(labels.voice.aiPitch(110)).toContain("110%");
      expect(labels.voice.browserPitch(95)).toContain("95%");
      expect(labels.voice.cacheSummary(4, 32, "0.42", "6")).toContain("4/32");
      expect(labels.voice.cacheSummary(4, 32, "0.42", "6")).toContain("0.42");
      expect(labels.faces.enrolPlaceholder("Buddy")).toContain("Buddy");
      expect(labels.faces.deleteFace("Buddy")).toContain("Buddy");
    }
  });
});
