import { describe, expect, it } from "vitest";
import {
  getBrainReplyTagDisplay,
  getBrainStatusDisplay,
  getOverallAiHudStatus,
  isAiBrainActive,
  isBrainQuotaActive,
  resolveAiStatus,
} from "../brainDisplay.ts";
import {
  BRAIN_DETAIL_MESSAGES,
  BRAIN_SECTION_TITLES,
  BRAIN_STATUS_LABELS,
  IDLE_BRAIN_STATE,
  OFFLINE_BRAIN_BADGES,
} from "../brainLabels.ts";

describe("brainDisplay helpers", () => {
  it("reports AI Brain active only when enabled and a non-blank Gemini API key is set", () => {
    expect(isAiBrainActive({ aiBrainEnabled: true, geminiApiKey: "fake-key" })).toBe(true);
    expect(isAiBrainActive({ aiBrainEnabled: false, geminiApiKey: "fake-key" })).toBe(false);
    expect(isAiBrainActive({ aiBrainEnabled: true, geminiApiKey: "   " })).toBe(false);
    expect(isAiBrainActive({ aiBrainEnabled: false, geminiApiKey: "" })).toBe(false);
  });

  it("returns bilingual badges and pill labels for all 6 AI Brain states", () => {
    const now = 1_000_000;
    const configured = { aiBrainEnabled: true, geminiApiKey: "fake-key" };

    for (const lang of ["en", "pt"] as const) {
      // 1. AI Active
      const ai = getBrainStatusDisplay(configured, IDLE_BRAIN_STATE, lang, now);
      expect(ai.visualKey).toBe("ai");
      expect(ai.tone).toBe("ai");
      expect(ai.label).toBe(BRAIN_STATUS_LABELS[lang].ai(""));
      expect(ai.detail).toBe(BRAIN_DETAIL_MESSAGES[lang].ai(""));

      // 2. Offline mode (AI off or no key)
      const off = getBrainStatusDisplay(
        { aiBrainEnabled: false, geminiApiKey: "fake-key" },
        IDLE_BRAIN_STATE,
        lang,
        now
      );
      expect(off.visualKey).toBe("offline");
      expect(off.tone).toBe("offline");
      expect(off.detail.length).toBeGreaterThan(0);

      // 3. Fallback: No internet
      const noWifi = getBrainStatusDisplay(
        configured,
        { fallbackReason: "offline" },
        lang,
        now
      );
      expect(noWifi.visualKey).toBe("fallback-offline");
      expect(noWifi.tone).toBe("fallback");
      expect(noWifi.detail.length).toBeGreaterThan(0);

      // 4. Fallback: Invalid API key
      const badKey = getBrainStatusDisplay(
        configured,
        { fallbackReason: "invalid-key" },
        lang,
        now
      );
      expect(badKey.visualKey).toBe("fallback-invalid-key");
      expect(badKey.tone).toBe("error");
      expect(badKey.detail.length).toBeGreaterThan(0);

      // 5. Fallback: Quota with live countdown
      const quota = getBrainStatusDisplay(
        configured,
        { fallbackReason: "quota", cooldownEndsAt: now + 38_000 },
        lang,
        now
      );
      expect(quota.visualKey).toBe("fallback-quota");
      expect(quota.tone).toBe("quota");
      expect(quota.detail).toContain("38s");
      expect(quota.label).toContain("38s");

      // 6. Fallback: Temporary error
      const err = getBrainStatusDisplay(
        configured,
        { fallbackReason: "error" },
        lang,
        now
      );
      expect(err.visualKey).toBe("fallback-error");
      expect(err.tone).toBe("fallback");
    }
  });

  it("automatically treats an expired quota cooldown as AI active again", () => {
    const now = 2_000_000;
    const expired = { fallbackReason: "quota" as const, cooldownEndsAt: now - 1000 };
    expect(isBrainQuotaActive(expired, now)).toBe(false);

    const status = getBrainStatusDisplay(
      { aiBrainEnabled: true, geminiApiKey: "fake-key" },
      expired,
      "en",
      now
    );
    expect(status.visualKey).toBe("ai");
    expect(status.reason).toBeNull();
  });

  it("builds bilingual speech bubble source tags for AI, offline, and fallback replies", () => {
    const now = 3_000_000;
    expect(getBrainReplyTagDisplay(IDLE_BRAIN_STATE, "en", now)).toBeNull();

    const aiTag = getBrainReplyTagDisplay(
      { fallbackReason: null, lastReplySource: "ai" },
      "pt",
      now
    );
    expect(aiTag?.visualKey).toBe("ai");
    expect(aiTag?.label).toBe("IA");

    const quotaTag = getBrainReplyTagDisplay(
      {
        fallbackReason: "quota",
        cooldownEndsAt: now + 22_000,
        lastReplySource: "fallback",
        lastReplyFallbackReason: "quota",
      },
      "en",
      now
    );
    expect(quotaTag?.visualKey).toBe("fallback-quota");
    expect(quotaTag?.label).toContain("22s");
  });

  it("surfaces AI Voice quota/offline/error fallback in the overall face HUD status even when Brain is idle", () => {
    const now = 4_000_000;
    const settings = { aiBrainEnabled: true, aiVoiceEnabled: true, geminiApiKey: "fake-key" };

    // Reproduces the bug where AI Voice hit 429 (making the face sleepy) while Brain was idle
    const voiceQuota = getOverallAiHudStatus(
      settings,
      IDLE_BRAIN_STATE,
      { source: "browser-fallback", fallbackReason: "quota", cooldownEndsAt: now + 30_000 },
      "en",
      now
    );
    expect(voiceQuota.visualKey).toBe("fallback-quota");
    expect(voiceQuota.tone).toBe("quota");
    expect(voiceQuota.label).toContain("30s");
    expect(voiceQuota.detail).toContain("30s");

    // Portuguese version too
    const voiceQuotaPt = getOverallAiHudStatus(
      settings,
      IDLE_BRAIN_STATE,
      { source: "browser-fallback", fallbackReason: "quota", cooldownEndsAt: now + 30_000 },
      "pt",
      now
    );
    expect(voiceQuotaPt.visualKey).toBe("fallback-quota");
    expect(voiceQuotaPt.label).toContain("30s");

    // Once the Voice quota cooldown expires, HUD returns to AI active
    const expiredVoiceQuota = getOverallAiHudStatus(
      settings,
      IDLE_BRAIN_STATE,
      { source: "browser-fallback", fallbackReason: "quota", cooldownEndsAt: now - 1000 },
      "en",
      now
    );
    expect(expiredVoiceQuota.visualKey).toBe("ai");

    // Single source of truth: resolveAiStatus keeps isQuotaCoolingDown & nextCooldownEndsAt in lockstep
    const resolvedActive = resolveAiStatus(
      {
        settings,
        brainState: IDLE_BRAIN_STATE,
        voiceState: { source: "browser-fallback", fallbackReason: "quota", cooldownEndsAt: now + 15_000 },
      },
      now
    );
    expect(resolvedActive.isQuotaCoolingDown).toBe(true);
    expect(resolvedActive.nextCooldownEndsAt).toBe(now + 15_000);

    const resolvedExpired = resolveAiStatus(
      {
        settings,
        brainState: IDLE_BRAIN_STATE,
        voiceState: { source: "browser-fallback", fallbackReason: "quota", cooldownEndsAt: now - 1 },
      },
      now
    );
    expect(resolvedExpired.isQuotaCoolingDown).toBe(false);
    expect(resolvedExpired.nextCooldownEndsAt).toBeUndefined();

    // Regression: playing a cached petting clip (source: "ai-cache", fallbackReason: undefined)
    // while a voice quota cooldown is still running must keep quota status & countdown active!
    const cachedDuringCooldown = getOverallAiHudStatus(
      settings,
      IDLE_BRAIN_STATE,
      { source: "ai-cache", fallbackReason: undefined, cooldownEndsAt: now + 30_000 },
      "en",
      now
    );
    expect(cachedDuringCooldown.visualKey).toBe("fallback-quota");
    expect(cachedDuringCooldown.cooldownText).toBe("30s");
  });

  it("provides non-empty bilingual section titles and offline badges for the Brain tab", () => {
    expect(BRAIN_SECTION_TITLES.en.offline).toBe("Offline Brain");
    expect(BRAIN_SECTION_TITLES.pt.offline).toBe("Cérebro Offline");
    for (const lang of ["en", "pt"] as const) {
      expect(BRAIN_SECTION_TITLES[lang].ai.length).toBeGreaterThan(0);
      expect(BRAIN_SECTION_TITLES[lang].offline.length).toBeGreaterThan(0);
      expect(OFFLINE_BRAIN_BADGES[lang].active.label.length).toBeGreaterThan(0);
      expect(OFFLINE_BRAIN_BADGES[lang].standby.label.length).toBeGreaterThan(0);
    }
  });
});
