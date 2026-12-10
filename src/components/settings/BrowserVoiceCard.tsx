import { createElement } from "react";
import { SlidersIcon, VolumeIcon } from "../icons/index.tsx";
import { usePresenter } from "./BrowserVoiceCard.presenter.ts";
import { VOICE_BADGE_ICONS } from "./voiceBadgeIcons.ts";

export function BrowserVoiceCard() {
  const {
    labels,
    voiceBadge,
    selectedVoiceURI,
    browserPitchBoost,
    pitchSlider,
    autoVoiceOptionLabel,
    systemVoiceOptions,
    showSingleVoiceHint,
    sectionTitle,
    fallbackHint,
    browserPitchLabel,
    onChangeSystemVoice,
    onChangeBrowserPitchBoost,
    onTestBrowserFallbackVoice,
  } = usePresenter();

  return (
    <section className="card">
      <div className="card-header-row">
        <h3 className="with-icon">
          <VolumeIcon size={16} />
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
      <p className="hint">{fallbackHint}</p>
      <label className="field">
        <span>{labels.systemVoice}</span>
        <select
          value={selectedVoiceURI}
          onChange={(ev) => onChangeSystemVoice(ev.target.value)}
        >
          <option value="">{autoVoiceOptionLabel}</option>
          {systemVoiceOptions.map((opt) => (
            <option key={opt.value} value={opt.value}>
              {opt.label}
            </option>
          ))}
        </select>
      </label>
      <label className="field">
        <span className="with-icon">
          <SlidersIcon size={14} />
          {browserPitchLabel}
        </span>
        <input
          type="range"
          min={pitchSlider.min}
          max={pitchSlider.max}
          step={pitchSlider.step}
          value={browserPitchBoost}
          onChange={(ev) => onChangeBrowserPitchBoost(Number(ev.target.value))}
        />
      </label>
      <div className="btn-row">
        <button className="btn-secondary" type="button" onClick={onTestBrowserFallbackVoice}>
          <VolumeIcon size={15} />
          {labels.testBrowserVoice}
        </button>
      </div>
      {showSingleVoiceHint && <p className="hint">{labels.singleSystemVoiceHint}</p>}
    </section>
  );
}
