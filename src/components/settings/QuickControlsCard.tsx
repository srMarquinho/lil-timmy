import {
  BluetoothIcon,
  DatabaseIcon,
  DonutIcon,
  GlobeIcon,
  LaughIcon,
  MicIcon,
  MicOffIcon,
  MusicIcon,
  ShieldAlertIcon,
  ShuffleIcon,
  SlidersIcon,
  SmileIcon,
  SparklesIcon,
  VolumeIcon,
} from "../icons/index.tsx";
import { usePresenter } from "./QuickControlsCard.presenter.ts";

export function QuickControlsCard() {
  const {
    openTray,
    voiceBadge,
    languageLabel,
    isListening,
    micLabel,
    micTitle,
    bleConnected,
    bleLabel,
    expressionItems,
    voiceItems,
    quickControlsTitle,
    standbyButtonLabel,
    standbyButtonTitle,
    danceTitle,
    jokeTitle,
    facesAriaLabel,
    voicesAriaLabel,
    facesTitle,
    voicesTitle,
    randomTitle,
    randomLabel,
    onToggleLanguage,
    onToggleMic,
    onToggleBle,
    onEnterStandby,
    onQuickChip,
    onSelectExpression,
    onChangeVoice,
    handleRandomExpression,
    handleRandomVoice,
    toggleFacesTray,
    toggleVoicesTray,
  } = usePresenter();

  return (
    <section className="card">
      <h3 className="with-icon">
        <SlidersIcon size={15} />
        {quickControlsTitle}
      </h3>
      <div className="drawer-quick-controls">
        <span
          className={`pill voice-pill voice-pill-${voiceBadge.kind}`}
          title={voiceBadge.title}
        >
          {voiceBadge.kind === "ai" && <SparklesIcon size={13} />}
          {voiceBadge.kind === "cache" && <DatabaseIcon size={13} />}
          {voiceBadge.kind === "fallback" && <ShieldAlertIcon size={13} />}
          {voiceBadge.kind === "browser" && <VolumeIcon size={13} />}
          {voiceBadge.label}
        </span>
        <button
          className="btn-hud"
          type="button"
          title="Switch EN / PT-BR"
          onClick={onToggleLanguage}
        >
          <GlobeIcon />
          {languageLabel}
        </button>
        <button
          className={`btn-hud ${isListening ? "active" : ""}`}
          type="button"
          title={micTitle}
          aria-pressed={isListening}
          onClick={onToggleMic}
        >
          {isListening ? <MicIcon /> : <MicOffIcon />}
          {micLabel}
        </button>
        <button
          className={`btn-hud ${bleConnected ? "connected" : ""}`}
          type="button"
          title="Connect ESP32 Body"
          onClick={onToggleBle}
        >
          <BluetoothIcon />
          {bleLabel}
        </button>
        <button
          className="btn-hud"
          type="button"
          title={standbyButtonTitle}
          onClick={onEnterStandby}
        >
          <DonutIcon />
          {standbyButtonLabel}
        </button>
      </div>
      <div className="drawer-quick-controls">
        <button
          className="chip"
          type="button"
          title={danceTitle}
          aria-label={danceTitle}
          onClick={() => onQuickChip("dance")}
        >
          <MusicIcon size={16} />
        </button>
        <button
          className="chip"
          type="button"
          title={jokeTitle}
          aria-label={jokeTitle}
          onClick={() => onQuickChip("joke")}
        >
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
      {openTray === "faces" && (
        <div className="mood-tray drawer-mood-tray" role="toolbar" aria-label={facesAriaLabel}>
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
        <div className="mood-tray drawer-mood-tray" role="toolbar" aria-label={voicesAriaLabel}>
          <button
            type="button"
            className="mood-btn"
            title={randomTitle}
            aria-label={randomTitle}
            onClick={handleRandomVoice}
          >
            <ShuffleIcon size={14} />
            <span className="mood-label">{randomLabel}</span>
          </button>
          {voiceItems.map((item) => (
            <button
              key={item.key}
              type="button"
              className={`mood-btn ${item.active ? "active" : ""}`}
              title={item.label}
              aria-label={item.label}
              onClick={() => onChangeVoice(item.key)}
            >
              <span className="mood-emoji">{item.emoji}</span>
              <span className="mood-label">{item.label}</span>
            </button>
          ))}
        </div>
      )}
    </section>
  );
}
