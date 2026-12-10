import { renderToStaticMarkup } from "react-dom/server";
import { afterEach, describe, expect, it, vi } from "vitest";
import { DEFAULT_CONFIG } from "../../robot/config.ts";
import type { RobotStoreState } from "../../store/types.ts";

let mockState: Partial<RobotStoreState> = {};

vi.mock("../../store/useRobotStore.ts", () => ({
  useRobotStore: (selector: (s: RobotStoreState) => unknown) =>
    selector(mockState as RobotStoreState),
}));

import { ChatBar } from "../ChatBar.tsx";
import { AiBrainCard } from "../settings/AiBrainCard.tsx";
import { AiVoiceCard } from "../settings/AiVoiceCard.tsx";
import { BrowserVoiceCard } from "../settings/BrowserVoiceCard.tsx";
import { OfflineBrainCard } from "../settings/OfflineBrainCard.tsx";
import { TopHud } from "../TopHud.tsx";

function setMockState(overrides: Partial<RobotStoreState>) {
  mockState = {
    settings: { ...DEFAULT_CONFIG, aiBrainEnabled: true, geminiApiKey: "fake-key" },
    currentPerson: null,
    remoteOpen: false,
    isStandby: false,
    speechText: "",
    brainState: { fallbackReason: null, lastReplySource: null },
    voiceState: {
      activeEngine: null,
      source: null,
      voiceLabel: "",
      statusText: "",
    },
    brainKeyTestStatus: { state: "idle" },
    openRemote: vi.fn(),
    openSettings: vi.fn(),
    updateApiKey: vi.fn(),
    toggleAiBrain: vi.fn(),
    retryAiBrain: vi.fn(),
    testAiKey: vi.fn(),
    testOfflineBrain: vi.fn(),
    toggleAiVoice: vi.fn(),
    changePitchBoost: vi.fn(),
    retryAiVoice: vi.fn(),
    clearVoiceCache: vi.fn(),
    changeSystemVoice: vi.fn(),
    changeBrowserPitchBoost: vi.fn(),
    testBrowserFallbackVoice: vi.fn(),
    availableSystemVoices: [],
    voiceStatus: "",
    cacheStats: null,
    ...overrides,
  };
}

afterEach(() => {
  mockState = {};
});

