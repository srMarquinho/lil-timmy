// Layout rows for the manual tank D-pad in the Body settings tab.

import type { BleMoveCommand } from "../types.ts";

export const DPAD_ROWS = [
  ["FWD"],
  ["LEFT", "STOP", "RIGHT"],
  ["BACK", "DANCE"],
] as const satisfies readonly (readonly BleMoveCommand[])[];

export type DpadCommand = (typeof DPAD_ROWS)[number][number];
