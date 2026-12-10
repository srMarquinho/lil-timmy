import { CloseIcon } from "../icons/index.tsx";
import { usePresenter, type RemoteTopBarProps } from "./RemoteTopBar.presenter.ts";

export function RemoteTopBar(props: RemoteTopBarProps) {
  const { closeLabel, onClose } = usePresenter(props);

  return (
    <header className="remote-top-bar">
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
