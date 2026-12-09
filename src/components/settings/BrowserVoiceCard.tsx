import { SlidersIcon, VolumeIcon } from "../icons/index.tsx";
import { usePresenter } from "./BrowserVoiceCard.presenter.ts";

export function BrowserVoiceCard() {
  const {
    settings,
    availableSystemVoices,
    browserSectionTitle,
    fallbackHint,
    systemVoiceLabel,
    autoVoiceLabel,
    browserPitchLabel,
    testBrowserVoiceLabel,
    singleSystemVoiceHint,
    onChangeSystemVoice,
    onChangeBrowserPitchBoost,
    onTestBrowserFallbackVoice,
  } = usePresenter();

  return (
    <section className="card">
      <h3 className="with-icon">
        <VolumeIcon size={15} />
        {browserSectionTitle}
      </h3>
      <p className="hint">{fallbackHint}</p>
      <label className="field">
        <span>{systemVoiceLabel}</span>
        <select
          value={settings.systemVoice[settings.language] ?? ""}
          onChange={(ev) => onChangeSystemVoice(ev.target.value)}
        >
          <option value="">{autoVoiceLabel}</option>
          {availableSystemVoices.map((v) => (
            <option key={v.voiceURI} value={v.voiceURI}>
              {v.name} ({v.lang})
            </option>
          ))}
        </select>
      </label>
      <label className="field">
        <span className="with-icon">
          <SlidersIcon size={13} />
          {browserPitchLabel}
        </span>
        <input
          type="range"
          min="0.75"
          max="1.35"
          step="0.05"
          value={settings.browserPitchBoost}
          onChange={(ev) => onChangeBrowserPitchBoost(Number(ev.target.value))}
        />
      </label>
      <div className="btn-row">
        <button className="btn-secondary" type="button" onClick={onTestBrowserFallbackVoice}>
          <VolumeIcon size={14} />
          {testBrowserVoiceLabel}
        </button>
      </div>
      {availableSystemVoices.length <= 1 && <p className="hint">{singleSystemVoiceHint}</p>}
    </section>
  );
}
