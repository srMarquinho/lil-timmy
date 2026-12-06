import { describe, expect, it } from "vitest";
import {
  FALLBACK_REASON_LABELS,
  formatFallbackReason,
  getVoiceStatusKind,
  VOICE_BADGE_LABELS,
  VOICE_SECTION_TITLES,
  VOICE_STATUS_KIND_BY_SOURCE,
} from "../voiceDisplay.ts";

describe("voiceDisplay utils", () => {
  it("maps every playback source to its UI status kind", () => {
    expect(VOICE_STATUS_KIND_BY_SOURCE["browser-fallback"]).toBe("fallback");
    expect(VOICE_STATUS_KIND_BY_SOURCE["ai-cache"]).toBe("cache");
    expect(VOICE_STATUS_KIND_BY_SOURCE["ai-live"]).toBe("ai");
    expect(VOICE_STATUS_KIND_BY_SOURCE["browser-primary"]).toBe("browser");
  });

  it("returns the matching status kind or defaults to browser when source is null", () => {
    expect(getVoiceStatusKind("browser-fallback")).toBe("fallback");
    expect(getVoiceStatusKind("ai-cache")).toBe("cache");
    expect(getVoiceStatusKind("ai-live")).toBe("ai");
    expect(getVoiceStatusKind("browser-primary")).toBe("browser");
    expect(getVoiceStatusKind(null)).toBe("browser");
  });

  it("provides bilingual voice section titles and badge labels", () => {
    expect(VOICE_SECTION_TITLES.en.ai).toBe("AI Voice (Gemini)");
    expect(VOICE_SECTION_TITLES.pt.ai).toBe("Voz de IA (Gemini)");
    expect(VOICE_BADGE_LABELS.en.cache).toBe("AI · Cached");
    expect(VOICE_BADGE_LABELS.pt.cache).toBe("IA · Cache");
  });

  it("formats fallback reasons in English and Portuguese with error as default", () => {
    expect(formatFallbackReason("quota", "en")).toBe(FALLBACK_REASON_LABELS.en.quota);
    expect(formatFallbackReason("offline", "pt")).toBe(FALLBACK_REASON_LABELS.pt.offline);
    expect(formatFallbackReason("audio-unavailable", "en")).toBe("Web Audio unavailable");
    expect(formatFallbackReason(undefined, "en")).toBe(FALLBACK_REASON_LABELS.en.error);
    expect(formatFallbackReason(undefined, "pt")).toBe(FALLBACK_REASON_LABELS.pt.error);
  });
});
