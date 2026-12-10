import { CloseIcon, EyeIcon } from "../icons/index.tsx";
import { usePresenter } from "./FamilyFacesCard.presenter.ts";

export function FamilyFacesCard() {
  const {
    labels,
    cameraActive,
    cameraButtonLabel,
    videoRef,
    faceItems,
    enrollName,
    setEnrollName,
    enrollNamePlaceholder,
    onToggleCamera,
    onEnrollFace,
    onDeleteFace,
  } = usePresenter();

  return (
    <section className="card">
      <h3 className="with-icon">
        <EyeIcon size={16} />
        {labels.title}
      </h3>
      <p className="hint">{labels.hint}</p>
      <div className="split">
        <div className="split-col">
          <video
            ref={videoRef}
            className={`cam-preview ${cameraActive ? "" : "hidden"}`}
            autoPlay
            playsInline
            muted
          />
          <div className="btn-row">
            <button className="btn-secondary" type="button" onClick={onToggleCamera}>
              {cameraButtonLabel}
            </button>
          </div>
        </div>
        <div className="split-col">
          <div className="field-row">
            <input
              type="text"
              placeholder={enrollNamePlaceholder}
              maxLength={24}
              value={enrollName}
              onChange={(ev) => setEnrollName(ev.target.value)}
            />
            <button
              className="btn-primary"
              type="button"
              onClick={() => onEnrollFace(enrollName)}
            >
              {labels.saveFace}
            </button>
          </div>
          <ul className="face-list">
            {faceItems.length === 0 ? (
              <li>{labels.noFaces}</li>
            ) : (
              faceItems.map((item) => (
                <li key={item.name}>
                  <span>
                    {item.name} ({item.count})
                  </span>
                  <button
                    className="btn-secondary btn-icon"
                    type="button"
                    aria-label={item.deleteLabel}
                    onClick={() => onDeleteFace(item.name)}
                  >
                    <CloseIcon size={15} />
                  </button>
                </li>
              ))
            )}
          </ul>
        </div>
      </div>
    </section>
  );
}
