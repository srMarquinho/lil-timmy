import { LaughIcon, MusicIcon, ShuffleIcon, SmileIcon, VolumeIcon } from "./icons/index.tsx";
import { usePresenter } from "./ChatBar.presenter.ts";

export function ChatBar() {
  const {
    draft,
    setDraft,
    openTray,
    voiceStatus,
    voiceStatusKind,
    speechText,
    placeholder,
    sendLabel,
    facesAriaLabel,
    voicesAriaLabel,
    facesTitle,
    voicesTitle,
    randomTitle,
    randomLabel,
    expressionItems,
    voiceItems,
    handleSubmit,
    handleRandomExpression,
    handleRandomVoice,
    toggleFacesTray,
    toggleVoicesTray,
    onSelectExpression,
    onSelectVoice,
    onQuickChip,
  } = usePresenter();

  return (
    <footer className="hud-bottom">
      {openTray === "faces" && (
        <div className="mood-tray" role="toolbar" aria-label={facesAriaLabel}>
          <button
            type="button"
            className="mood-btn"
            title={randomTitle}
            aria-label={randomTitle}
            onClick={handleRandomExpression}
          >
            <ShuffleIcon size={14} />
            <span className="mood-label">{randomLabel}</span>
          </button>
          {expressionItems.map((item) => (
            <button
              key={item.key}
              type="button"
              className={`mood-btn ${item.active ? "active" : ""}`}
              title={item.label}
              aria-label={item.label}
              onClick={() => onSelectExpression(item.key)}
            >
              <span className="mood-emoji">{item.emoji}</span>
              <span className="mood-label">{item.label}</span>
            </button>
          ))}
        </div>
      )}
      {openTray === "voices" && (
        <>
          {voiceStatus && (
            <div className={`voice-status-bar voice-status-${voiceStatusKind}`}>
              {voiceStatus}
            </div>
          )}
          <div className="mood-tray" role="toolbar" aria-label={voicesAriaLabel}>
            <button
              type="button"
              className="mood-btn"
              title={randomTitle}
              aria-label={randomTitle}
              onClick={handleRandomVoice}
            >
              <span className="mood-emoji">🎲</span>
              <span className="mood-label">{randomLabel}</span>
            </button>
            {voiceItems.map((item) => (
              <button
                key={item.key}
                type="button"
                className={`mood-btn ${item.active ? "active" : ""}`}
                title={item.label}
                aria-label={item.label}
                onClick={() => onSelectVoice(item.key)}
              >
                <span className="mood-emoji">{item.emoji}</span>
                <span className="mood-label">{item.label}</span>
              </button>
            ))}
          </div>
        </>
      )}
      <div className="speech-bubble">{speechText}</div>
      <form className="chat-bar" onSubmit={handleSubmit}>
        <input
          type="text"
          autoComplete="off"
          value={draft}
          onChange={(ev) => setDraft(ev.target.value)}
          placeholder={placeholder}
        />
        <button className="btn-primary" type="submit">
          {sendLabel}
        </button>
        <div className="quick-chips">
          <button className="chip" type="button" title="Dance" aria-label="Dance" onClick={() => onQuickChip("dance")}>
            <MusicIcon size={16} />
          </button>
          <button className="chip" type="button" title="Joke" aria-label="Joke" onClick={() => onQuickChip("joke")}>
            <LaughIcon size={16} />
          </button>
          <button
            className={`chip ${openTray === "faces" ? "chip-active" : ""}`}
            type="button"
            title={facesTitle}
            aria-label={facesTitle}
            aria-expanded={openTray === "faces"}
            onClick={toggleFacesTray}
          >
            <SmileIcon size={16} />
          </button>
          <button
            className={`chip ${openTray === "voices" ? "chip-active" : ""}`}
            type="button"
            title={voicesTitle}
            aria-label={voicesTitle}
            aria-expanded={openTray === "voices"}
            onClick={toggleVoicesTray}
          >
            <VolumeIcon size={16} />
          </button>
        </div>
      </form>
    </footer>
  );
}
