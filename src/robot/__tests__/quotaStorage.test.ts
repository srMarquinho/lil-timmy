import { afterEach, describe, expect, it, vi } from "vitest";
import {
  QUOTA_STORAGE_KEY,
  clearQuotaCooldowns,
  loadQuotaCooldowns,
  saveQuotaCooldowns,
} from "../quotaStorage.ts";

function createMemoryStorage(): Storage {
  const map = new Map<string, string>();
  return {
    get length() {
      return map.size;
    },
    clear: () => map.clear(),
    getItem: (key) => map.get(key) ?? null,
    key: (idx) => Array.from(map.keys())[idx] ?? null,
    removeItem: (key) => {
      map.delete(key);
    },
    setItem: (key, value) => {
      map.set(key, value);
    },
  };
}

afterEach(() => {
  vi.unstubAllGlobals();
});

describe("quotaStorage", () => {
  it("persists active brain and voice cooldowns and ignores expired ones on load", () => {
    const storage = createMemoryStorage();
    vi.stubGlobal("localStorage", storage);

    const now = 5_000_000;
    saveQuotaCooldowns({ brainCooldownEndsAt: now + 30_000, voiceCooldownEndsAt: now + 60_000 }, now);

    expect(loadQuotaCooldowns(now)).toEqual({
      brainCooldownEndsAt: now + 30_000,
      voiceCooldownEndsAt: now + 60_000,
    });

    // After 40s, only the voice cooldown is still active
    expect(loadQuotaCooldowns(now + 40_000)).toEqual({
      voiceCooldownEndsAt: now + 60_000,
    });

    // Clearing removes the storage entry cleanly
    clearQuotaCooldowns();
    expect(storage.getItem(QUOTA_STORAGE_KEY)).toBeNull();
    expect(loadQuotaCooldowns(now)).toEqual({});
  });
});
