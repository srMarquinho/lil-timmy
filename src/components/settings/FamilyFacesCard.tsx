import { CloseIcon, EyeIcon } from "../icons/index.tsx";
import { usePresenter } from "./FamilyFacesCard.presenter.ts";

export function FamilyFacesCard() {
  const {
    cameraActive,
    videoRef,
    faceProfiles,
    enrollName,
    setEnrollName,
    noFacesLabel,
    enrollNamePlaceholder,
    onToggleCamera,
    onEnrollFace,
    onDeleteFace,
  } = usePresenter();

  return (
    <section className="card">
      <h3 className="with-icon">
        <EyeIcon size={15} />
        Family Faces (Private on This Device)
      </h3>
      <p className="hint">
        Uses the robot&apos;s front camera. Photos stay privately inside this robot only!
      </p>
      <video
        ref={videoRef}
        className={`cam-preview ${cameraActive ? "" : "hidden"}`}
        autoPlay
        playsInline
        muted
      />
      <div className="btn-row">
        <button className="btn-secondary" type="button" onClick={onToggleCamera}>
          {cameraActive ? "Stop Camera" : "Start Camera"}
        </button>
      </div>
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
          Save Face
        </button>
      </div>
      <ul className="face-list">
        {faceProfiles.length === 0 ? (
          <li>{noFacesLabel}</li>
        ) : (
          faceProfiles.map((p) => (
            <li key={p.name}>
              <span>
                {p.name} ({p.count})
              </span>
              <button
                className="btn-secondary"
                type="button"
                aria-label={`Delete ${p.name}`}
                onClick={() => onDeleteFace(p.name)}
              >
                <CloseIcon size={13} />
              </button>
            </li>
          ))
        )}
      </ul>
    </section>
  );
}
