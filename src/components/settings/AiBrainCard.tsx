import { BrainIcon, RefreshIcon, ShieldAlertIcon, SparklesIcon } from "../icons/index.tsx";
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
    onUpdateApiKey,
    onToggleAiBrain,
    onRetryAiBrain,
  } = usePresenter();

  return (
    <section className="card">
      <div className="card-header-row">
        <h3 className="with-icon">
          <BrainIcon size={16} />
          {sectionTitle}
        </h3>
        <span
          className={`status-badge status-badge-${brainStatus.kind === "offline" ? "browser" : brainStatus.kind}`}
        >
          {brainStatus.kind === "ai" && <SparklesIcon size={14} />}
          {brainStatus.kind === "fallback" && <ShieldAlertIcon size={14} />}
          {brainStatus.kind === "offline" && <BrainIcon size={14} />}
          {brainStatus.label}
        </span>
      </div>

      <p className="hint">{labels.hint}</p>
      <label className="field">
        <span>{labels.apiKeyLabel}</span>
        <input
          type="password"
          placeholder={labels.apiKeyPlaceholder}
          value={geminiApiKey}
          onChange={(ev) => onUpdateApiKey(ev.target.value.trim())}
        />
      </label>
      <div className="btn-row">
        <button
          className="btn-secondary"
          type="button"
          disabled={!hasApiKey}
          onClick={() => onUpdateApiKey("")}
        >
          {labels.clearKey}
        </button>
      </div>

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
