import type { FaceStyle, Language } from "../../types.ts";
import { RobotIcon } from "../icons/index.tsx";
import { usePresenter, type PersonalityCardProps } from "./PersonalityCard.presenter.ts";

export function PersonalityCard(props: PersonalityCardProps) {
  const {
    settings,
    robotNameValue,
    ownerNameValue,
    faceStyleOptions,
    voicePresetOptions,
    faceStyleLabel,
    voicePresetLabel,
    onUpdateName,
    onCommitName,
    onUpdateOwnerName,
    onCommitOwnerName,
    onUpdateEyeColor,
    onChangeFaceStyle,
    onChangeLanguage,
    onChangeVoice,
  } = usePresenter(props);

  return (
    <section className="card">
      <h3 className="with-icon">
        <RobotIcon size={15} />
        Personality &amp; Look
      </h3>
      <div className="field-row">
        <label className="field">
          <span>Robot Name</span>
          <input
            type="text"
            maxLength={24}
            value={robotNameValue}
            onChange={(ev) => onUpdateName(ev.target.value)}
            onBlur={onCommitName}
          />
        </label>
        <label className="field">
          <span>Owner Name</span>
          <input
            type="text"
            maxLength={24}
            value={ownerNameValue}
            onChange={(ev) => onUpdateOwnerName(ev.target.value)}
            onBlur={onCommitOwnerName}
          />
        </label>
      </div>
      <div className="field-row">
        <label className="field">
          <span>Eye Colour</span>
          <input
            type="color"
            value={settings.eyeColor}
            onChange={(ev) => onUpdateEyeColor(ev.target.value)}
          />
        </label>
        <label className="field">
          <span>Language</span>
          <select
            value={settings.language}
            onChange={(ev) => onChangeLanguage(ev.target.value as Language)}
          >
            <option value="en">English</option>
            <option value="pt">Português (BR)</option>
          </select>
        </label>
      </div>
      <div className="field-row">
        <label className="field">
          <span>{faceStyleLabel}</span>
          <select
            value={settings.faceStyle}
            onChange={(ev) => onChangeFaceStyle(ev.target.value as FaceStyle)}
          >
            {faceStyleOptions.map((opt) => (
              <option key={opt.value} value={opt.value}>
                {opt.label}
              </option>
            ))}
          </select>
        </label>
        <label className="field">
          <span>{voicePresetLabel}</span>
          <select
            value={settings.voicePreset}
            onChange={(ev) => onChangeVoice(ev.target.value)}
          >
            {voicePresetOptions.map((opt) => (
              <option key={opt.value} value={opt.value}>
                {opt.label}
              </option>
            ))}
          </select>
        </label>
      </div>
    </section>
  );
}
