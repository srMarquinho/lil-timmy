import { FaceStylePreview } from "../FaceStylePreview.tsx";
import { usePresenter } from "./FaceStylePickerSection.presenter.ts";

export function FaceStylePickerSection() {
  const {
    sectionLabel,
    eyeColourLabel,
    eyeColor,
    bgColor,
    faceStyleItems,
    onSelectFaceStyle,
    onUpdateEyeColor,
  } = usePresenter();

  return (
    <section className="picker-section" aria-label={sectionLabel}>
      <div className="picker-section-header">
        <h3 className="picker-section-title">{sectionLabel}</h3>
        <label className="picker-colour-field">
          <span>{eyeColourLabel}</span>
          <input
            type="color"
            value={eyeColor}
            onChange={(ev) => onUpdateEyeColor(ev.target.value)}
          />
        </label>
      </div>
      <div className="picker-grid" role="group" aria-label={sectionLabel}>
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
  );
}
