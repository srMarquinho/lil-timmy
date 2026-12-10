import { CloseIcon } from "./icons/index.tsx";
import { usePresenter } from "./SettingsSheet.presenter.ts";

export function SettingsSheet() {
  const {
    open,
    tabs,
    sheetTitle,
    title,
    closeLabel,
    onSelectTab,
    onClose,
    onBodyFocus,
  } = usePresenter();

  return (
    <aside
      className={`settings-sheet ${open ? "is-open" : ""}`}
      aria-hidden={!open}
      inert={!open}
      role="dialog"
      aria-label={sheetTitle}
    >
      <nav className="settings-rail" role="tablist" aria-label={sheetTitle}>
        {tabs.map(({ id, label, Icon, active }) => (
          <button
            key={id}
            type="button"
            role="tab"
            aria-selected={active}
            className={`rail-btn ${active ? "active" : ""}`}
            onClick={() => onSelectTab(id)}
          >
            <Icon size={20} />
            <span>{label}</span>
          </button>
        ))}
      </nav>

      <section className="settings-pane">
        <header className="settings-pane-header">
          <h2>{title}</h2>
          <button
            className="btn-hud btn-icon"
            type="button"
            aria-label={closeLabel}
            onClick={onClose}
          >
            <CloseIcon size={20} />
          </button>
        </header>

        <div className="settings-pane-body" onFocus={onBodyFocus}>
          {tabs.map(({ id, active, panels }) => (
            <div
              key={id}
              role="tabpanel"
              className={`tab-grid ${active ? "" : "hidden"}`}
            >
              {panels.map((Card) => (
                <Card key={Card.name} />
              ))}
            </div>
          ))}
        </div>
      </section>
    </aside>
  );
}
