import { BrainIcon } from "../icons/index.tsx";
import { usePresenter } from "./AiBrainCard.presenter.ts";

export function AiBrainCard() {
  const { labels, geminiApiKey, onUpdateApiKey } = usePresenter();

  return (
    <section className="card">
      <h3 className="with-icon">
        <BrainIcon size={16} />
        {labels.title}
      </h3>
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
        <button className="btn-secondary" type="button" onClick={() => onUpdateApiKey("")}>
          {labels.clearKey}
        </button>
      </div>
    </section>
  );
}
