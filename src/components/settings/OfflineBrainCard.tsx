import { BrainIcon, CheckCircleIcon, SparklesIcon } from "../icons/index.tsx";
import { usePresenter } from "./OfflineBrainCard.presenter.ts";

export function OfflineBrainCard() {
  const { labels, badge, sectionTitle, fallbackHint, onTestOfflineBrain } = usePresenter();

  return (
    <section className="card">
      <div className="card-header-row">
        <h3 className="with-icon">
          <BrainIcon size={16} />
          {sectionTitle}
        </h3>
        <span className={`status-badge status-badge-${badge.tone}`} title={badge.title}>
          {badge.isActive ? <CheckCircleIcon size={14} /> : <BrainIcon size={14} />}
          {badge.label}
        </span>
      </div>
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
