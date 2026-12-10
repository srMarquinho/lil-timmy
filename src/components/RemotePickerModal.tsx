import { CloseIcon, ShuffleIcon, SmileIcon, VolumeIcon } from "./icons/index.tsx";
import { usePresenter, type RemotePickerModalProps } from "./RemotePickerModal.presenter.ts";

export function RemotePickerModal(props: RemotePickerModalProps) {
  const {
    open,
    isFaces,
    title,
    ariaLabel,
    labels,
    eyeColor,
    faceStyleItems,
    items,
    onClose,
    onRandom,
    onSelectItem,
    onSelectFaceStyle,
    onUpdateEyeColor,
  } = usePresenter(props);

  if (!open) return null;

  return (
    <div
      className="picker-modal-backdrop"
      role="presentation"
      onClick={(ev) => {
        if (ev.target === ev.currentTarget) onClose();
      }}
    >
      <div
        className="picker-modal"
        role="dialog"
        aria-modal="true"
        aria-label={ariaLabel}
      >
        <header className="picker-modal-header">
          <h2 className="with-icon">
            {isFaces ? <SmileIcon size={20} /> : <VolumeIcon size={20} />}
            <span>{title}</span>
          </h2>
          <div className="picker-modal-actions">
            <button
              type="button"
              className="btn-hud"
              title={labels.randomTitle}
              onClick={onRandom}
            >
              <ShuffleIcon size={16} />
              <span>{labels.random}</span>
            </button>
            <button
              type="button"
              className="btn-hud btn-icon"
              title={labels.closePicker}
              aria-label={labels.closePicker}
              onClick={onClose}
            >
              <CloseIcon size={20} />
            </button>
          </div>
        </header>

        {isFaces && (
          <div className="picker-style-bar">
            <div className="picker-style-chips" role="group" aria-label={labels.faceStyleLabel}>
              <span className="picker-style-caption">{labels.faceStyleLabel}</span>
              {faceStyleItems.map((item) => (
                <button
                  key={item.value}
                  type="button"
                  className={`picker-style-chip ${item.active ? "active" : ""}`}
                  aria-pressed={item.active}
                  onClick={() => onSelectFaceStyle(item.value)}
                >
                  {item.label}
                </button>
              ))}
            </div>
            <label className="picker-colour-field">
              <span>{labels.eyeColourLabel}</span>
              <input
                type="color"
                value={eyeColor}
                onChange={(ev) => onUpdateEyeColor(ev.target.value)}
              />
            </label>
          </div>
        )}

        <div className="picker-modal-body">
          <div className="picker-grid" role="grid" aria-label={ariaLabel}>
            {items.map((item) => (
              <button
                key={item.key}
                type="button"
                className={`picker-tile ${item.active ? "active" : ""}`}
                aria-pressed={item.active}
                title={item.label}
                onClick={() => onSelectItem(item.key)}
              >
                <span className="picker-tile-emoji">{item.emoji}</span>
                <span className="picker-tile-label">{item.label}</span>
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
