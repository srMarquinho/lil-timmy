import { ClockIcon } from "../icons/index.tsx";
import { usePresenter } from "./ScreenPowerCard.presenter.ts";

export function ScreenPowerCard() {
  const { title, fieldLabel, hint, selectedValue, alwaysOnOptions, onChangeScreenAlwaysOn } =
    usePresenter();

  return (
    <section className="card">
      <h3 className="with-icon">
        <ClockIcon size={15} />
        {title}
      </h3>
      <label className="field">
        <span>{fieldLabel}</span>
        <select
          value={selectedValue}
          onChange={(ev) => onChangeScreenAlwaysOn(ev.target.value)}
        >
          {alwaysOnOptions.map((opt) => (
            <option key={opt.value} value={opt.value}>
              {opt.label}
            </option>
          ))}
        </select>
      </label>
      <p className="hint">{hint}</p>
    </section>
  );
}
