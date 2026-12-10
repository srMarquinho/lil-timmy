import type { FaceStyle } from "../../types.ts";
import { RobotIcon } from "../icons/index.tsx";
import { usePresenter } from "./PersonalityCard.presenter.ts";

export function PersonalityCard() {
  const {
    labels,
    robotNameField,
    ownerNameField,
    eyeColor,
    faceStyle,
    faceStyleOptions,
    languageOptions,
    onUpdateEyeColor,
    onChangeFaceStyle,
    onChangeLanguage,
  } = usePresenter();

  return (
    <section className="card">
      <h3 className="with-icon">
        <RobotIcon size={16} />
        {labels.title}
      </h3>
      <div className="field-grid">
        <label className="field">
          <span>{labels.robotName}</span>
          <input
            type="text"
            maxLength={24}
            value={robotNameField.value}
            onChange={(ev) => robotNameField.onChange(ev.target.value)}
            onBlur={robotNameField.onCommit}
          />
        </label>
        <label className="field">
          <span>{labels.ownerName}</span>
          <input
            type="text"
            maxLength={24}
            value={ownerNameField.value}
            onChange={(ev) => ownerNameField.onChange(ev.target.value)}
            onBlur={ownerNameField.onCommit}
          />
        </label>
        <label className="field">
          <span>{labels.eyeColour}</span>
          <input
            type="color"
            value={eyeColor}
            onChange={(ev) => onUpdateEyeColor(ev.target.value)}
          />
        </label>
        <label className="field">
          <span>{labels.faceStyle}</span>
          <select
            value={faceStyle}
            onChange={(ev) => onChangeFaceStyle(ev.target.value as FaceStyle)}
          >
            {faceStyleOptions.map((opt) => (
              <option key={opt.value} value={opt.value}>
                {opt.label}
              </option>
            ))}
          </select>
        </label>
      </div>
      <div className="field">
        <span>{labels.language}</span>
        <div className="segmented" role="group" aria-label={labels.language}>
          {languageOptions.map((opt) => (
            <button
              key={opt.code}
              type="button"
              className={opt.active ? "active" : ""}
              aria-pressed={opt.active}
              onClick={() => onChangeLanguage(opt.code)}
            >
              {opt.label}
            </button>
          ))}
        </div>
      </div>
    </section>
  );
}
