import { createElement } from "react";
import { BRAIN_STATUS_ICONS } from "../brainStatusIcons.ts";
import { BrainIcon, CheckCircleIcon, RefreshIcon } from "../icons/index.tsx";
import { usePresenter } from "./AiBrainCard.presenter.ts";

export function AiBrainCard() {
  const {
    labels,
    sectionTitle,
    geminiApiKey,
    hasApiKey,
    aiBrainEnabled,
    brainStatus,
    aiBrainHint,
    showRetryAiBrain,
    isTestingKey,
    testResultMessage,
    testResultTone,
    onUpdateApiKey,
    onToggleAiBrain,
    onRetryAiBrain,
    onTestAiKey,
  } = usePresenter();

  return (
    <section className="card">
      <div className="card-header-row">
        <h3 className="with-icon">
          <BrainIcon size={16} />
          {sectionTitle}
        </h3>
        <span
          className={`status-badge status-badge-${brainStatus.tone === "offline" ? "browser" : brainStatus.tone}`}
          title={brainStatus.tooltip}
        >
          {createElement(BRAIN_STATUS_ICONS[brainStatus.visualKey], { size: 14 })}
          {brainStatus.label}
        </span>
      </div>

      {brainStatus.visualKey !== "ai" && brainStatus.detail && (
        <p
          className={`hint voice-status-inline voice-status-${brainStatus.tone === "offline" ? "browser" : brainStatus.tone}`}
        >
          {brainStatus.detail}
        </p>
      )}

      <p className="hint">{labels.hint}</p>
      <div className="field">
        <label htmlFor="gemini-api-key-input">{labels.apiKeyLabel}</label>
        <div className="field-row">
          <input
            id="gemini-api-key-input"
            type="password"
            placeholder={labels.apiKeyPlaceholder}
            value={geminiApiKey}
            onChange={(ev) => onUpdateApiKey(ev.target.value.trim())}
          />
          <button
            className="btn-secondary"
            type="button"
            disabled={!hasApiKey || isTestingKey}
            onClick={() => void onTestAiKey()}
          >
            <CheckCircleIcon size={15} />
            {labels.testAiKey}
          </button>
        </div>
      </div>
      {testResultMessage && (
        <p className={`hint voice-status-inline voice-status-${testResultTone}`}>
          {testResultMessage}
        </p>
      )}

      <div className={`ai-controls-group ${hasApiKey ? "" : "is-disabled"}`}>
        <label className="checkbox-field">
          <input
            type="checkbox"
            checked={aiBrainEnabled}
            disabled={!hasApiKey}
            onChange={(ev) => onToggleAiBrain(ev.target.checked)}
          />
          <span>{labels.aiCheckbox}</span>
        </label>
        <p className="hint">{aiBrainHint}</p>
        {showRetryAiBrain && (
          <div className="btn-row">
            <button className="btn-secondary" type="button" onClick={onRetryAiBrain}>
              <RefreshIcon size={15} />
              {labels.retryAi}
            </button>
          </div>
        )}
      </div>
    </section>
  );
}
