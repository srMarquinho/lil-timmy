// Persists active Gemini quota cooldown timestamps in localStorage so page reloads
// remember how long is left and avoid making wasted 429 API calls while counting down.

export const QUOTA_STORAGE_KEY = "homemade_robot_quota_v1";

export interface PersistedQuotaCooldowns {
  brainCooldownEndsAt?: number;
  voiceCooldownEndsAt?: number;
}

export function loadQuotaCooldowns(nowMs = Date.now()): PersistedQuotaCooldowns {
  try {
    if (typeof localStorage === "undefined") return {};
    const raw = localStorage.getItem(QUOTA_STORAGE_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw) as PersistedQuotaCooldowns;
    const out: PersistedQuotaCooldowns = {};
    if (typeof parsed.brainCooldownEndsAt === "number" && parsed.brainCooldownEndsAt > nowMs) {
      out.brainCooldownEndsAt = parsed.brainCooldownEndsAt;
    }
    if (typeof parsed.voiceCooldownEndsAt === "number" && parsed.voiceCooldownEndsAt > nowMs) {
      out.voiceCooldownEndsAt = parsed.voiceCooldownEndsAt;
    }
    return out;
  } catch {
    return {};
  }
}

export function saveQuotaCooldowns(
  patch: Partial<PersistedQuotaCooldowns>,
  nowMs = Date.now()
): void {
  try {
    if (typeof localStorage === "undefined") return;
    const current = loadQuotaCooldowns(nowMs);
    const next: PersistedQuotaCooldowns = { ...current, ...patch };
    if (!next.brainCooldownEndsAt || next.brainCooldownEndsAt <= nowMs) {
      delete next.brainCooldownEndsAt;
    }
    if (!next.voiceCooldownEndsAt || next.voiceCooldownEndsAt <= nowMs) {
      delete next.voiceCooldownEndsAt;
    }
    if (!next.brainCooldownEndsAt && !next.voiceCooldownEndsAt) {
      localStorage.removeItem(QUOTA_STORAGE_KEY);
    } else {
      localStorage.setItem(QUOTA_STORAGE_KEY, JSON.stringify(next));
    }
  } catch {
    // Ignore storage quota or private-mode access errors.
  }
}

export function clearQuotaCooldowns(): void {
  try {
    if (typeof localStorage === "undefined") return;
    localStorage.removeItem(QUOTA_STORAGE_KEY);
  } catch {
    // Ignore storage access errors.
  }
}
