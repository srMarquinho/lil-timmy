import { afterEach, describe, expect, it, vi } from "vitest";
import {
  fetchWeatherReply,
  flipCoinReply,
  formatDateReply,
  formatPromptDateTime,
  formatTimeReply,
  formatTimerDuration,
  pickWeatherMood,
  rollDiceReply,
} from "../assistant.ts";

describe("Bilingual Personal Assistant (EN + PT-BR)", () => {
  afterEach(() => {
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
  });

  it("formats local time in EN and PT-BR with time-of-day expressions", () => {
    const morning = new Date(2026, 11, 19, 8, 15, 0);
    const afternoon = new Date(2026, 11, 19, 14, 30, 0);
    const lateNight = new Date(2026, 11, 19, 23, 5, 0);

    expect(formatTimeReply("en", morning)).toEqual({ text: "It's 08:15!", mood: "excited" });
    expect(formatTimeReply("pt", afternoon)).toEqual({ text: "Agora são 14:30!", mood: "happy" });
    expect(formatTimeReply("en", lateNight)).toEqual({ text: "It's 23:05!", mood: "sleepy" });
  });

  it("formats today's date and prompt date/time in EN and PT-BR", () => {
    const sample = new Date(2026, 11, 19, 11, 13, 0);

    const dateEn = formatDateReply("en", sample);
    expect(dateEn.mood).toBe("happy");
    expect(dateEn.text).toContain("2026");
    expect(dateEn.text).toContain("19");

    const datePt = formatDateReply("pt", sample);
    expect(datePt.mood).toBe("happy");
    expect(datePt.text).toContain("Hoje é");
    expect(datePt.text).toContain("2026");

    expect(formatPromptDateTime("en", sample)).toContain("11:13");
    expect(formatPromptDateTime("pt", sample)).toContain("11:13");
  });

  it("formats timer durations naturally in EN and PT-BR", () => {
    expect(formatTimerDuration(30_000, "en")).toBe("30 seconds");
    expect(formatTimerDuration(60_000, "en")).toBe("1 minute");
    expect(formatTimerDuration(90_000, "en")).toBe("1 minute and 30 seconds");
    expect(formatTimerDuration(3_660_000, "en")).toBe("1 hour and 1 minute");

    expect(formatTimerDuration(1_000, "pt")).toBe("1 segundo");
    expect(formatTimerDuration(120_000, "pt")).toBe("2 minutos");
    expect(formatTimerDuration(90_000, "pt")).toBe("1 minuto e 30 segundos");
    expect(formatTimerDuration(7_200_000, "pt")).toBe("2 horas");
  });

  it("flips coins and rolls dice in EN and PT-BR", () => {
    expect(flipCoinReply("en", () => 0.2)).toEqual({ text: "Heads! Nice flip!", mood: "excited" });
    expect(flipCoinReply("en", () => 0.8)).toEqual({ text: "Tails! Nice flip!", mood: "excited" });
    expect(flipCoinReply("pt", () => 0.1)).toEqual({ text: "Deu cara!", mood: "excited" });
    expect(flipCoinReply("pt", () => 0.9)).toEqual({ text: "Deu coroa!", mood: "excited" });

    expect(rollDiceReply(6, "en", () => 0.0)).toEqual({ text: "You rolled a 1!", mood: "excited" });
    expect(rollDiceReply(6, "en", () => 0.99)).toEqual({ text: "You rolled a 6!", mood: "party" });
    expect(rollDiceReply(20, "en", () => 0.99)).toEqual({
      text: "You rolled a 20 on a d20!",
      mood: "party",
    });
    expect(rollDiceReply(6, "pt", () => 0.5)).toEqual({
      text: "Caiu 4 no dado!",
      mood: "excited",
    });
    expect(rollDiceReply(12, "pt", () => 0.0)).toEqual({
      text: "Caiu 1 no dado de 12 lados!",
      mood: "excited",
    });
  });

  it("picks expressive robot moods for weather codes and temperatures", () => {
    expect(pickWeatherMood(95, 22)).toBe("lightning");
    expect(pickWeatherMood(73, -2)).toBe("snowman");
    expect(pickWeatherMood(63, 15)).toBe("rainbow");
    expect(pickWeatherMood(0, 2)).toBe("frozen");
    expect(pickWeatherMood(0, 36)).toBe("fire");
    expect(pickWeatherMood(0, 22)).toBe("cool");
  });

  it("fetches live metric weather for a named city in EN and PT-BR", async () => {
    const fetchMock = vi.fn(async (url: string) => {
      if (url.includes("geocoding-api.open-meteo.com")) {
        return {
          ok: true,
          json: async () => ({
            results: [{ name: "London", latitude: 51.5074, longitude: -0.1278 }],
          }),
        };
      }
      return {
        ok: true,
        json: async () => ({
          current: { temperature_2m: 17.6, weather_code: 61, wind_speed_10m: 14.2 },
          daily: {
            weather_code: [61, 0],
            temperature_2m_min: [11.2, 12.4],
            temperature_2m_max: [19.4, 21.8],
          },
        }),
      };
    });
    vi.stubGlobal("fetch", fetchMock);

    const nowEn = await fetchWeatherReply({ city: "London", lang: "en" });
    expect(nowEn.mood).toBe("rainbow");
    expect(nowEn.text).toContain("London");
    expect(nowEn.text).toContain("18°C");
    expect(nowEn.text).toContain("14 km/h");
    expect(nowEn.text).toContain("light rain");

    const tomorrowPt = await fetchWeatherReply({
      homeCity: "London",
      forecast: "tomorrow",
      lang: "pt",
    });
    expect(tomorrowPt.mood).toBe("cool");
    expect(tomorrowPt.text).toContain("Amanhã em London");
    expect(tomorrowPt.text).toContain("12°C");
    expect(tomorrowPt.text).toContain("22°C");
  });

  it("handles offline, unknown city, and missing location gracefully", async () => {
    vi.stubGlobal("navigator", { onLine: false });
    const offline = await fetchWeatherReply({ city: "London", lang: "en" });
    expect(offline.mood).toBe("thinking");
    expect(offline.text).toContain("Wi-Fi");

    vi.stubGlobal("navigator", { onLine: true });
    vi.stubGlobal(
      "fetch",
      vi.fn(async () => ({
        ok: true,
        json: async () => ({ results: [] }),
      }))
    );
    const missing = await fetchWeatherReply({ city: "AtlantisXYZ", lang: "pt" });
    expect(missing.mood).toBe("thinking");
    expect(missing.text).toContain("AtlantisXYZ");

    const noLocation = await fetchWeatherReply({ lang: "en" });
    expect(noLocation.mood).toBe("thinking");
    expect(noLocation.text).toContain("Home City");
  });
});
