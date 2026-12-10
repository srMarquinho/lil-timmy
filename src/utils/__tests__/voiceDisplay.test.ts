import { describe, expect, it } from "vitest";
import { DEFAULT_CONFIG } from "../../robot/config.ts";
import { IDLE_VOICE_STATE } from "../../robot/voice.ts";
import {
  FALLBACK_REASON_LABELS,
  formatAutoVoiceOption,
  formatFallbackReason,
  formatSystemVoiceOption,
  getMicButtonDisplay,
  getVoiceBadgeDisplay,
  getVoiceStatusKind,
  PITCH_SLIDER,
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

  it("exposes shared pitch slider bounds and clean system voice option labels", () => {
    expect(PITCH_SLIDER).toEqual({ min: 0.75, max: 1.35, step: 0.05 });
    expect(formatSystemVoiceOption({ name: "Grandpa (English)", lang: "en-GB" })).toBe(
      "Grandpa (English) · en-GB"
    );
    expect(formatAutoVoiceOption("Auto", { name: "Samantha" })).toBe("Auto (Samantha)");
    expect(formatAutoVoiceOption("Automática", { name: "Luciana" })).toBe(
      "Automática (Luciana)"
    );
    expect(formatAutoVoiceOption("Auto", null)).toBe("Auto");
    expect(formatAutoVoiceOption("Auto", { name: "   " })).toBe("Auto");
  });
});

describe("getMicButtonDisplay", () => {
  it("shows clear ON and OFF labels and titles in English", () => {
    const off = getMicButtonDisplay(false, "en");
    const on = getMicButtonDisplay(true, "en");

    expect(off.label).toBe("Mic Off");
    expect(on.label).toBe("Mic On");
    expect(off.label).not.toBe(on.label);
    expect(off.title).toContain("OFF");
    expect(on.title).toContain("ON");
  });

  it("shows clear ON and OFF labels and titles in Brazilian Portuguese", () => {
    const off = getMicButtonDisplay(false, "pt");
    const on = getMicButtonDisplay(true, "pt");

    expect(off.label).toBe("Mic Off");
    expect(on.label).toBe("Ouvindo");
    expect(off.label).not.toBe(on.label);
    expect(off.title).toContain("DESLIGADO");
    expect(on.title).toContain("LIGADO");
  });

  it("mentions 'Hey {robotName}' and falls back to DEFAULT_CONFIG.robotName when blank", () => {
    expect(getMicButtonDisplay(true, "en", "Naruto").title).toContain("Hey Naruto");
    expect(getMicButtonDisplay(true, "pt", "Naruto").title).toContain("Hey Naruto");
    expect(getMicButtonDisplay(true, "en", "  ").title).toContain(
      `Hey ${DEFAULT_CONFIG.robotName}`
    );
  });
});

describe("getVoiceBadgeDisplay", () => {
  it("distinguishes AI, cached AI, browser, and fallback modes in English and Portuguese", () => {
    const aiLive = getVoiceBadgeDisplay(
      {
        activeEngine: "ai",
        source: "ai-live",
        voiceLabel: "Puck · 142%",
        statusText: "✨ Gemini AI (Puck · 142%)",
      },
      true,
      "en"
    );
    expect(aiLive.kind).toBe("ai");
    expect(aiLive.label).toBe("AI Voice");

    const aiCachedPt = getVoiceBadgeDisplay(
      {
        activeEngine: "ai",
        source: "ai-cache",
        voiceLabel: "Puck · 142%",
        statusText: "✨ Gemini AI (Puck · 142% · cached)",
      },
      true,
      "pt"
    );
    expect(aiCachedPt.kind).toBe("cache");
    expect(aiCachedPt.label).toBe("IA · Cache");

    const fallbackEn = getVoiceBadgeDisplay(
      {
        activeEngine: "browser",
        source: "browser-fallback",
        voiceLabel: "Samantha",
        fallbackReason: "quota",
        statusText: "📱 Browser (Samantha) — fallback: 429",
      },
      true,
      "en"
    );
    expect(fallbackEn.kind).toBe("fallback");
    expect(fallbackEn.label).toBe("Fallback");
    expect(fallbackEn.title).toContain("quota");

    const browserPt = getVoiceBadgeDisplay(IDLE_VOICE_STATE, false, "pt");
    expect(browserPt.kind).toBe("browser");
    expect(browserPt.label).toBe("Navegador");
  });
});
