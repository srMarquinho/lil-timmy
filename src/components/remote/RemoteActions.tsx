import { DonutIcon, LaughIcon, MusicIcon, SmileIcon, VolumeIcon } from "../icons/index.tsx";
import { usePresenter, type RemoteActionsProps } from "./RemoteActions.presenter.ts";

export function RemoteActions(props: RemoteActionsProps) {
  const {
    danceLabel,
    jokeLabel,
    facesLabel,
    voicesLabel,
    standbyLabel,
    standbyTitle,
    facesOpen,
    voicesOpen,
    onDance,
    onJoke,
    onOpenFaces,
    onOpenVoices,
    onEnterStandby,
  } = usePresenter(props);

  return (
    <div className="remote-right-pod">
      <div className="remote-actions">
        <button
          className="remote-action-btn"
          type="button"
          onClick={onDance}
        >
          <MusicIcon size={20} />
          <span>{danceLabel}</span>
        </button>
        <button
          className="remote-action-btn"
          type="button"
          onClick={onJoke}
        >
          <LaughIcon size={20} />
          <span>{jokeLabel}</span>
        </button>
        <button
          className={`remote-action-btn ${facesOpen ? "chip-active" : ""}`}
          type="button"
          aria-expanded={facesOpen}
          onClick={onOpenFaces}
        >
          <SmileIcon size={20} />
          <span>{facesLabel}</span>
        </button>
        <button
          className={`remote-action-btn ${voicesOpen ? "chip-active" : ""}`}
          type="button"
          aria-expanded={voicesOpen}
          onClick={onOpenVoices}
        >
          <VolumeIcon size={20} />
          <span>{voicesLabel}</span>
        </button>
        <button
          className="remote-action-btn remote-action-btn-wide"
          type="button"
          title={standbyTitle}
          onClick={onEnterStandby}
        >
          <DonutIcon size={18} />
          <span>{standbyLabel}</span>
        </button>
      </div>
    </div>
  );
}
