// Shared TypeScript types for Lil Timmy's AI Brain status, fallback reasons,
// reply attribution, and Settings API key connection test.

export type BrainFallbackReason = "offline" | "invalid-key" | "quota" | "error";

export type BrainReplySource = "ai" | "offline" | "fallback";

export type BrainStatusTone = "ai" | "fallback" | "quota" | "error" | "offline";

export type BrainVisualKey =
  | "ai"
  | "offline"
  | "fallback-offline"
  | "fallback-invalid-key"
  | "fallback-quota"
  | "fallback-error";

export interface BrainState {
  fallbackReason: BrainFallbackReason | null;
  cooldownEndsAt?: number;
  lastReplySource: BrainReplySource | null;
  lastReplyFallbackReason?: BrainFallbackReason;
}

export type BrainTestStatus =
  | { state: "idle" }
  | { state: "testing" }
  | { state: "ok" }
  | { state: "error"; reason: BrainFallbackReason; cooldownEndsAt?: number };

export type BrainTestResult =
  | { ok: true }
  | { ok: false; reason: BrainFallbackReason; retryAfterMs?: number };
