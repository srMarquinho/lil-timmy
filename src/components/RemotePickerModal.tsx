import { FaceStylePreview } from "./FaceStylePreview.tsx";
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
    bgColor,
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

        <div className="picker-modal-body">
          {isFaces && (
            <section className="picker-section" aria-label={labels.faceStyleLabel}>
              <div className="picker-section-header">
                <h3 className="picker-section-title">{labels.faceStyleLabel}</h3>
                <label className="picker-colour-field">
                  <span>{labels.eyeColourLabel}</span>
                  <input
                    type="color"
                    value={eyeColor}
                    onChange={(ev) => onUpdateEyeColor(ev.target.value)}
                  />
                </label>
              </div>
              <div className="picker-grid" role="group" aria-label={labels.faceStyleLabel}>
                {faceStyleItems.map((item) => (
                  <button
                    key={item.value}
                    type="button"
                    className={`picker-tile picker-style-tile ${item.active ? "active" : ""}`}
                    aria-pressed={item.active}
                    title={item.label}
                    onClick={() => onSelectFaceStyle(item.value)}
                  >
                    <FaceStylePreview
                      style={item.value}
                      eyeColor={eyeColor}
                      bgColor={bgColor}
                    />
                    <span className="picker-tile-label">{item.label}</span>
                  </button>
                ))}
              </div>
            </section>
          )}

          <section className="picker-section" aria-label={ariaLabel}>
            {isFaces && (
              <div className="picker-section-header">
                <h3 className="picker-section-title">{labels.expressionsLabel}</h3>
              </div>
            )}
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
          </section>
        </div>
      </div>
    </div>
  );
}
