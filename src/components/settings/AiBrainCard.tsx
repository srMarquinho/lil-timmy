import { BrainIcon } from "../icons/index.tsx";
import { usePresenter } from "./AiBrainCard.presenter.ts";

export function AiBrainCard() {
  const { geminiApiKey, onUpdateApiKey } = usePresenter();

  return (
    <section className="card">
      <h3 className="with-icon">
        <BrainIcon size={15} />
        AI Brain (Private on This Device)
      </h3>
      <p className="hint">
        Stored only in this browser&apos;s <code>localStorage</code> — never uploaded to GitHub!
        Leave blank for the built-in offline buddy.
      </p>
      <label className="field">
        <span>Gemini API Key</span>
        <input
          type="password"
          placeholder="AIza..."
          value={geminiApiKey}
          onChange={(ev) => onUpdateApiKey(ev.target.value.trim())}
        />
      </label>
      <div className="btn-row">
        <button className="btn-secondary" type="button" onClick={() => onUpdateApiKey("")}>
          Clear Key
        </button>
      </div>
    </section>
  );
}
