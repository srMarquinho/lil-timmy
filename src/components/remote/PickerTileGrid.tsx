import { usePresenter, type PickerTileGridProps } from "./PickerTileGrid.presenter.ts";

export function PickerTileGrid(props: PickerTileGridProps) {
  const { ariaLabel, sectionTitle, items, onSelectItem } = usePresenter(props);

  return (
    <section className="picker-section" aria-label={ariaLabel}>
      {sectionTitle && (
        <div className="picker-section-header">
          <h3 className="picker-section-title">{sectionTitle}</h3>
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
  );
}
