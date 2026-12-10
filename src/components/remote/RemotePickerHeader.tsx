import { createElement } from "react";
import { CloseIcon, RefreshIcon, ShuffleIcon } from "../icons/index.tsx";
import {
  PICKER_HEADER_ICONS,
  usePresenter,
  type RemotePickerHeaderProps,
} from "./RemotePickerHeader.presenter.ts";

export function RemotePickerHeader(props: RemotePickerHeaderProps) {
  const {
    kind,
    title,
    randomLabel,
    randomTitle,
    resetLabel,
    resetTitle,
    closeLabel,
    onRandom,
    onReset,
    onClose,
  } = usePresenter(props);

  return (
    <header className="picker-modal-header">
      <h2 className="with-icon">
        {createElement(PICKER_HEADER_ICONS[kind], { size: 20 })}
        <span>{title}</span>
      </h2>
      <div className="picker-modal-actions">
        <button
          type="button"
          className="btn-hud"
          title={randomTitle}
          onClick={onRandom}
        >
          <ShuffleIcon size={16} />
          <span>{randomLabel}</span>
        </button>
        <button
          type="button"
          className="btn-hud"
          title={resetTitle}
          onClick={onReset}
        >
          <RefreshIcon size={16} />
          <span>{resetLabel}</span>
        </button>
      </div>
      <button
        type="button"
        className="btn-hud btn-icon picker-modal-close"
        title={closeLabel}
        aria-label={closeLabel}
        onClick={onClose}
      >
        <CloseIcon size={20} />
      </button>
    </header>
  );
}
