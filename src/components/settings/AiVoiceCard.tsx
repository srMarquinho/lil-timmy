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
    settings,
    aiVoiceActive,
    voiceStatus,
    voiceStatusKind,
    aiSectionTitle,
    aiVoiceCheckboxLabel,
    aiVoiceHint,
    aiPitchLabel,
    activeEnginePrefix,
    showRetryAiVoice,
    retryAiVoiceLabel,
    showCacheSection,
    cacheSummaryText,
    showClearCache,
    clearCacheLabel,
    onToggleAiVoice,
    onChangePitchBoost,
    onRetryAiVoice,
    onClearVoiceCache,
  } = usePresenter();

  return (
    <section className="card">
      <h3 className="with-icon">
        <SparklesIcon size={15} />
        {aiSectionTitle}
      </h3>
      <label className="checkbox-field">
        <input
          type="checkbox"
          checked={settings.aiVoiceEnabled}
          onChange={(ev) => onToggleAiVoice(ev.target.checked)}
        />
        <span>{aiVoiceCheckboxLabel}</span>
      </label>
      <p className="hint">{aiVoiceHint}</p>
      {aiVoiceActive && (
        <label className="field">
          <span className="with-icon">
            <SlidersIcon size={13} />
            {aiPitchLabel}
          </span>
          <input
            type="range"
            min="0.75"
            max="1.35"
            step="0.05"
            value={settings.voicePitchBoost}
            onChange={(ev) => onChangePitchBoost(Number(ev.target.value))}
          />
        </label>
      )}
      {voiceStatus && (
        <p className={`hint voice-status-inline voice-status-${voiceStatusKind}`}>
          {activeEnginePrefix}
          <code>{voiceStatus}</code>
        </p>
      )}
      {showRetryAiVoice && (
        <div className="btn-row">
          <button className="btn-secondary" type="button" onClick={onRetryAiVoice}>
            <RefreshIcon size={14} />
            {retryAiVoiceLabel}
          </button>
        </div>
      )}
      {showCacheSection && (
        <>
          <p className="hint with-icon">
            <DatabaseIcon size={13} />
            {cacheSummaryText}
          </p>
          {showClearCache && (
            <div className="btn-row">
              <button className="btn-secondary" type="button" onClick={onClearVoiceCache}>
                <TrashIcon size={14} />
                {clearCacheLabel}
              </button>
            </div>
          )}
        </>
      )}
    </section>
  );
}
