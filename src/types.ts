export type Language = "en" | "pt";

export type FaceStyle =
  | "cozmo"
  | "anime"
  | "pixel"
  | "visor"
  | "cartoon"
  | "mech"
  | "classic";

export type Expression =
  | "neutral"
  | "happy"
  | "sad"
  | "surprised"
  | "sleepy"
  | "love"
  | "thinking"
  | "talking"
  | "excited"
  | "annoyed"
  | "wink"
  | "laugh"
  | "dizzy"
  | "cool"
  | "starry"
  | "silly"
  | "shy"
  | "scared"
  | "skeptical"
  | "dead"
  | "money"
  | "angry"
  | "ninja"
  | "laser"
  | "glitch"
  | "loading"
  | "battery_low"
  | "music"
  | "party"
  | "puppy"
  | "mind_blown"
  | "nerd"
  | "pirate"
  | "alien"
  | "fire"
  | "cat"
  | "radar"
  | "frozen"
  | "ghost"
  | "king"
  | "superhero"
  | "hypnotized"
  | "crying"
  | "vampire"
  | "devil"
  | "angel"
  | "gamer"
  | "hungry"
  | "detective"
  | "lightning"
  | "astronaut"
  | "wizard"
  | "dino"
  | "cowboy"
  | "knight"
  | "charging"
  | "rainbow"
  | "tornado"
  | "dragon"
  | "chef"
  | "clown"
  | "zombie"
  | "soccer"
  | "rocket"
  | "karate"
  | "shark"
  | "unicorn"
  | "dog"
  | "panda"
  | "frog"
  | "bee"
  | "octopus"
  | "cyberpunk"
  | "matrix"
  | "volcano"
  | "disco"
  | "snowman"
  | "pumpkin"
  | "samurai"
  | "mermaid"
  | "fox"
  | "owl"
  | "bunny"
  | "lion"
  | "penguin"
  | "butterfly"
  | "spider"
  | "mummy"
  | "pharaoh"
  | "viking"
  | "dj"
  | "scientist"
  | "basketball"
  | "skateboard"
  | "birthday"
  | "pizza"
  | "ice_cream"
  | "galaxy"
  | "black_hole"
  | "trophy";

export type TouchSpot =
  | "head"
  | "left_cheek"
  | "right_cheek"
  | "back"
  | "side"
  | "love_overload"
  | "stroke"
  | "double_tap";

export type BleMoveCommand =
  | "FWD"
  | "BACK"
  | "LEFT"
  | "RIGHT"
  | "SPIN"
  | "DANCE"
  | "STOP";

export interface VoiceAudioFx {
  pitchShift?: number;
  speed?: number;
  playbackRate?: number;
  echoDelaySec?: number;
  echoFeedback?: number;
  echoWet?: number;
  metallic?: boolean;
  alienWobble?: boolean;
  kidBright?: boolean;
  warmBass?: boolean;
}

export interface VoicePreset {
  pitch: number;
  rate: number;
  volume?: number;
  geminiVoice?: string;
  stylePrompt?: string;
  audioFx?: VoiceAudioFx;
}

export interface RobotPersonality {
  likes: string[];
  likesPt: string[];
  style: string;
}

export interface RobotSettings {
  robotName: string;
  ownerName: string;
  language: Language;
  faceStyle: FaceStyle;
  eyeColor: string;
  bgColor: string;
  blinkIntervalMs: number;
  voicePreset: string;
  systemVoice: Record<Language, string>;
  aiVoiceEnabled: boolean;
  voicePitchBoost: number;
  geminiModel: string;
  geminiApiKey: string;
  personality: RobotPersonality;
  voicePresets: Record<string, VoicePreset>;
}

export type RobotCommand =
  | { action: "lang"; arg: Language }
  | { action: "help"; arg: "" }
  | { action: "who_am_i"; arg: "" }
  | { action: "sim_cliff"; arg: "" }
  | { action: "list_voices"; arg: "" }
  | { action: "voice"; arg: string }
  | { action: "face"; arg: Expression }
  | { action: "face_style"; arg: FaceStyle }
  | { action: "stop"; arg: "" }
  | { action: "forward" | "backward" | "left" | "right" | "spin" | "dance"; arg: "" };

export interface FaceProfileSummary {
  name: string;
  count: number;
}
