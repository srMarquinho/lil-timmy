// Single source of truth for AI availability (Brain + Voice), quota cooldowns,
// resting-face sleepiness, HUD icon/popover display, and speech source tags.

import { formatCooldownCompact } from "../robot/geminiRetry.ts";
import { isQuotaExhaustedStatus, isVoiceQuotaExhausted } from "../robot/voice.ts";
import type {
  BrainFallbackReason,
  BrainState,
  BrainStatusTone,
  BrainVisualKey,
  Language,
  RobotSettings,
  VoiceFallbackReason,
  VoiceState,
} from "../types.ts";
import {
  BRAIN_DETAIL_MESSAGES,
  BRAIN_PILL_TOOLTIPS,
  BRAIN_REPLY_TAG_LABELS,
  BRAIN_STATUS_LABELS,
  BRAIN_TONE_BY_VISUAL_KEY,
  BRAIN_VISUAL_KEY_BY_REASON,
  VOICE_HUD_FALLBACK_LABELS,
} from "./brainLabels.ts";
import { isAiVoiceActive } from "./voiceDisplay.ts";

export interface BrainStatusDisplay {
  visualKey: BrainVisualKey;
  tone: BrainStatusTone;
  reason: BrainFallbackReason | null;
  label: string;
  detail: string;
  tooltip: string;
  cooldownRemainingMs: number;
  cooldownText: string;
}

export interface BrainReplyTagDisplay {
  visualKey: BrainVisualKey;
  tone: BrainStatusTone;
  label: string;
}

export interface AiStatusInput {
  settings?: Pick<RobotSettings, "aiBrainEnabled" | "aiVoiceEnabled" | "geminiApiKey">;
  brainState: Pick<BrainState, "fallbackReason" | "cooldownEndsAt">;
  voiceState?: Partial<Pick<VoiceState, "source" | "fallbackReason" | "cooldownEndsAt">>;
  voiceStatus?: string;
}

export interface ResolvedAiStatus {
  brainConfigured: boolean;
  brainReason: BrainFallbackReason | null;
  brainCooldownRemainingMs: number;
  voiceFallbackReason: VoiceFallbackReason | null;
  voiceCooldownRemainingMs: number;
  /** Single source of truth for whether Lil Timmy's resting face should be sleepy. */
  isQuotaCoolingDown: boolean;
  /** Earliest/latest active cooldown timestamp for live countdown ticks & auto-wakeup. */
  nextCooldownEndsAt?: number;
}

export function isAiBrainActive(
  settings: Pick<RobotSettings, "aiBrainEnabled" | "geminiApiKey">
): boolean {
  return settings.aiBrainEnabled && Boolean(settings.geminiApiKey.trim());
}

/** True only while Gemini Brain is actively cooling down from a 429 rate limit. */
export function isBrainQuotaActive(
  brainState: Pick<BrainState, "fallbackReason" | "cooldownEndsAt">,
  nowMs = Date.now()
): boolean {
  if (brainState.fallbackReason !== "quota") return false;
  if (brainState.cooldownEndsAt === undefined) return true;
  return brainState.cooldownEndsAt > nowMs;
}

/**
 * Single source of truth resolving AI Brain + AI Voice availability & quota cooldowns.
 * Every consumer (resting face, TopHud icon/popover, Settings card) derives from this.
 */
export function resolveAiStatus(input: AiStatusInput, nowMs = Date.now()): ResolvedAiStatus {
  const { settings, brainState, voiceState, voiceStatus = "" } = input;
  const brainConfigured = settings ? isAiBrainActive(settings) : true;

  let brainReason: BrainFallbackReason | null = null;
  let brainCooldownRemainingMs = 0;
  let brainCooldownEnd = 0;

  if (brainConfigured) {
    const brainCooldownActive =
      brainState.cooldownEndsAt !== undefined && brainState.cooldownEndsAt > nowMs;
    if (brainCooldownActive) {
      brainReason = "quota";
      brainCooldownRemainingMs = brainState.cooldownEndsAt! - nowMs;
      brainCooldownEnd = brainState.cooldownEndsAt!;
    } else if (brainState.fallbackReason) {
      if (brainState.fallbackReason === "quota") {
        if (brainState.cooldownEndsAt === undefined) {
          brainReason = "quota";
        }
      } else {
        brainReason = brainState.fallbackReason;
      }
    }
  }

  const voiceConfigured = settings ? isAiVoiceActive(settings) : true;
  const voiceCooldownActive =
    voiceState?.cooldownEndsAt !== undefined && voiceState.cooldownEndsAt > nowMs;
  const voiceCooldownExpired =
    voiceState?.cooldownEndsAt !== undefined && voiceState.cooldownEndsAt <= nowMs;

  let voiceFallbackReason: VoiceFallbackReason | null = null;
  let voiceCooldownRemainingMs = 0;
  let voiceCooldownEnd = 0;

  if (voiceConfigured) {
    // Active cooldown timestamp is ALWAYS authoritative — even if a cached petting clip played!
    const voiceQuotaFromState = !voiceCooldownExpired && isVoiceQuotaExhausted(voiceState as VoiceState);
    const voiceQuotaFromText = !voiceCooldownExpired && isQuotaExhaustedStatus(voiceStatus);
    if (voiceCooldownActive || voiceQuotaFromState || voiceQuotaFromText) {
      voiceFallbackReason = "quota";
      if (voiceCooldownActive) {
        voiceCooldownRemainingMs = voiceState!.cooldownEndsAt! - nowMs;
        voiceCooldownEnd = voiceState!.cooldownEndsAt!;
      }
    } else if (voiceState?.source === "browser-fallback") {
      const reason = voiceState.fallbackReason ?? "error";
      if (reason !== "quota") {
        voiceFallbackReason = reason;
      }
    }
  }

  const isQuotaCoolingDown = brainReason === "quota" || voiceFallbackReason === "quota";
  const maxCooldownEnd = Math.max(brainCooldownEnd, voiceCooldownEnd);

  return {
    brainConfigured,
    brainReason,
    brainCooldownRemainingMs,
    voiceFallbackReason,
    voiceCooldownRemainingMs,
    isQuotaCoolingDown,
    nextCooldownEndsAt: maxCooldownEnd > nowMs ? maxCooldownEnd : undefined,
  };
}

