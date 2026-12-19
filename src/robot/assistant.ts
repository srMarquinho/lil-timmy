// Everyday personal assistant abilities for Lil Timmy (bilingual EN + PT-BR):
// local time, today's date, live weather via Open-Meteo (metric °C & km/h, no API key),
// spoken countdown timers, coin flips, and dice rolls.

import type { Expression, Language } from "../types.ts";
import {
  ASSISTANT_STRINGS,
  FALLBACK_WEATHER_INFO,
  WMO_WEATHER_INFO,
} from "../utils/assistantLabels.ts";

export const MAX_TIMER_MS = 24 * 60 * 60 * 1000;
export const WEATHER_TIMEOUT_MS = 8_000;
const GEOLOCATION_TIMEOUT_MS = 5_000;

export interface AssistantReply {
  text: string;
  mood: Expression;
}

export interface WeatherQueryOptions {
  city?: string;
  homeCity?: string;
  forecast?: "now" | "tomorrow";
  lang: Language;
  signal?: AbortSignal;
}

interface GeoCoords {
  latitude: number;
  longitude: number;
  label: string;
}

interface OpenMeteoGeoResponse {
  results?: Array<{
    name?: string;
    country?: string;
    latitude?: number;
    longitude?: number;
  }>;
}

interface OpenMeteoForecastResponse {
  current?: {
    temperature_2m?: number;
    weather_code?: number;
    wind_speed_10m?: number;
  };
  daily?: {
    weather_code?: number[];
    temperature_2m_max?: number[];
    temperature_2m_min?: number[];
  };
}

function getLocale(lang: Language): string {
  return lang === "pt" ? "pt-BR" : "en-GB";
}

/** Formats the current local time with a matching time-of-day expression. */
export function formatTimeReply(lang: Language, now = new Date()): AssistantReply {
  const formatted = new Intl.DateTimeFormat(getLocale(lang), {
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  }).format(now);
  const hour = now.getHours();
  let mood: Expression = "happy";
  if (hour >= 22 || hour < 6) {
    mood = "sleepy";
  } else if (hour >= 6 && hour < 10) {
    mood = "excited";
  }
  return {
    text: ASSISTANT_STRINGS[lang].timeNow(formatted),
    mood,
  };
}

/** Formats today's full local date (weekday, day, month, year). */
export function formatDateReply(lang: Language, now = new Date()): AssistantReply {
  const formatted = new Intl.DateTimeFormat(getLocale(lang), {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  }).format(now);
  return {
    text: ASSISTANT_STRINGS[lang].dateToday(formatted),
    mood: "happy",
  };
}

/** Compact local date/time note injected into Gemini's system prompt for everyday questions. */
export function formatPromptDateTime(lang: Language, now = new Date()): string {
  const locale = getLocale(lang);
  const datePart = new Intl.DateTimeFormat(locale, {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  }).format(now);
  const timePart = new Intl.DateTimeFormat(locale, {
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  }).format(now);
  return `${datePart}, ${timePart}`;
}

/** Formats a timer duration in friendly spoken English or Brazilian Portuguese. */
export function formatTimerDuration(durationMs: number, lang: Language): string {
  const totalSec = Math.max(1, Math.round(durationMs / 1000));
  const hours = Math.floor(totalSec / 3600);
  const minutes = Math.floor((totalSec % 3600) / 60);
  const seconds = totalSec % 60;

  const parts: string[] = [];
  if (lang === "pt") {
    if (hours > 0) parts.push(`${hours} ${hours === 1 ? "hora" : "horas"}`);
    if (minutes > 0) parts.push(`${minutes} ${minutes === 1 ? "minuto" : "minutos"}`);
    if (seconds > 0) parts.push(`${seconds} ${seconds === 1 ? "segundo" : "segundos"}`);
    return parts.join(" e ");
  }

  if (hours > 0) parts.push(`${hours} ${hours === 1 ? "hour" : "hours"}`);
  if (minutes > 0) parts.push(`${minutes} ${minutes === 1 ? "minute" : "minutes"}`);
  if (seconds > 0) parts.push(`${seconds} ${seconds === 1 ? "second" : "seconds"}`);
  return parts.join(" and ");
}

/** Flips a fair coin and returns a cheerful bilingual result. */
export function flipCoinReply(lang: Language, random = Math.random): AssistantReply {
  const heads = random() < 0.5;
  return {
    text: heads ? ASSISTANT_STRINGS[lang].coinHeads : ASSISTANT_STRINGS[lang].coinTails,
    mood: "excited",
  };
}

/** Rolls a die (default 6-sided, or custom dN up to 100). */
export function rollDiceReply(
  sides = 6,
  lang: Language = "en",
  random = Math.random
): AssistantReply {
  const safeSides = Math.min(100, Math.max(2, Math.round(sides)));
  const result = Math.floor(random() * safeSides) + 1;
  return {
    text: ASSISTANT_STRINGS[lang].diceRoll(result, safeSides),
    mood: result === safeSides ? "party" : "excited",
  };
}

/** Picks a fun robot face for the weather code and temperature (°C). */
export function pickWeatherMood(weatherCode: number, tempC: number): Expression {
  const info = WMO_WEATHER_INFO[weatherCode] ?? FALLBACK_WEATHER_INFO;
  if (info.mood === "lightning" || info.mood === "snowman" || info.mood === "rainbow") {
    return info.mood;
  }
  if (tempC <= 4) return "frozen";
  if (tempC >= 33) return "fire";
  return info.mood;
}

