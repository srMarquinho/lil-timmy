import type { FaceStyle, Language } from "../types.ts";
import {
  ArrowDownIcon,
  ArrowLeftIcon,
  ArrowRightIcon,
  ArrowUpIcon,
  BluetoothIcon,
  BrainIcon,
  CloseIcon,
  DatabaseIcon,
  DonutIcon,
  EyeIcon,
  GamepadIcon,
  GlobeIcon,
  LaughIcon,
  MicIcon,
  MicOffIcon,
  MusicIcon,
  RefreshIcon,
  RobotIcon,
  SettingsIcon,
  ShieldAlertIcon,
  ShuffleIcon,
  SlidersIcon,
  SmileIcon,
  SparklesIcon,
  StopIcon,
  TrashIcon,
  VolumeIcon,
} from "./icons/index.tsx";
import { usePresenter } from "./SettingsDrawer.presenter.ts";

export function SettingsDrawer() {
  const {
    open,
    settings,
    openTray,
    robotNameValue,
    ownerNameValue,
    enrollName,
    setEnrollName,
    aiVoiceActive,
    availableSystemVoices,
    voiceStatus,
    voiceStatusKind,
    voiceBadge,
    languageLabel,
    isListening,
    micLabel,
    micTitle,
    bleConnected,
    bleLabel,
    cameraActive,
    videoRef,
    faceProfiles,
    faceStyleOptions,
    voicePresetOptions,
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
    faceStyleLabel,
    aiSectionTitle,
    browserSectionTitle,
    voicePresetLabel,
    aiPitchLabel,
    browserPitchLabel,
    systemVoiceLabel,
    autoVoiceLabel,
    fallbackHint,
    testBrowserVoiceLabel,
    singleSystemVoiceHint,
    aiVoiceCheckboxLabel,
    aiVoiceHint,
    activeEnginePrefix,
    showRetryAiVoice,
    retryAiVoiceLabel,
    showCacheSection,
    cacheSummaryText,
    showClearCache,
    clearCacheLabel,
    noFacesLabel,
    enrollNamePlaceholder,
    onClose,
    onToggleLanguage,
    onToggleMic,
    onQuickChip,
    onSelectExpression,
    handleRandomExpression,
    handleRandomVoice,
    toggleFacesTray,
    toggleVoicesTray,
    onUpdateName,
    onCommitName,
    onUpdateOwnerName,
    onCommitOwnerName,
    onUpdateEyeColor,
    onChangeFaceStyle,
    onChangeLanguage,
    onChangeVoice,
    onChangeSystemVoice,
    onChangePitchBoost,
    onChangeBrowserPitchBoost,
    onTestBrowserFallbackVoice,
    onToggleAiVoice,
    onRetryAiVoice,
    onClearVoiceCache,
    onUpdateApiKey,
    onToggleCamera,
    onEnrollFace,
    onDeleteFace,
    onToggleBle,
    onSimEdge,
    onManualMove,
    onEnterStandby,
  } = usePresenter();

  return (
    <aside className={`drawer ${open ? "" : "hidden"}`} aria-hidden={!open}>
      <div className="drawer-header">
        <h2 className="with-icon">
          <SettingsIcon size={18} />
          Robot Settings
        </h2>
        <button className="btn-hud" type="button" aria-label="Close Settings" onClick={onClose}>
          <CloseIcon />
        </button>
      </div>

      <div className="drawer-body">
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

        <section className="card">
          <h3 className="with-icon">
            <RobotIcon size={15} />
            Personality &amp; Look
          </h3>
          <div className="field-row">
            <label className="field">
              <span>Robot Name</span>
              <input
                type="text"
                maxLength={24}
                value={robotNameValue}
                onChange={(ev) => onUpdateName(ev.target.value)}
                onBlur={onCommitName}
              />
            </label>
            <label className="field">
              <span>Owner Name</span>
              <input
                type="text"
                maxLength={24}
                value={ownerNameValue}
                onChange={(ev) => onUpdateOwnerName(ev.target.value)}
                onBlur={onCommitOwnerName}
              />
            </label>
          </div>
          <div className="field-row">
            <label className="field">
              <span>Eye Colour</span>
              <input
                type="color"
                value={settings.eyeColor}
                onChange={(ev) => onUpdateEyeColor(ev.target.value)}
              />
            </label>
            <label className="field">
              <span>Language</span>
              <select
                value={settings.language}
                onChange={(ev) => onChangeLanguage(ev.target.value as Language)}
              >
                <option value="en">English</option>
                <option value="pt">Português (BR)</option>
              </select>
            </label>
          </div>
          <div className="field-row">
            <label className="field">
              <span>{faceStyleLabel}</span>
              <select
                value={settings.faceStyle}
                onChange={(ev) => onChangeFaceStyle(ev.target.value as FaceStyle)}
              >
                {faceStyleOptions.map((opt) => (
                  <option key={opt.value} value={opt.value}>
                    {opt.label}
                  </option>
                ))}
              </select>
            </label>
            <label className="field">
              <span>{voicePresetLabel}</span>
              <select
                value={settings.voicePreset}
                onChange={(ev) => onChangeVoice(ev.target.value)}
              >
                {voicePresetOptions.map((opt) => (
                  <option key={opt.value} value={opt.value}>
                    {opt.label}
                  </option>
                ))}
              </select>
            </label>
          </div>
        </section>

        <section className="card">
          <h3 className="with-icon">
            <SparklesIcon size={15} />
            {aiSectionTitle}
          </h3>
          <label className="checkbox-field">
            <input
              type="checkbox"
              checked={settings.aiVoiceEnabled}
              onChange={(ev) => onToggleAiVoice(ev.target.checked)}
            />
            <span>{aiVoiceCheckboxLabel}</span>
          </label>
          <p className="hint">{aiVoiceHint}</p>
          {aiVoiceActive && (
            <label className="field">
              <span className="with-icon">
                <SlidersIcon size={13} />
                {aiPitchLabel}
              </span>
              <input
                type="range"
                min="0.75"
                max="1.35"
                step="0.05"
                value={settings.voicePitchBoost}
                onChange={(ev) => onChangePitchBoost(Number(ev.target.value))}
              />
            </label>
          )}
          {voiceStatus && (
            <p className={`hint voice-status-inline voice-status-${voiceStatusKind}`}>
              {activeEnginePrefix}
              <code>{voiceStatus}</code>
            </p>
          )}
          {showRetryAiVoice && (
            <div className="btn-row">
              <button className="btn-secondary" type="button" onClick={onRetryAiVoice}>
                <RefreshIcon size={14} />
                {retryAiVoiceLabel}
              </button>
            </div>
          )}
          {showCacheSection && (
            <>
              <p className="hint with-icon">
                <DatabaseIcon size={13} />
                {cacheSummaryText}
              </p>
              {showClearCache && (
                <div className="btn-row">
                  <button className="btn-secondary" type="button" onClick={onClearVoiceCache}>
                    <TrashIcon size={14} />
                    {clearCacheLabel}
                  </button>
                </div>
              )}
            </>
          )}
        </section>

        <section className="card">
          <h3 className="with-icon">
            <VolumeIcon size={15} />
            {browserSectionTitle}
          </h3>
          <p className="hint">{fallbackHint}</p>
          <label className="field">
            <span>{systemVoiceLabel}</span>
            <select
              value={settings.systemVoice[settings.language] ?? ""}
              onChange={(ev) => onChangeSystemVoice(ev.target.value)}
            >
              <option value="">{autoVoiceLabel}</option>
              {availableSystemVoices.map((v) => (
                <option key={v.voiceURI} value={v.voiceURI}>
                  {v.name} ({v.lang})
                </option>
              ))}
            </select>
          </label>
          <label className="field">
            <span className="with-icon">
              <SlidersIcon size={13} />
              {browserPitchLabel}
            </span>
            <input
              type="range"
              min="0.75"
              max="1.35"
              step="0.05"
              value={settings.browserPitchBoost}
              onChange={(ev) => onChangeBrowserPitchBoost(Number(ev.target.value))}
            />
          </label>
          <div className="btn-row">
            <button className="btn-secondary" type="button" onClick={onTestBrowserFallbackVoice}>
              <VolumeIcon size={14} />
              {testBrowserVoiceLabel}
            </button>
          </div>
          {availableSystemVoices.length <= 1 && <p className="hint">{singleSystemVoiceHint}</p>}
        </section>

        <section className="card">
          <h3 className="with-icon">
            <BrainIcon size={15} />
            AI Brain (Private on This Device)
          </h3>
          <p className="hint">
            Stored only in this browser&apos;s <code>localStorage</code> — never uploaded to GitHub!
            Leave blank for the built-in offline buddy.
          </p>
          <label className="field">
            <span>Gemini API Key</span>
            <input
              type="password"
              placeholder="AIza..."
              value={settings.geminiApiKey}
              onChange={(ev) => onUpdateApiKey(ev.target.value.trim())}
            />
          </label>
          <div className="btn-row">
            <button className="btn-secondary" type="button" onClick={() => onUpdateApiKey("")}>
              Clear Key
            </button>
          </div>
        </section>

        <section className="card">
          <h3 className="with-icon">
            <EyeIcon size={15} />
            Family Faces (Private on This Device)
          </h3>
          <p className="hint">
            Uses the robot&apos;s front camera. Photos stay privately inside this robot only!
          </p>
          <video
            ref={videoRef}
            className={`cam-preview ${cameraActive ? "" : "hidden"}`}
            autoPlay
            playsInline
            muted
          />
          <div className="btn-row">
            <button className="btn-secondary" type="button" onClick={onToggleCamera}>
              {cameraActive ? "Stop Camera" : "Start Camera"}
            </button>
          </div>
          <div className="field-row">
            <input
              type="text"
              placeholder={enrollNamePlaceholder}
              maxLength={24}
              value={enrollName}
              onChange={(ev) => setEnrollName(ev.target.value)}
            />
            <button
              className="btn-primary"
              type="button"
              onClick={() => onEnrollFace(enrollName)}
            >
              Save Face
            </button>
          </div>
          <ul className="face-list">
            {faceProfiles.length === 0 ? (
              <li>{noFacesLabel}</li>
            ) : (
              faceProfiles.map((p) => (
                <li key={p.name}>
                  <span>
                    {p.name} ({p.count})
                  </span>
                  <button
                    className="btn-secondary"
                    type="button"
                    aria-label={`Delete ${p.name}`}
                    onClick={() => onDeleteFace(p.name)}
                  >
                    <CloseIcon size={13} />
                  </button>
                </li>
              ))
            )}
          </ul>
        </section>

        <section className="card">
          <h3 className="with-icon">
            <GamepadIcon size={15} />
            Tank Body &amp; Table-Edge Safety
          </h3>
          <div className="btn-row">
            <button className="btn-primary" type="button" onClick={onToggleBle}>
              <BluetoothIcon size={14} />
              {bleConnected ? "Disconnect ESP32" : "Connect ESP32"}
            </button>
            <button className="btn-secondary" type="button" onClick={onSimEdge}>
              <ShieldAlertIcon size={14} />
              Test Table Edge
            </button>
          </div>
          <div className="dpad">
            <button className="dpad-btn" type="button" title="Forward" aria-label="Forward" onClick={() => onManualMove("FWD")}>
              <ArrowUpIcon size={18} />
            </button>
            <div className="dpad-mid">
              <button className="dpad-btn" type="button" title="Left" aria-label="Left" onClick={() => onManualMove("LEFT")}>
                <ArrowLeftIcon size={18} />
              </button>
              <button className="dpad-btn" type="button" title="Stop" aria-label="Stop" onClick={() => onManualMove("STOP")}>
                <StopIcon size={16} />
              </button>
              <button className="dpad-btn" type="button" title="Right" aria-label="Right" onClick={() => onManualMove("RIGHT")}>
                <ArrowRightIcon size={18} />
              </button>
            </div>
            <div className="dpad-mid">
              <button className="dpad-btn" type="button" title="Backward" aria-label="Backward" onClick={() => onManualMove("BACK")}>
                <ArrowDownIcon size={18} />
              </button>
              <button className="dpad-btn" type="button" title="Dance" aria-label="Dance" onClick={() => onManualMove("DANCE")}>
                <MusicIcon size={18} />
              </button>
            </div>
          </div>
        </section>
      </div>
    </aside>
  );
}
