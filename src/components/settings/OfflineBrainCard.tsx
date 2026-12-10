import { BrainIcon, SparklesIcon } from "../icons/index.tsx";
import { usePresenter } from "./OfflineBrainCard.presenter.ts";

export function OfflineBrainCard() {
  const { labels, sectionTitle, fallbackHint, onTestOfflineBrain } = usePresenter();

  return (
    <section className="card">
      <h3 className="with-icon">
        <BrainIcon size={16} />
        {sectionTitle}
      </h3>
      <p className="hint">{fallbackHint}</p>
      <p className="hint">{labels.offlineAbilities}</p>
      <div className="btn-row">
        <button className="btn-secondary" type="button" onClick={onTestOfflineBrain}>
          <SparklesIcon size={15} />
          {labels.testOfflineBrain}
        </button>
      </div>
    </section>
  );
}
