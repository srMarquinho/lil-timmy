// Presenter for the AI Brain (Gemini) card: private API key, AI Brain toggle,
// live status with countdown, Test AI Key ping, and retry button.

import { useAiStatus } from "../../hooks/useAiStatus.ts";
import { formatCooldownCompact } from "../../robot/geminiRetry.ts";
import { useRobotStore } from "../../store/useRobotStore.ts";
import { isAiBrainActive } from "../../utils/brainDisplay.ts";
import { BRAIN_SECTION_TITLES } from "../../utils/brainLabels.ts";
import { SETTINGS_LABELS } from "../../utils/settingsLabels.ts";

export function usePresenter() {
  const language = useRobotStore((s) => s.settings.language);
  const geminiApiKey = useRobotStore((s) => s.settings.geminiApiKey);
  const aiBrainEnabled = useRobotStore((s) => s.settings.aiBrainEnabled);
  const brainKeyTestStatus = useRobotStore((s) => s.brainKeyTestStatus);

  const onUpdateApiKey = useRobotStore((s) => s.updateApiKey);
  const onToggleAiBrain = useRobotStore((s) => s.toggleAiBrain);
  const onRetryAiBrain = useRobotStore((s) => s.retryAiBrain);
  const onTestAiKey = useRobotStore((s) => s.testAiKey);

  const testCooldownEnd =
    brainKeyTestStatus.state === "error" ? brainKeyTestStatus.cooldownEndsAt : undefined;
  const { brainStatus, nowMs } = useAiStatus(testCooldownEnd);

  const labels = SETTINGS_LABELS[language].brain;
  const hasApiKey = Boolean(geminiApiKey.trim());
  const aiBrainActive = isAiBrainActive({ aiBrainEnabled, geminiApiKey });

  const isTestingKey = brainKeyTestStatus.state === "testing";
  let testResultMessage = "";
  let testResultTone: "ai" | "fallback" | "error" | "browser" = "browser";
  if (brainKeyTestStatus.state === "testing") {
    testResultMessage = labels.testingAiKey;
    testResultTone = "browser";
  } else if (brainKeyTestStatus.state === "ok") {
    testResultMessage = labels.testAiKeyOk;
    testResultTone = "ai";
  } else if (brainKeyTestStatus.state === "error") {
    const remainingMs =
      brainKeyTestStatus.cooldownEndsAt !== undefined
        ? Math.max(0, brainKeyTestStatus.cooldownEndsAt - nowMs)
        : 0;
    const cooldownText = remainingMs > 0 ? formatCooldownCompact(remainingMs) : "";
    testResultMessage = labels.testAiKeyFail[brainKeyTestStatus.reason](cooldownText);
    testResultTone = brainKeyTestStatus.reason === "invalid-key" ? "error" : "fallback";
  }

  return {
    labels,
    sectionTitle: BRAIN_SECTION_TITLES[language].ai,
    geminiApiKey,
    hasApiKey,
    aiBrainEnabled,
    brainStatus,
    aiBrainHint: hasApiKey ? labels.aiHintWithKey : labels.aiHintNoKey,
    showRetryAiBrain: Boolean(aiBrainActive && brainStatus.reason !== null),
    isTestingKey,
    testResultMessage,
    testResultTone,
    onUpdateApiKey,
    onToggleAiBrain,
    onRetryAiBrain,
    onTestAiKey,
  };
}
