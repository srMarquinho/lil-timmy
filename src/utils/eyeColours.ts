// Bright, glowing eye colours that pop nicely on Lil Timmy's dark screen!

import { pickRandom } from "../robot/i18n.ts";

export const EYE_COLOUR_PALETTE = [
  "#50d2ff", // Electric cyan (default)
  "#ff69a0", // Hot pink
  "#5ee6a8", // Mint green
  "#ffdc6e", // Sunny yellow
  "#b388ff", // Neon purple
  "#ff8c5a", // Tangerine orange
  "#76ff03", // Lime glow
  "#ff5252", // Laser red
  "#40e0d0", // Turquoise
  "#ffd180", // Peach gold
  "#ff80ab", // Bubblegum pink
  "#64b5f6", // Sky blue
  "#ea80fc", // Orchid magenta
  "#a7ffeb", // Icy aqua
  "#ffee58", // Lemon zap
  "#ff6e40", // Coral flame
] as const;

/** Picks a vibrant eye colour different from the current one. */
export function pickRandomEyeColour(currentColor: string): string {
  const normalized = currentColor.trim().toLowerCase();
  const others = EYE_COLOUR_PALETTE.filter((colour) => colour !== normalized);
  return others.length > 0 ? pickRandom(others) : EYE_COLOUR_PALETTE[0];
}
