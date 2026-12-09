import { describe, expect, it, vi } from "vitest";
import { IDLE_VOICE_STATE } from "../../robot/voice.ts";
import {
  applyNameDraftChange,
  commitNameDraft,
  getNameInputValue,
} from "../SettingsDrawer.presenter.ts";
import {
  getMicButtonDisplay,
  getVoiceBadgeDisplay,
} from "../settings/QuickControlsCard.presenter.ts";

describe("SettingsDrawer name draft helpers", () => {
  it("lets the user clear the Robot Name box without snapping back to Lil Timmy", () => {
    const saveName = vi.fn();

    const clearedDraft = applyNameDraftChange("", saveName);
    expect(clearedDraft).toBe("");
    expect(getNameInputValue(clearedDraft, "Lil Timmy")).toBe("");
    expect(saveName).not.toHaveBeenCalled();

    const whitespaceDraft = applyNameDraftChange("   ", saveName);
    expect(whitespaceDraft).toBe("   ");
    expect(getNameInputValue(whitespaceDraft, "Lil Timmy")).toBe("   ");
    expect(saveName).not.toHaveBeenCalled();
  });

  it("saves non-empty names immediately while preserving spaces as the user types", () => {
    const saveName = vi.fn();

    const firstWord = applyNameDraftChange("Robo ", saveName);
    expect(firstWord).toBe("Robo ");
    expect(getNameInputValue(firstWord, "Robo")).toBe("Robo ");
    expect(saveName).toHaveBeenCalledWith("Robo ");

    const fullName = applyNameDraftChange("Robo Dog", saveName);
    expect(fullName).toBe("Robo Dog");
    expect(getNameInputValue(fullName, "Robo Dog")).toBe("Robo Dog");
    expect(saveName).toHaveBeenCalledWith("Robo Dog");
  });

  it("commits the draft on blur and restores the default if left blank", () => {
    const saveName = vi.fn();

    expect(commitNameDraft("", saveName)).toBeNull();
    expect(saveName).toHaveBeenCalledWith("");
    expect(getNameInputValue(null, "Lil Timmy")).toBe("Lil Timmy");

    saveName.mockClear();
    expect(commitNameDraft(null, saveName)).toBeNull();
    expect(saveName).not.toHaveBeenCalled();
  });
});

describe("SettingsDrawer quick-control mic button display", () => {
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

  it("mentions 'Hey {robotName}' in the active mic tooltip in both languages", () => {
    expect(getMicButtonDisplay(true, "en", "Naruto").title).toContain("Hey Naruto");
    expect(getMicButtonDisplay(true, "pt", "Naruto").title).toContain("Hey Naruto");
  });
});

describe("SettingsDrawer quick-control voice engine badge display", () => {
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
