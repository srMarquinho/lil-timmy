// Single React hook bundling the Zustand AI status selectors, live countdown clock,
// and derived Brain / Overall HUD / Speech Reply displays.

import { useRobotStore } from "../store/useRobotStore.ts";
import {
  getBrainReplyTagDisplay,
  getBrainStatusDisplay,
  getOverallAiHudStatus,
  resolveAiStatus,
} from "../utils/brainDisplay.ts";
import { useCountdownNow } from "./useCountdownNow.ts";

export function useAiStatus(extraCooldownEndsAt?: number) {
  const language = useRobotStore((s) => s.settings.language);
  const aiBrainEnabled = useRobotStore((s) => s.settings.aiBrainEnabled);
  const aiVoiceEnabled = useRobotStore((s) => s.settings.aiVoiceEnabled);
  const geminiApiKey = useRobotStore((s) => s.settings.geminiApiKey);
  const brainState = useRobotStore((s) => s.brainState);
  const voiceState = useRobotStore((s) => s.voiceState);

  const aiSettings = { aiBrainEnabled, aiVoiceEnabled, geminiApiKey };
  const initialResolved = resolveAiStatus({ settings: aiSettings, brainState, voiceState });
  const activeCooldownEnd =
    Math.max(initialResolved.nextCooldownEndsAt ?? 0, extraCooldownEndsAt ?? 0) || undefined;
  const nowMs = useCountdownNow(activeCooldownEnd);

  const resolved = resolveAiStatus({ settings: aiSettings, brainState, voiceState }, nowMs);
  const brainStatus = getBrainStatusDisplay(aiSettings, brainState, language, nowMs);
  const overallStatus = getOverallAiHudStatus(aiSettings, brainState, voiceState, language, nowMs);
  const replyTag = getBrainReplyTagDisplay(brainState, language, nowMs);

  return {
    resolved,
    nowMs,
    brainStatus,
    overallStatus,
    replyTag,
  };
}