function createWeatherSignal(callerSignal?: AbortSignal): {
  signal?: AbortSignal;
  cleanup: () => void;
} {
  if (typeof AbortController === "undefined") {
    return { signal: callerSignal, cleanup: () => {} };
  }
  const controller = new AbortController();
  const onCallerAbort = () => controller.abort();
  if (callerSignal) {
    if (callerSignal.aborted) controller.abort();
    else callerSignal.addEventListener("abort", onCallerAbort, { once: true });
  }
  const timer = globalThis.setTimeout(() => controller.abort(), WEATHER_TIMEOUT_MS);
  return {
    signal: controller.signal,
    cleanup: () => {
      globalThis.clearTimeout(timer);
      callerSignal?.removeEventListener("abort", onCallerAbort);
    },
  };
}

async function geocodeCity(
  city: string,
  lang: Language,
  signal?: AbortSignal
): Promise<GeoCoords | null> {
  const url =
    `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(city)}` +
    `&count=1&language=${lang === "pt" ? "pt" : "en"}&format=json`;
  const resp = await fetch(url, { signal });
  if (!resp.ok) {
    throw new Error(`Geocode HTTP ${resp.status}`);
  }
  const data = (await resp.json()) as OpenMeteoGeoResponse;
  const first = data.results?.[0];
  if (
    !first ||
    typeof first.latitude !== "number" ||
    typeof first.longitude !== "number"
  ) {
    return null;
  }
  return {
    latitude: first.latitude,
    longitude: first.longitude,
    label: first.name?.trim() || city,
  };
}

function getBrowserLocation(fallbackLabel: string): Promise<GeoCoords | null> {
  if (typeof navigator === "undefined" || !navigator.geolocation) {
    return Promise.resolve(null);
  }
  return new Promise((resolve) => {
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        resolve({
          latitude: pos.coords.latitude,
          longitude: pos.coords.longitude,
          label: fallbackLabel,
        });
      },
      () => resolve(null),
      { timeout: GEOLOCATION_TIMEOUT_MS, maximumAge: 10 * 60 * 1000 }
    );
  });
}

/** Fetches live metric weather (°C, km/h) from Open-Meteo (free, no API key needed). */
export async function fetchWeatherReply(options: WeatherQueryOptions): Promise<AssistantReply> {
  const { lang, forecast = "now", signal } = options;
  const S = ASSISTANT_STRINGS[lang];

  if (typeof navigator !== "undefined" && navigator.onLine === false) {
    return { text: S.weatherOffline, mood: "thinking" };
  }
  if (typeof fetch !== "function") {
    return { text: S.weatherError, mood: "thinking" };
  }

  const requestedCity = options.city?.trim() || options.homeCity?.trim() || "";
  const timed = createWeatherSignal(signal);

  try {
    let coords: GeoCoords | null = null;
    if (requestedCity) {
      coords = await geocodeCity(requestedCity, lang, timed.signal);
      if (!coords) {
        return { text: S.weatherCityNotFound(requestedCity), mood: "thinking" };
      }
    } else {
      coords = await getBrowserLocation(S.weatherYourArea);
      if (!coords) {
        return { text: S.weatherNeedLocation, mood: "thinking" };
      }
    }

    const forecastUrl =
      `https://api.open-meteo.com/v1/forecast?latitude=${coords.latitude}&longitude=${coords.longitude}` +
      `&current=temperature_2m,weather_code,wind_speed_10m` +
      `&daily=weather_code,temperature_2m_max,temperature_2m_min` +
      `&timezone=auto&forecast_days=2`;
    const resp = await fetch(forecastUrl, { signal: timed.signal });
    if (!resp.ok) {
      return { text: S.weatherError, mood: "thinking" };
    }
    const data = (await resp.json()) as OpenMeteoForecastResponse;

    if (forecast === "tomorrow") {
      const code = data.daily?.weather_code?.[1];
      const maxRaw = data.daily?.temperature_2m_max?.[1];
      const minRaw = data.daily?.temperature_2m_min?.[1];
      if (
        typeof code !== "number" ||
        typeof maxRaw !== "number" ||
        typeof minRaw !== "number"
      ) {
        return { text: S.weatherError, mood: "thinking" };
      }
      const info = WMO_WEATHER_INFO[code] ?? FALLBACK_WEATHER_INFO;
      const minC = Math.round(minRaw);
      const maxC = Math.round(maxRaw);
      const desc = lang === "pt" ? info.pt : info.en;
      return {
        text: S.weatherTomorrow(coords.label, minC, maxC, desc),
        mood: pickWeatherMood(code, maxC),
      };
    }

    const current = data.current;
    if (
      !current ||
      typeof current.temperature_2m !== "number" ||
      typeof current.weather_code !== "number"
    ) {
      return { text: S.weatherError, mood: "thinking" };
    }
    const info = WMO_WEATHER_INFO[current.weather_code] ?? FALLBACK_WEATHER_INFO;
    const tempC = Math.round(current.temperature_2m);
    const windKmh = Math.round(current.wind_speed_10m ?? 0);
    const desc = lang === "pt" ? info.pt : info.en;
    return {
      text: S.weatherNow(coords.label, tempC, desc, windKmh),
      mood: pickWeatherMood(current.weather_code, tempC),
    };
  } catch {
    if (typeof navigator !== "undefined" && navigator.onLine === false) {
      return { text: S.weatherOffline, mood: "thinking" };
    }
    return { text: S.weatherError, mood: "thinking" };
  } finally {
    timed.cleanup();
  }
}
