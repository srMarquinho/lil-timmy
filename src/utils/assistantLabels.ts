// Bilingual (EN + PT-BR) copy & WMO weather code lookup tables for
// Lil Timmy's built-in personal assistant (time, date, weather, timers, coin, dice).

import type { Expression, Language } from "../types.ts";

export interface WeatherCodeInfo {
  en: string;
  pt: string;
  mood: Expression;
}

// Standard WMO weather interpretation codes returned by Open-Meteo.
export const WMO_WEATHER_INFO: Record<number, WeatherCodeInfo> = {
  0: { en: "clear and sunny", pt: "céu limpo e ensolarado", mood: "cool" },
  1: { en: "mostly clear", pt: "quase sem nuvens", mood: "happy" },
  2: { en: "partly cloudy", pt: "parcialmente nublado", mood: "happy" },
  3: { en: "cloudy", pt: "nublado", mood: "neutral" },
  45: { en: "foggy", pt: "com neblina", mood: "thinking" },
  48: { en: "icy and foggy", pt: "com neblina gelada", mood: "frozen" },
  51: { en: "light drizzle", pt: "garoa leve", mood: "rainbow" },
  53: { en: "drizzle", pt: "garoa", mood: "rainbow" },
  55: { en: "heavy drizzle", pt: "garoa forte", mood: "rainbow" },
  56: { en: "freezing drizzle", pt: "garoa congelante", mood: "frozen" },
  57: { en: "heavy freezing drizzle", pt: "garoa congelante forte", mood: "frozen" },
  61: { en: "light rain", pt: "chuva leve", mood: "rainbow" },
  63: { en: "rainy", pt: "chovendo", mood: "rainbow" },
  65: { en: "heavy rain", pt: "chuva forte", mood: "rainbow" },
  66: { en: "freezing rain", pt: "chuva congelante", mood: "frozen" },
  67: { en: "heavy freezing rain", pt: "chuva congelante forte", mood: "frozen" },
  71: { en: "light snow", pt: "neve leve", mood: "snowman" },
  73: { en: "snowy", pt: "nevando", mood: "snowman" },
  75: { en: "heavy snow", pt: "neve forte", mood: "snowman" },
  77: { en: "snow grains", pt: "flocos de neve", mood: "snowman" },
  80: { en: "light rain showers", pt: "pancadas leves de chuva", mood: "rainbow" },
  81: { en: "rain showers", pt: "pancadas de chuva", mood: "rainbow" },
  82: { en: "heavy rain showers", pt: "pancadas fortes de chuva", mood: "rainbow" },
  85: { en: "snow showers", pt: "pancadas de neve", mood: "snowman" },
  86: { en: "heavy snow showers", pt: "pancadas fortes de neve", mood: "snowman" },
  95: { en: "thunderstorms", pt: "tempestade com raios", mood: "lightning" },
  96: { en: "thunderstorm with hail", pt: "tempestade com granizo", mood: "lightning" },
  99: { en: "heavy thunderstorm with hail", pt: "tempestade forte com granizo", mood: "lightning" },
};

export const FALLBACK_WEATHER_INFO: WeatherCodeInfo = {
  en: "changeable skies",
  pt: "tempo variável",
  mood: "happy",
};

export interface AssistantStrings {
  timeNow: (formatted: string) => string;
  dateToday: (formatted: string) => string;
  weatherChecking: (place?: string) => string;
  weatherNow: (place: string, tempC: number, desc: string, windKmh: number) => string;
  weatherTomorrow: (place: string, minC: number, maxC: number, desc: string) => string;
  weatherOffline: string;
  weatherNeedLocation: string;
  weatherCityNotFound: (city: string) => string;
  weatherError: string;
  weatherYourArea: string;
  timerSet: (duration: string) => string;
  timerDone: (duration: string) => string;
  timerRemaining: (remaining: string) => string;
  timerNoneActive: string;
  timerCancelled: string;
  timerTooLong: string;
  coinHeads: string;
  coinTails: string;
  diceRoll: (result: number, sides: number) => string;
}

