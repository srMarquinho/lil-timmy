import { createElement, type ComponentType } from "react";
import type { VoiceStatusKind } from "../../utils/voiceDisplay.ts";
import {
  DatabaseIcon,
  DonutIcon,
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
  type IconProps,
} from "../icons/index.tsx";
import { usePresenter } from "./QuickControlsCard.presenter.ts";

const VOICE_BADGE_ICONS: Record<VoiceStatusKind, ComponentType<IconProps>> = {
  ai: SparklesIcon,
  cache: DatabaseIcon,
  fallback: ShieldAlertIcon,
  browser: VolumeIcon,
};

export function QuickControlsCard() {
  const {
    openTray,
    voiceBadge,
    isListening,
    mic,
    expressionItems,
    voiceItems,
    labels,
    onToggleMic,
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
        <SlidersIcon size={16} />
        {labels.title}
      </h3>

      <div className="play-controls">
        <span
          className={`status-badge status-badge-${voiceBadge.kind}`}
          title={voiceBadge.title}
        >
          {createElement(VOICE_BADGE_ICONS[voiceBadge.kind], { size: 14 })}
          {voiceBadge.label}
        </span>
        <button
          className={`btn-hud ${isListening ? "active" : ""}`}
          type="button"
          title={mic.title}
          aria-pressed={isListening}
          onClick={onToggleMic}
        >
          {isListening ? <MicIcon /> : <MicOffIcon />}
          {mic.label}
        </button>
        <button
          className="btn-hud"
          type="button"
          title={labels.standbyButtonTitle}
          onClick={onEnterStandby}
        >
          <DonutIcon />
          {labels.standbyButtonLabel}
        </button>
      </div>

      <div className="play-tiles">
        <button
          className="tile-btn"
          type="button"
          onClick={() => onQuickChip("dance")}
        >
          <MusicIcon size={18} />
          <span>{labels.dance}</span>
        </button>
        <button
          className="tile-btn"
          type="button"
          onClick={() => onQuickChip("joke")}
        >
          <LaughIcon size={18} />
          <span>{labels.joke}</span>
        </button>
        <button
          className={`tile-btn ${openTray === "faces" ? "chip-active" : ""}`}
          type="button"
          aria-expanded={openTray === "faces"}
          onClick={toggleFacesTray}
        >
          <SmileIcon size={18} />
          <span>{labels.faces}</span>
        </button>
        <button
          className={`tile-btn ${openTray === "voices" ? "chip-active" : ""}`}
          type="button"
          aria-expanded={openTray === "voices"}
          onClick={toggleVoicesTray}
        >
          <VolumeIcon size={18} />
          <span>{labels.voices}</span>
        </button>
      </div>

      {openTray === "faces" && (
        <div className="mood-tray play-tray" role="toolbar" aria-label={labels.facesAria}>
          <button
            type="button"
            className="mood-btn"
            title={labels.randomTitle}
            aria-label={labels.randomTitle}
            onClick={handleRandomExpression}
          >
            <ShuffleIcon size={14} />
            <span className="mood-label">{labels.random}</span>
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
        <div className="mood-tray play-tray" role="toolbar" aria-label={labels.voicesAria}>
          <button
            type="button"
            className="mood-btn"
            title={labels.randomTitle}
            aria-label={labels.randomTitle}
            onClick={handleRandomVoice}
          >
            <ShuffleIcon size={14} />
            <span className="mood-label">{labels.random}</span>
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