export function getBrainStatusDisplay(
  settings: Pick<RobotSettings, "aiBrainEnabled" | "geminiApiKey">,
  brainState: Pick<BrainState, "fallbackReason" | "cooldownEndsAt">,
  language: Language,
  nowMs = Date.now()
): BrainStatusDisplay {
  const resolved = resolveAiStatus(
    {
      settings: { ...settings, aiVoiceEnabled: false },
      brainState,
    },
    nowMs
  );

  let visualKey: BrainVisualKey = "offline";
  if (resolved.brainConfigured) {
    visualKey = resolved.brainReason ? BRAIN_VISUAL_KEY_BY_REASON[resolved.brainReason] : "ai";
  }

  const cooldownText =
    resolved.brainCooldownRemainingMs > 0
      ? formatCooldownCompact(resolved.brainCooldownRemainingMs)
      : "";

  return {
    visualKey,
    tone: BRAIN_TONE_BY_VISUAL_KEY[visualKey],
    reason: resolved.brainReason,
    label: BRAIN_STATUS_LABELS[language][visualKey](cooldownText),
    detail: BRAIN_DETAIL_MESSAGES[language][visualKey](cooldownText),
    tooltip: BRAIN_PILL_TOOLTIPS[language][visualKey](cooldownText),
    cooldownRemainingMs: resolved.brainCooldownRemainingMs,
    cooldownText,
  };
}

export function getBrainReplyTagDisplay(
  brainState: BrainState,
  language: Language,
  nowMs = Date.now()
): BrainReplyTagDisplay | null {
  if (!brainState.lastReplySource) return null;

  let visualKey: BrainVisualKey = "offline";
  let cooldownText = "";
  if (brainState.lastReplySource === "ai") {
    visualKey = "ai";
  } else if (brainState.lastReplySource === "fallback") {
    const reason = brainState.lastReplyFallbackReason ?? brainState.fallbackReason ?? "error";
    visualKey = BRAIN_VISUAL_KEY_BY_REASON[reason];
    if (reason === "quota" && brainState.cooldownEndsAt && brainState.cooldownEndsAt > nowMs) {
      cooldownText = formatCooldownCompact(brainState.cooldownEndsAt - nowMs);
    }
  }

  return {
    visualKey,
    tone: BRAIN_TONE_BY_VISUAL_KEY[visualKey],
    label: BRAIN_REPLY_TAG_LABELS[language][visualKey](cooldownText),
  };
}

/**
 * Combined AI status for the main face HUD icon & popover, derived from resolveAiStatus().
 */
export function getOverallAiHudStatus(
  settings: Pick<RobotSettings, "aiBrainEnabled" | "aiVoiceEnabled" | "geminiApiKey">,
  brainState: Pick<BrainState, "fallbackReason" | "cooldownEndsAt">,
  voiceState: Pick<VoiceState, "source" | "fallbackReason" | "cooldownEndsAt">,
  language: Language,
  nowMs = Date.now()
): BrainStatusDisplay {
  const brainDisplay = getBrainStatusDisplay(settings, brainState, language, nowMs);
  if (brainDisplay.reason !== null) {
    return brainDisplay;
  }

  const resolved = resolveAiStatus({ settings, brainState, voiceState }, nowMs);
  if (!resolved.voiceFallbackReason) {
    return brainDisplay;
  }

  if (resolved.voiceFallbackReason === "quota") {
    const cooldownText =
      resolved.voiceCooldownRemainingMs > 0
        ? formatCooldownCompact(resolved.voiceCooldownRemainingMs)
        : "";
    const copy = VOICE_HUD_FALLBACK_LABELS[language].quota;
    return {
      visualKey: "fallback-quota",
      tone: "quota",
      reason: "quota",
      label: copy.title(cooldownText),
      detail: copy.detail(cooldownText),
      tooltip: copy.detail(cooldownText),
      cooldownRemainingMs: resolved.voiceCooldownRemainingMs,
      cooldownText,
    };
  }

  const mappedKey: "offline" | "error" =
    resolved.voiceFallbackReason === "offline" ? "offline" : "error";
  const visualKey: BrainVisualKey =
    mappedKey === "offline" ? "fallback-offline" : "fallback-error";
  const copy = VOICE_HUD_FALLBACK_LABELS[language][mappedKey];
  return {
    visualKey,
    tone: "fallback",
    reason: mappedKey,
    label: copy.title(""),
    detail: copy.detail(""),
    tooltip: copy.detail(""),
    cooldownRemainingMs: 0,
    cooldownText: "",
  };
}
