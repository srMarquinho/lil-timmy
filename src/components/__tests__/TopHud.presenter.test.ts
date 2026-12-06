import { describe, expect, it } from "vitest";
import { IDLE_VOICE_STATE } from "../../robot/voice.ts";
import { getMicButtonDisplay, getVoiceBadgeDisplay } from "../TopHud.presenter.ts";

describe("TopHud mic button display", () => {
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
});

describe("TopHud voice engine badge display", () => {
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
