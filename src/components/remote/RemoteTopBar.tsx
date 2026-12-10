import { CloseIcon, DonutIcon } from "../icons/index.tsx";
import { usePresenter, type RemoteTopBarProps } from "./RemoteTopBar.presenter.ts";

export function RemoteTopBar(props: RemoteTopBarProps) {
  const {
    standbyLabel,
    standbyTitle,
    closeLabel,
    onEnterStandby,
    onClose,
  } = usePresenter(props);

  return (
    <header className="remote-top-bar">
      <button
        className="btn-hud"
        type="button"
        title={standbyTitle}
        onClick={onEnterStandby}
      >
        <DonutIcon size={16} />
        <span>{standbyLabel}</span>
      </button>

      <button
        className="btn-hud btn-icon"
        type="button"
        title={closeLabel}
        aria-label={closeLabel}
        onClick={onClose}
      >
        <CloseIcon size={20} />
      </button>
    </header>
  );
}
