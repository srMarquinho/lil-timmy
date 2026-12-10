import { createElement } from "react";
import {
  DatabaseIcon,
  RefreshIcon,
  SlidersIcon,
  SparklesIcon,
  TrashIcon,
} from "../icons/index.tsx";
import { usePresenter } from "./AiVoiceCard.presenter.ts";
import { VOICE_BADGE_ICONS } from "./voiceBadgeIcons.ts";

export function AiVoiceCard() {
  const {
    labels,
    hasApiKey,
    aiVoiceEnabled,
    voicePitchBoost,
    pitchSlider,
    aiVoiceActive,
    voiceBadge,
    voiceStatus,
    voiceStatusKind,
    sectionTitle,
    aiVoiceHint,
    aiPitchLabel,
    showRetryAiVoice,
    showCacheSection,
    cacheSummaryText,
    showClearCache,
    onToggleAiVoice,
    onChangePitchBoost,
    onRetryAiVoice,
    onClearVoiceCache,
  } = usePresenter();

  return (
    <section className={`card ${hasApiKey ? "" : "card-ai-locked"}`}>
      <div className="card-header-row">
        <h3 className="with-icon">
          <SparklesIcon size={16} />
          {sectionTitle}
        </h3>
        <span
          className={`status-badge status-badge-${voiceBadge.tone}`}
          title={voiceBadge.title}
        >
          {createElement(VOICE_BADGE_ICONS[voiceBadge.iconKey], { size: 14 })}
          {voiceBadge.label}
        </span>
      </div>

      <div className={`ai-controls-group ${hasApiKey ? "" : "is-disabled"}`}>
        <label className="checkbox-field">
          <input
            type="checkbox"
            checked={aiVoiceEnabled}
            disabled={!hasApiKey}
            onChange={(ev) => onToggleAiVoice(ev.target.checked)}
          />
          <span>{labels.aiCheckbox}</span>
        </label>
        <p className="hint">{aiVoiceHint}</p>
        <label className="field">
          <span className="with-icon">
            <SlidersIcon size={14} />
            {aiPitchLabel}
          </span>
          <input
            type="range"
            min={pitchSlider.min}
            max={pitchSlider.max}
            step={pitchSlider.step}
            value={voicePitchBoost}
            disabled={!aiVoiceActive}
            onChange={(ev) => onChangePitchBoost(Number(ev.target.value))}
          />
        </label>
        {voiceStatus && (
          <p className={`hint voice-status-inline voice-status-${voiceStatusKind}`}>
            {labels.activeEnginePrefix}
            <strong>{voiceStatus}</strong>
          </p>
        )}
        {showRetryAiVoice && (
          <div className="btn-row">
            <button
              className="btn-secondary"
              type="button"
              disabled={!hasApiKey}
              onClick={onRetryAiVoice}
            >
              <RefreshIcon size={15} />
              {labels.retryAi}
            </button>
          </div>
        )}
      </div>

      {showCacheSection && (
        <>
          <p className="hint with-icon">
            <DatabaseIcon size={14} />
            {cacheSummaryText}
          </p>
          {showClearCache && (
            <div className="btn-row">
              <button className="btn-secondary" type="button" onClick={onClearVoiceCache}>
                <TrashIcon size={15} />
                {labels.clearCache}
              </button>
            </div>
          )}
        </>
      )}
    </section>
  );
}