export const ASSISTANT_STRINGS: Record<Language, AssistantStrings> = {
  en: {
    timeNow: (formatted) => `It's ${formatted}!`,
    dateToday: (formatted) => `Today is ${formatted}!`,
    weatherChecking: (place) =>
      place ? `Checking the weather in ${place}...` : "Checking the weather...",
    weatherNow: (place, tempC, desc, windKmh) =>
      `In ${place}, it's ${tempC}°C and ${desc}, with a ${windKmh} km/h breeze!`,
    weatherTomorrow: (place, minC, maxC, desc) =>
      `Tomorrow in ${place}: ${desc}, with a low of ${minC}°C and a high of ${maxC}°C!`,
    weatherOffline: "I need Wi-Fi to check live weather — try again when we're back online!",
    weatherNeedLocation:
      "Tell me a city like 'weather in London', or save your Home City in Settings!",
    weatherCityNotFound: (city) =>
      `Hmm, I couldn't find "${city}" on the map — try another city name!`,
    weatherError: "Oops, the weather station had a quick hiccup — try asking again in a moment!",
    weatherYourArea: "your area",
    timerSet: (duration) => `Timer set for ${duration}! I'll shout when time's up!`,
    timerDone: (duration) => `Time's up! Your ${duration} timer is done!`,
    timerRemaining: (remaining) => `You've got ${remaining} left on your timer!`,
    timerNoneActive: "There's no timer running right now — say 'set a timer for 5 minutes' to start one!",
    timerCancelled: "Timer cancelled!",
    timerTooLong: "Whoa, that's a super long timer! Pick something between 1 second and 24 hours.",
    coinHeads: "Heads! Nice flip!",
    coinTails: "Tails! Nice flip!",
    diceRoll: (result, sides) =>
      sides === 6 ? `You rolled a ${result}!` : `You rolled a ${result} on a d${sides}!`,
  },
  pt: {
    timeNow: (formatted) => `Agora são ${formatted}!`,
    dateToday: (formatted) => `Hoje é ${formatted}!`,
    weatherChecking: (place) =>
      place ? `Vendo a previsão do tempo em ${place}...` : "Vendo a previsão do tempo...",
    weatherNow: (place, tempC, desc, windKmh) =>
      `Em ${place}, faz ${tempC}°C com ${desc} e vento de ${windKmh} km/h!`,
    weatherTomorrow: (place, minC, maxC, desc) =>
      `Amanhã em ${place}: ${desc}, com mínima de ${minC}°C e máxima de ${maxC}°C!`,
    weatherOffline:
      "Preciso de Wi-Fi pra ver o tempo ao vivo — tenta de novo quando a internet voltar!",
    weatherNeedLocation:
      "Me diz uma cidade, tipo 'tempo em São Paulo', ou salva sua Cidade nas Configurações!",
    weatherCityNotFound: (city) =>
      `Hmm, não achei "${city}" no mapa — tenta outro nome de cidade!`,
    weatherError: "Ops, a estação do tempo deu uma engasgada — pergunta de novo já já!",
    weatherYourArea: "sua região",
    timerSet: (duration) => `Timer ligado para ${duration}! Eu aviso quando o tempo acabar!`,
    timerDone: (duration) => `Acabou o tempo! Seu timer de ${duration} terminou!`,
    timerRemaining: (remaining) => `Ainda faltam ${remaining} no seu timer!`,
    timerNoneActive:
      "Não tem nenhum timer rodando agora — diz 'coloca um timer de 5 minutos' pra começar!",
    timerCancelled: "Timer cancelado!",
    timerTooLong: "Uau, esse timer é gigante! Escolhe entre 1 segundo e 24 horas.",
    coinHeads: "Deu cara!",
    coinTails: "Deu coroa!",
    diceRoll: (result, sides) =>
      sides === 6 ? `Caiu ${result} no dado!` : `Caiu ${result} no dado de ${sides} lados!`,
  },
};
