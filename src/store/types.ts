// Shared TypeScript types for the robot's Zustand store and its slices.
// Keeping the shapes in one small file lets every slice stay short and tidy.

import type { StoreApi } from "zustand";
import type { BLEBody } from "../robot/ble.ts";
import type { Brain } from "../robot/brain.ts";
import type { Ears } from "../robot/ears.ts";
import type { PersistedQuotaCooldowns } from "../robot/quotaStorage.ts";
import type { Vision } from "../robot/vision.ts";
import type { Voice } from "../robot/voice.ts";
import type { VoiceCacheStats } from "../robot/voiceCache.ts";
import type {
  BleMoveCommand,
  BrainState,
  BrainTestStatus,
  Expression,
  FaceProfileSummary,
  FaceStyle,
  Language,
  RobotCommand,
  RobotSettings,
  ScreenAlwaysOnOption,
  TouchSpot,
  VoiceState,
} from "../types.ts";
import type { SettingsTabId } from "../utils/settingsTabs.ts";

export type SpeechSource = "stroke" | "other" | null;

export interface RobotStoreState {
  // Reactive state read by component presenters
  settings: RobotSettings;
  expression: Expression;
  isSpeaking: boolean;
  isListening: boolean;
  isStandby: boolean;
  interactionCount: number;
  bleConnected: boolean;
  speechText: string;
  drawerOpen: boolean;
  remoteOpen: boolean;
  settingsTab: SettingsTabId;
  cameraActive: boolean;
  currentPerson: string | null;
  faceProfiles: FaceProfileSummary[];
  availableSystemVoices: SpeechSynthesisVoice[];
  voiceStatus: string;
  voiceState: VoiceState;
  brainState: BrainState;
  brainKeyTestStatus: BrainTestStatus;
  cacheStats: VoiceCacheStats | null;

  // Speech & conversation actions
  say: (text: string, mood?: Expression | null) => void;
  pet: (spot: TouchSpot) => void;
  reactToCliff: (side: string) => void;
  reactToBump: (side: string, distanceCm?: number) => void;
  warmUpAudio: () => void;
  submitText: (rawText: string) => Promise<void>;
  handleHeardSpeech: (rawText: string) => Promise<void>;
  recordInteraction: () => void;
  enterStandby: () => void;

  // Command routing actions
  runCommand: (cmd: RobotCommand) => Promise<void>;
  quickChip: (chip: "dance" | "joke") => void;
  selectExpression: (exp: Expression) => void;
  simEdge: () => void;
  simBump: () => void;

  // Hardware, mic, BLE body & camera actions
  toggleMic: () => void;
  ensureMicListening: () => void;
  requestMicPermission: () => Promise<void>;
  toggleBle: () => Promise<void>;
  manualMove: (cmd: BleMoveCommand) => void;
  toggleCamera: () => Promise<void>;
  attachVideo: (videoEl: HTMLVideoElement | null) => void;
  pollVisionGreeting: () => Promise<void>;
  enrollFace: (name: string) => Promise<void>;
  deleteFace: (name: string) => void;

  // UI sheet & remote overlay actions
  openSettings: (tab?: SettingsTabId) => void;
  closeSettings: () => void;
  selectSettingsTab: (tab: SettingsTabId) => void;
  openRemote: () => void;
  closeRemote: () => void;

  // Settings & voice actions
  refreshCacheStats: () => Promise<void>;
  clearVoiceCache: () => Promise<void>;
  toggleLanguage: () => void;
  changeLanguage: (lang: Language) => void;
  selectVoice: (preset: string) => void;
  changeFaceStyle: (style: FaceStyle) => void;
  changeSystemVoice: (voiceURI: string) => void;
  changePitchBoost: (boost: number) => void;
  changeBrowserPitchBoost: (boost: number) => void;
  testBrowserFallbackVoice: () => void;
  toggleAiBrain: (enabled: boolean) => void;
  retryAiBrain: () => void;
  testAiKey: () => Promise<void>;
  syncNetworkOnline: (isOnline: boolean) => void;
  testOfflineBrain: () => void;
  toggleAiVoice: (enabled: boolean) => void;
  retryAiVoice: () => void;
  updateName: (name: string) => void;
  updateOwnerName: (owner: string) => void;
  updateHomeCity: (city: string) => void;
  updateFaceStyle: (faceStyle: FaceStyle) => void;
  updateEyeColor: (eyeColor: string) => void;
  changeScreenAlwaysOn: (minutes: ScreenAlwaysOnOption) => void;
  updateApiKey: (geminiApiKey: string) => void;
}

export type StoreSet = StoreApi<RobotStoreState>["setState"];
export type StoreGet = StoreApi<RobotStoreState>["getState"];

// Non-reactive hardware & browser controllers shared across slices
export interface RobotStoreContext {
  initialSettings: RobotSettings;
  initialQuota: PersistedQuotaCooldowns;
  brain: Brain;
  vision: Vision;
  ears: Ears;
  voice: Voice;
  ble: BLEBody;
  applySettings: (updater: (prev: RobotSettings) => RobotSettings) => RobotSettings;
  abortBrain: () => void;
  startBrainRequest: () => AbortController;
  clearBrainRequest: (controller: AbortController) => void;
  getLastSpeechSource: () => SpeechSource;
  setLastSpeechSource: (source: SpeechSource) => void;
  setExpression: (expression: Expression, extra?: Partial<RobotStoreState>) => void;
  setSpeechText: (speechText: string) => void;
  scheduleExpressionReset: () => void;
  cancelExpressionReset: () => void;
  scheduleQuotaWakeup: (cooldownEndsAt?: number) => void;
  recordInteraction: () => void;
}