describe("AI Status UI (TopHud, ChatBar, and AiBrainCard)", () => {
  it("renders a frameless AI icon in TopHud and hides it in Remote and Standby modes", () => {
    setMockState({});
    const aiHtml = renderToStaticMarkup(<TopHud />);
    expect(aiHtml).toContain("btn-hud btn-icon btn-hud-plain hud-ai-tone-ai");
    expect(aiHtml).toContain('aria-expanded="false"');
    expect(aiHtml).not.toContain("hud-status-popover");
    expect(aiHtml).not.toContain("pill-ai-status");

    setMockState({ brainState: { fallbackReason: "invalid-key", lastReplySource: null } });
    expect(renderToStaticMarkup(<TopHud />)).toContain("hud-ai-tone-error");

    setMockState({ brainState: { fallbackReason: "offline", lastReplySource: null } });
    expect(renderToStaticMarkup(<TopHud />)).toContain("hud-ai-tone-fallback");

    // AI Voice quota fallback turns the face HUD icon amber and renders the human-readable countdown to the left of the icon
    setMockState({
      brainState: { fallbackReason: null, lastReplySource: null },
      voiceState: {
        activeEngine: "browser",
        source: "browser-fallback",
        voiceLabel: "Karen",
        fallbackReason: "quota",
        cooldownEndsAt: Date.now() + (15 * 60 + 16) * 60 * 1000 + 39_000,
        statusText: "",
      },
    });
    const quotaHudHtml = renderToStaticMarkup(<TopHud />);
    expect(quotaHudHtml).toContain("hud-ai-tone-quota");
    expect(quotaHudHtml).toContain('<span class="hud-ai-countdown">15h 16m 39s</span><svg');

    setMockState({
      settings: { ...DEFAULT_CONFIG, aiBrainEnabled: false, geminiApiKey: "" },
    });
    expect(renderToStaticMarkup(<TopHud />)).toContain("hud-ai-tone-offline");

    setMockState({ remoteOpen: true });
    expect(renderToStaticMarkup(<TopHud />)).not.toContain("hud-ai-tone-");

    setMockState({ isStandby: true });
    expect(renderToStaticMarkup(<TopHud />)).not.toContain("hud-ai-tone-");
  });

  it("renders the speech source tag above subtitles in ChatBar and hides it in Standby", () => {
    setMockState({
      speechText: "What is a robot's favourite snack? Computer chips!",
      brainState: {
        fallbackReason: "quota",
        cooldownEndsAt: Date.now() + 25_000,
        lastReplySource: "fallback",
        lastReplyFallbackReason: "quota",
      },
    });
    const html = renderToStaticMarkup(<ChatBar />);
    expect(html).toContain("speech-source-tag speech-source-quota");
    expect(html).toContain("Fallback · Quota");
    expect(html).toContain("Computer chips!");

    setMockState({
      speechText: "Computer chips!",
      isStandby: true,
      brainState: { fallbackReason: null, lastReplySource: "offline" },
    });
    expect(renderToStaticMarkup(<ChatBar />)).not.toContain("speech-source-tag");
  });

  it("renders detailed fallback status and Test AI Key result inside AiBrainCard", () => {
    setMockState({
      settings: { ...DEFAULT_CONFIG, aiBrainEnabled: true, geminiApiKey: "bad-key" },
      brainState: { fallbackReason: "invalid-key", lastReplySource: null },
      brainKeyTestStatus: { state: "error", reason: "invalid-key" },
    });
    const html = renderToStaticMarkup(<AiBrainCard />);
    expect(html).toContain("Fallback (Check API Key)");
    expect(html).toContain("Gemini rejected this API key");
    expect(html).toContain('class="field-row"><input id="gemini-api-key-input"');
    expect(html).toContain("Test AI Key");
    expect(html).toContain("Try AI Brain Again");
  });

  it("renders distinct Active and Standby/Paused badges across Brain and Voice cards", () => {
    // Healthy AI mode: Offline Brain & Browser Voice show Standby
    setMockState({
      settings: {
        ...DEFAULT_CONFIG,
        aiBrainEnabled: true,
        aiVoiceEnabled: true,
        geminiApiKey: "fake-key",
      },
      brainState: { fallbackReason: null, lastReplySource: "ai" },
      voiceState: {
        activeEngine: "ai",
        source: "ai-live",
        voiceLabel: "Puck",
        statusText: "",
      },
    });
    expect(renderToStaticMarkup(<OfflineBrainCard />)).toContain("Standby");
    expect(renderToStaticMarkup(<AiVoiceCard />)).toContain("Active");
    expect(renderToStaticMarkup(<BrowserVoiceCard />)).toContain("Standby");

    // Quota fallback mode: AI Voice shows Paused (Quota), Browser Voice & Offline Brain show Active
    setMockState({
      settings: {
        ...DEFAULT_CONFIG,
        aiBrainEnabled: true,
        aiVoiceEnabled: true,
        geminiApiKey: "fake-key",
      },
      brainState: { fallbackReason: "quota", lastReplySource: "fallback" },
      voiceState: {
        activeEngine: "browser",
        source: "browser-fallback",
        voiceLabel: "Karen",
        fallbackReason: "quota",
        statusText: "",
      },
    });
    expect(renderToStaticMarkup(<OfflineBrainCard />)).toContain("Active");
    const pausedVoiceHtml = renderToStaticMarkup(<AiVoiceCard />);
    expect(pausedVoiceHtml).toContain("Paused (Quota)");
    expect(pausedVoiceHtml).not.toContain(">Fallback<");
    const activeBrowserHtml = renderToStaticMarkup(<BrowserVoiceCard />);
    expect(activeBrowserHtml).toContain("Active");
    expect(activeBrowserHtml).not.toContain(">Fallback<");
  });
});
