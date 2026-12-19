import type { Language } from "./common.ts";
import type { Expression, FaceStyle } from "./face.ts";

export type RobotCommand =
  | { action: "lang"; arg: Language }
  | { action: "help"; arg: "" }
  | { action: "who_am_i"; arg: "" }
  | { action: "sim_cliff"; arg: "" }
  | { action: "sim_bump"; arg: "" }
  | { action: "time"; arg: "" }
  | { action: "date"; arg: "" }
  | { action: "weather"; arg: { city: string; forecast: "now" | "tomorrow" } }
  | { action: "timer_set"; arg: { durationMs: number } }
  | { action: "timer_status"; arg: "" }
  | { action: "timer_cancel"; arg: "" }
  | { action: "coin_flip"; arg: "" }
  | { action: "dice_roll"; arg: { sides: number } }
  | { action: "list_voices"; arg: "" }
  | { action: "voice"; arg: string }
  | { action: "face"; arg: Expression }
  | { action: "face_style"; arg: FaceStyle }
  | { action: "stop"; arg: "" }
  | { action: "forward" | "backward" | "left" | "right" | "spin" | "dance"; arg: "" };
