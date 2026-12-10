import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { afterEach, describe, expect, it, vi } from "vitest";
import { DEFAULT_CONFIG } from "../../robot/config.ts";
import type { RobotStoreState } from "../../store/types.ts";

let mockState: Partial<RobotStoreState> = {};

vi.mock("../../store/useRobotStore.ts", () => ({
  useRobotStore: (selector: (s: RobotStoreState) => unknown) =>
    selector(mockState as RobotStoreState),
}));

import { useAiStatus } from "../useAiStatus.ts";

function captureUseAiStatus(extraCooldownEndsAt?: number) {
  let result: ReturnType<typeof useAiStatus> | null = null;
  function Probe() {
    result = useAiStatus(extraCooldownEndsAt);
    return null;
  }
  renderToStaticMarkup(createElement(Probe));
  if (!result) throw new Error("Expected useAiStatus result");
  return result as ReturnType<typeof useAiStatus>;
}

afterEach(() => {
  mockState = {};
});

describe("useAiStatus hook", () => {
  it("returns unified resolved, brainStatus, overallStatus, and replyTag from the store", () => {
    const futureCooldown = Date.now() + 25_000;
    mockState = {
      settings: {
        ...DEFAULT_CONFIG,
        language: "en",
        aiBrainEnabled: true,
        aiVoiceEnabled: true,
        geminiApiKey: "fake-key",
      },
      brainState: {
        fallbackReason: null,
        lastReplySource: "ai",
      },
      voiceState: {
        activeEngine: "browser",
        source: "browser-fallback",
        voiceLabel: "Karen",
        fallbackReason: "quota",
        cooldownEndsAt: futureCooldown,
        statusText: "",
      },
    };

    const status = captureUseAiStatus();
    expect(status.resolved.isQuotaCoolingDown).toBe(true);
    expect(status.resolved.nextCooldownEndsAt).toBe(futureCooldown);
    expect(status.brainStatus.visualKey).toBe("ai");
    expect(status.overallStatus.visualKey).toBe("fallback-quota");
    expect(status.replyTag?.visualKey).toBe("ai");
  });

  it("returns Portuguese labels and offline state when no API key is set", () => {
    mockState = {
      settings: {
        ...DEFAULT_CONFIG,
        language: "pt",
        aiBrainEnabled: true,
        aiVoiceEnabled: true,
        geminiApiKey: "",
      },
      brainState: {
        fallbackReason: null,
        lastReplySource: "offline",
      },
      voiceState: {
        activeEngine: "browser",
        source: "browser-primary",
        voiceLabel: "Luciana",
        statusText: "",
      },
    };

    const status = captureUseAiStatus();
    expect(status.resolved.isQuotaCoolingDown).toBe(false);
    expect(status.brainStatus.visualKey).toBe("offline");
    expect(status.brainStatus.label).toBe("Modo Offline");
    expect(status.overallStatus.visualKey).toBe("offline");
    expect(status.replyTag?.label).toBe("Offline");
  });
});
