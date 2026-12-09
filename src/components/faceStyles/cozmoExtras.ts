// Extra 50 animated expressions for Cozmo Glow, grouped by theme in ./cozmoExtras/.

import type { Expression } from "../../types.ts";
import { drawSpeakingBars, type CozmoGeom, type FaceRenderState } from "../faceDrawing.ts";
import { ANIMAL_FACES } from "./cozmoExtras/animals.ts";
import { CHARACTER_FACES } from "./cozmoExtras/characters.ts";
import { SPACE_AND_NATURE_FACES } from "./cozmoExtras/spaceAndNature.ts";
import { SPORTS_AND_FUN_FACES } from "./cozmoExtras/sportsAndFun.ts";
import type { CozmoExtraFace } from "./cozmoExtras/types.ts";

const COZMO_EXTRA_FACES: Partial<Record<Expression, CozmoExtraFace>> = {
  ...ANIMAL_FACES,
  ...CHARACTER_FACES,
  ...SPACE_AND_NATURE_FACES,
  ...SPORTS_AND_FUN_FACES,
};

export function drawCozmoExtra(
  ctx: CanvasRenderingContext2D,
  s: FaceRenderState,
  g: CozmoGeom
): boolean {
  const face = COZMO_EXTRA_FACES[s.expression];
  if (!face) return false;

  const { cx, minDim, eyeOffsetX, eyeW, eyeH } = g;
  const baseCy = face.headroom ? s.height * 0.56 : s.height * 0.48;
  const cy = baseCy + (face.bounceY ? face.bounceY(s, g) : 0);
  const lookDx = Math.sin(s.t * 1.2) * (eyeW * 0.07);
  const lookDy = Math.cos(s.t * 0.9) * (eyeH * 0.04);

  ctx.save();
  ctx.shadowColor = s.eyeColor;
  ctx.shadowBlur = Math.max(12, minDim * 0.06);

  face.draw({ ctx, s, cx, cy, minDim, eyeOffsetX, eyeW, eyeH, lookDx, lookDy });

  if (s.isSpeaking) {
    drawSpeakingBars(ctx, cx, cy + eyeH * 0.92, eyeW, eyeH, s.eyeColor, s.t);
  }
  ctx.restore();
  return true;
}
