import { describe, expect, it } from "vitest";
import {
  BRAIN_SECTION_TITLES,
  BRAIN_STATUS_LABELS,
  getBrainStatusDisplay,
  isAiBrainActive,
} from "../brainDisplay.ts";

describe("brainDisplay helpers", () => {
  it("reports AI Brain active only when enabled and a non-blank Gemini API key is set", () => {
    expect(isAiBrainActive({ aiBrainEnabled: true, geminiApiKey: "fake-key" })).toBe(true);
    expect(isAiBrainActive({ aiBrainEnabled: false, geminiApiKey: "fake-key" })).toBe(false);
    expect(isAiBrainActive({ aiBrainEnabled: true, geminiApiKey: "   " })).toBe(false);
    expect(isAiBrainActive({ aiBrainEnabled: false, geminiApiKey: "" })).toBe(false);
  });

  it("returns bilingual brain status badges for AI active, quota fallback, and offline", () => {
    for (const lang of ["en", "pt"] as const) {
      expect(
        getBrainStatusDisplay({ aiBrainEnabled: true, geminiApiKey: "fake-key" }, false, lang)
      ).toEqual({ kind: "ai", label: BRAIN_STATUS_LABELS[lang].ai });

      expect(
        getBrainStatusDisplay({ aiBrainEnabled: true, geminiApiKey: "fake-key" }, true, lang)
      ).toEqual({ kind: "fallback", label: BRAIN_STATUS_LABELS[lang].fallback });

      expect(
        getBrainStatusDisplay({ aiBrainEnabled: false, geminiApiKey: "fake-key" }, false, lang)
      ).toEqual({ kind: "offline", label: BRAIN_STATUS_LABELS[lang].offline });

      expect(
        getBrainStatusDisplay({ aiBrainEnabled: true, geminiApiKey: "" }, false, lang)
      ).toEqual({ kind: "offline", label: BRAIN_STATUS_LABELS[lang].offline });
    }
  });

  it("provides non-empty bilingual section titles for AI Brain and Offline Fallback Brain", () => {
    for (const lang of ["en", "pt"] as const) {
      expect(BRAIN_SECTION_TITLES[lang].ai.length).toBeGreaterThan(0);
      expect(BRAIN_SECTION_TITLES[lang].offlineFallback.length).toBeGreaterThan(0);
      expect(BRAIN_SECTION_TITLES[lang].offlineActive.length).toBeGreaterThan(0);
    }
  });
});
