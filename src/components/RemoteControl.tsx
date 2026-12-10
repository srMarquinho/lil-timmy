import { createElement, type ComponentType } from "react";
import type { VoiceStatusKind } from "../utils/voiceDisplay.ts";
import {
  ArrowDownIcon,
  ArrowLeftIcon,
  ArrowRightIcon,
  ArrowUpIcon,
  BluetoothIcon,
  CloseIcon,
  DatabaseIcon,
  DonutIcon,
  LaughIcon,
  MicIcon,
  MicOffIcon,
  MusicIcon,
  ShieldAlertIcon,
  ShuffleIcon,
  SmileIcon,
  SparklesIcon,
  VolumeIcon,
  type IconProps,
} from "./icons/index.tsx";
import { usePresenter } from "./RemoteControl.presenter.ts";

const VOICE_BADGE_ICONS: Record<VoiceStatusKind, ComponentType<IconProps>> = {
  ai: SparklesIcon,
  cache: DatabaseIcon,
  fallback: ShieldAlertIcon,
  browser: VolumeIcon,
};

export function RemoteControl() {
  const {
    open,
    openTray,
    labels,
    voiceBadge,
    isListening,
    mic,
    bleConnected,
    bleButtonLabel,
    activeDirection,
    activeDirectionLabel,
    knobOffset,
    isDraggingStick,
    expressionItems,
    voiceItems,
    onClose,
    onToggleBle,
    onToggleMic,
    onEnterStandby,
    onSimEdge,
    onQuickChip,
    onSelectExpression,
    onChangeVoice,
    handleRandomExpression,
    handleRandomVoice,
    toggleFacesTray,
    toggleVoicesTray,
    onStickPointerDown,
    onStickPointerMove,
    onStickPointerUp,
  } = usePresenter();

  return (
    <section
      className={`remote-overlay ${open ? "is-open" : ""}`}
      aria-hidden={!open}
      inert={!open}
      role="dialog"
      aria-label={labels.title}
    >
      <header className="remote-top-bar">
        <div className="remote-bar-group">
          <span
            className={`status-badge status-badge-${voiceBadge.kind}`}
            title={voiceBadge.title}
          >
            {createElement(VOICE_BADGE_ICONS[voiceBadge.kind], { size: 14 })}
            {voiceBadge.label}
          </span>
          <button
            className={`btn-hud ${bleConnected ? "connected" : ""}`}
            type="button"
            onClick={onToggleBle}
          >
            <BluetoothIcon size={16} />
            <span>{bleButtonLabel}</span>
          </button>
          <button
            className={`btn-hud ${isListening ? "active" : ""}`}
            type="button"
            title={mic.title}
            aria-pressed={isListening}
            onClick={onToggleMic}
          >
            {isListening ? <MicIcon size={16} /> : <MicOffIcon size={16} />}
            <span>{mic.label}</span>
          </button>
          <button
            className="btn-hud"
            type="button"
            title={labels.standbyButtonTitle}
            onClick={onEnterStandby}
          >
            <DonutIcon size={16} />
            <span>{labels.standbyButtonLabel}</span>
          </button>
          <button className="btn-hud" type="button" onClick={onSimEdge}>
            <ShieldAlertIcon size={16} />
            <span>{labels.testEdge}</span>
          </button>
        </div>

        <button
          className="btn-hud btn-icon"
          type="button"
          title={labels.close}
          aria-label={labels.close}
          onClick={onClose}
        >
          <CloseIcon size={20} />
        </button>
      </header>

      <div className="remote-stage">
        <div className="remote-left-pod">
          <div
            className={`joystick-pad ${activeDirection ? "is-active" : ""}`}
            role="application"
            aria-label={labels.joystickAria}
            onPointerDown={onStickPointerDown}
            onPointerMove={onStickPointerMove}
            onPointerUp={onStickPointerUp}
            onPointerCancel={onStickPointerUp}
            onLostPointerCapture={onStickPointerUp}
          >
            <span className={`joystick-arrow joystick-up ${activeDirection === "FWD" ? "active" : ""}`}>
              <ArrowUpIcon size={14} />
            </span>
            <span className={`joystick-arrow joystick-down ${activeDirection === "BACK" ? "active" : ""}`}>
              <ArrowDownIcon size={14} />
            </span>
            <span className={`joystick-arrow joystick-left ${activeDirection === "LEFT" ? "active" : ""}`}>
              <ArrowLeftIcon size={14} />
            </span>
            <span className={`joystick-arrow joystick-right ${activeDirection === "RIGHT" ? "active" : ""}`}>
              <ArrowRightIcon size={14} />
            </span>

            <div
              className={`joystick-knob ${isDraggingStick ? "is-dragging" : ""}`}
              style={{ transform: `translate(${knobOffset.x}px, ${knobOffset.y}px)` }}
            />
          </div>

          <span className={`remote-dir-pill ${activeDirectionLabel ? "is-visible" : ""}`}>
            {activeDirectionLabel ?? "\u00A0"}
          </span>
        </div>

        <div className="remote-centre-slot">
          {openTray === "faces" && (
            <div className="mood-tray remote-tray" role="toolbar" aria-label={labels.facesAria}>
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
            <div className="mood-tray remote-tray" role="toolbar" aria-label={labels.voicesAria}>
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
        </div>

        <div className="remote-right-pod">
          <div className="remote-actions">
            <button
              className="remote-action-btn"
              type="button"
              onClick={() => onQuickChip("dance")}
            >
              <MusicIcon size={20} />
              <span>{labels.dance}</span>
            </button>
            <button
              className="remote-action-btn"
              type="button"
              onClick={() => onQuickChip("joke")}
            >
              <LaughIcon size={20} />
              <span>{labels.joke}</span>
            </button>
            <button
              className={`remote-action-btn ${openTray === "faces" ? "chip-active" : ""}`}
              type="button"
              aria-expanded={openTray === "faces"}
              onClick={toggleFacesTray}
            >
              <SmileIcon size={20} />
              <span>{labels.faces}</span>
            </button>
            <button
              className={`remote-action-btn ${openTray === "voices" ? "chip-active" : ""}`}
              type="button"
              aria-expanded={openTray === "voices"}
              onClick={toggleVoicesTray}
            >
              <VolumeIcon size={20} />
              <span>{labels.voices}</span>
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
