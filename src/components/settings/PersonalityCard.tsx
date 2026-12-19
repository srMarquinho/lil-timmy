import { RobotIcon } from "../icons/index.tsx";
import { usePresenter } from "./PersonalityCard.presenter.ts";

export function PersonalityCard() {
  const {
    labels,
    robotNameField,
    ownerNameField,
    homeCityField,
    languageOptions,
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
      </div>
      <label className="field">
        <span>{labels.homeCity}</span>
        <input
          type="text"
          maxLength={48}
          placeholder={labels.homeCityPlaceholder}
          value={homeCityField.value}
          onChange={(ev) => homeCityField.onChange(ev.target.value)}
          onBlur={homeCityField.onCommit}
        />
        <small className="hint">{labels.homeCityHint}</small>
      </label>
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
