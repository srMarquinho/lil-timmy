import { describe, expect, it } from "vitest";
import {
  DEFAULT_GEMINI_COOLDOWN_MS,
  formatCooldownCompact,
  parseDurationToMs,
  parseGeminiRetryDelayMs,
} from "../geminiRetry.ts";

describe("geminiRetry helpers", () => {
  it("parses seconds, decimal seconds, minutes, and bare numeric durations", () => {
    expect(parseDurationToMs("38s")).toBe(38_000);
    expect(parseDurationToMs("42.5s")).toBe(42_500);
    expect(parseDurationToMs("1m30s")).toBe(90_000);
    expect(parseDurationToMs("2m")).toBe(120_000);
    expect(parseDurationToMs("37")).toBe(37_000);
    expect(parseDurationToMs("")).toBeNull();
    expect(parseDurationToMs("not-a-duration")).toBeNull();
  });

  it("extracts retry delay from Retry-After header (seconds or HTTP date)", () => {
    const now = Date.parse("2026-12-10T16:00:00Z");
    const secResp = { headers: new Headers({ "Retry-After": "25" }) };
    expect(parseGeminiRetryDelayMs(secResp, "", DEFAULT_GEMINI_COOLDOWN_MS, now)).toBe(25_000);

    const dateResp = {
      headers: new Headers({ "Retry-After": "Thu, 10 Dec 2026 16:01:15 GMT" }),
    };
    expect(parseGeminiRetryDelayMs(dateResp, "", DEFAULT_GEMINI_COOLDOWN_MS, now)).toBe(75_000);
  });

  it("extracts retry delay from Gemini JSON RetryInfo.retryDelay and error messages", () => {
    const retryInfoBody = JSON.stringify({
      error: {
        code: 429,
        message: "You exceeded your current quota.",
        details: [
          {
            "@type": "type.googleapis.com/google.rpc.RetryInfo",
            retryDelay: "33s",
          },
        ],
      },
    });
    expect(parseGeminiRetryDelayMs(null, retryInfoBody)).toBe(33_000);

    const messageOnlyBody = JSON.stringify({
      error: {
        code: 429,
        message: "Quota exceeded. Please retry in 18.2s.",
      },
    });
    expect(parseGeminiRetryDelayMs(null, messageOnlyBody)).toBe(18_200);
  });

  it("falls back to default cooldown when no retry hint is present", () => {
    expect(parseGeminiRetryDelayMs(null, "")).toBe(DEFAULT_GEMINI_COOLDOWN_MS);
    expect(parseGeminiRetryDelayMs(null, "{}")).toBe(DEFAULT_GEMINI_COOLDOWN_MS);
  });

  it("formats human-readable cooldown strings for seconds, minutes, and hours", () => {
    expect(formatCooldownCompact(42_000)).toBe("42s");
    expect(formatCooldownCompact(90_000)).toBe("1m 30s");
    expect(formatCooldownCompact(120_000)).toBe("2m");
    expect(formatCooldownCompact(2 * 60 * 60 * 1000)).toBe("2h");
    expect(formatCooldownCompact((15 * 60 + 16) * 60 * 1000 + 39_000)).toBe("15h 16m 39s");
    expect(formatCooldownCompact(200)).toBe("1s");
  });
});
