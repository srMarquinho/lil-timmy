import {
  DatabaseIcon,
  RefreshIcon,
  SlidersIcon,
  SparklesIcon,
  TrashIcon,
} from "../icons/index.tsx";
import { usePresenter } from "./AiVoiceCard.presenter.ts";

export function AiVoiceCard() {
  const {
    labels,
    aiVoiceEnabled,
    voicePitchBoost,
    pitchSlider,
    aiVoiceActive,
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
    <section className="card">
      <h3 className="with-icon">
        <SparklesIcon size={16} />
        {sectionTitle}
      </h3>
      <label className="checkbox-field">
        <input
          type="checkbox"
          checked={aiVoiceEnabled}
          onChange={(ev) => onToggleAiVoice(ev.target.checked)}
        />
        <span>{labels.aiCheckbox}</span>
      </label>
      <p className="hint">{aiVoiceHint}</p>
      {aiVoiceActive && (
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
            onChange={(ev) => onChangePitchBoost(Number(ev.target.value))}
          />
        </label>
      )}
      {voiceStatus && (
        <p className={`hint voice-status-inline voice-status-${voiceStatusKind}`}>
          {labels.activeEnginePrefix}
          <strong>{voiceStatus}</strong>
        </p>
      )}
      {showRetryAiVoice && (
        <div className="btn-row">
          <button className="btn-secondary" type="button" onClick={onRetryAiVoice}>
            <RefreshIcon size={15} />
            {labels.retryAi}
          </button>
        </div>
      )}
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
