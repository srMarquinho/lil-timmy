// Helpers for reading Gemini's real retry delay on HTTP 429 rate-limit responses.
// Checks Retry-After header, Google RPC RetryInfo.retryDelay JSON, and error message text.

export const DEFAULT_GEMINI_COOLDOWN_MS = 45_000;
const MIN_RETRY_MS = 1_000;
const MAX_RETRY_MS = 24 * 60 * 60 * 1000;

function clampRetryMs(ms: number): number {
  return Math.min(MAX_RETRY_MS, Math.max(MIN_RETRY_MS, Math.ceil(ms)));
}

/** Parse a duration string like "38s", "42.5s", "1m30s", or "2m" into milliseconds. */
export function parseDurationToMs(raw: string): number | null {
  const clean = raw.trim().toLowerCase();
  if (!clean) return null;

  // Combined hours/minutes/seconds format, e.g. "1h2m3s", "1m 30s", "42.5s"
  const unitRe = /(\d+(?:\.\d+)?)\s*(ms|h|m|s)(?![a-z])/g;
  let totalMs = 0;
  let matched = false;
  for (const match of clean.matchAll(unitRe)) {
    const value = Number(match[1]);
    const unit = match[2];
    if (!Number.isFinite(value) || value < 0) continue;
    matched = true;
    if (unit === "ms") totalMs += value;
    else if (unit === "s") totalMs += value * 1000;
    else if (unit === "m") totalMs += value * 60 * 1000;
    else if (unit === "h") totalMs += value * 60 * 60 * 1000;
  }
  if (matched && totalMs > 0) return clampRetryMs(totalMs);

  // Bare numeric seconds (e.g. Retry-After: 37)
  if (/^\d+(?:\.\d+)?$/.test(clean)) {
    const secs = Number(clean);
    if (Number.isFinite(secs) && secs > 0) return clampRetryMs(secs * 1000);
  }

  return null;
}

function parseRetryAfterHeader(headerValue: string | null, nowMs: number): number | null {
  if (!headerValue) return null;
  const trimmed = headerValue.trim();
  if (!trimmed) return null;

  const numeric = parseDurationToMs(trimmed);
  if (numeric !== null) return numeric;

  const dateMs = Date.parse(trimmed);
  if (Number.isFinite(dateMs)) {
    const delta = dateMs - nowMs;
    if (delta > 0) return clampRetryMs(delta);
  }
  return null;
}

interface GeminiErrorBody {
  error?: {
    message?: string;
    details?: Array<{
      "@type"?: string;
      retryDelay?: string;
    }>;
  };
}

function parseRetryFromBody(bodyText: string): number | null {
  if (!bodyText) return null;

  // 1. Structured Google RPC RetryInfo in JSON error.details
  try {
    const parsed = JSON.parse(bodyText) as GeminiErrorBody;
    const details = parsed.error?.details;
    if (Array.isArray(details)) {
      for (const detail of details) {
        if (typeof detail?.retryDelay === "string") {
          const ms = parseDurationToMs(detail.retryDelay);
          if (ms !== null) return ms;
        }
      }
    }
    const msg = parsed.error?.message;
    if (typeof msg === "string") {
      const fromMsg = parseRetryFromMessage(msg);
      if (fromMsg !== null) return fromMsg;
    }
  } catch {
    // Not JSON — fall through to plain-text search.
  }

  // 2. Fallback regex on raw text
  return parseRetryFromMessage(bodyText);
}

function parseRetryFromMessage(text: string): number | null {
  const match = /retry\s+in\s+((?:\d+(?:\.\d+)?\s*(?:h|m|s|ms)\s*)+)/i.exec(text);
  if (!match?.[1]) return null;
  return parseDurationToMs(match[1]);
}

/**
 * Extract how long to wait before retrying Gemini after an HTTP 429 response.
 * Checks Retry-After header first, then JSON RetryInfo.retryDelay / message text,
 * and falls back to `defaultMs` if Gemini didn't include a retry hint.
 */
export function parseGeminiRetryDelayMs(
  resp: Pick<Response, "headers"> | null | undefined,
  bodyText = "",
  defaultMs = DEFAULT_GEMINI_COOLDOWN_MS,
  nowMs = Date.now()
): number {
  const headerVal =
    resp?.headers && typeof resp.headers.get === "function"
      ? resp.headers.get("retry-after")
      : null;
  const fromHeader = parseRetryAfterHeader(headerVal, nowMs);
  if (fromHeader !== null) return fromHeader;

  const fromBody = parseRetryFromBody(bodyText);
  if (fromBody !== null) return fromBody;

  return defaultMs;
}

/** Format a remaining cooldown into a human-readable string like "42s", "1m 30s", or "15h 16m 39s". */
export function formatCooldownCompact(remainingMs: number): string {
  const totalSec = Math.max(1, Math.ceil(remainingMs / 1000));
  if (totalSec < 60) return `${totalSec}s`;
  const totalMins = Math.floor(totalSec / 60);
  const secs = totalSec % 60;
  if (totalMins < 60) {
    return secs > 0 ? `${totalMins}m ${secs}s` : `${totalMins}m`;
  }
  const hours = Math.floor(totalMins / 60);
  const mins = totalMins % 60;
  if (secs > 0) return `${hours}h ${mins}m ${secs}s`;
  return mins > 0 ? `${hours}h ${mins}m` : `${hours}h`;
}
