// Shared types for themed Cozmo Glow extra expression modules.

import type { CozmoGeom, FaceRenderState } from "../../faceDrawing.ts";

export interface CozmoExtraContext {
  ctx: CanvasRenderingContext2D;
  s: FaceRenderState;
  cx: number;
  cy: number;
  minDim: number;
  eyeOffsetX: number;
  eyeW: number;
  eyeH: number;
  lookDx: number;
  lookDy: number;
}

export interface CozmoExtraFace {
  draw: (c: CozmoExtraContext) => void;
  headroom?: boolean;
  bounceY?: (s: FaceRenderState, g: CozmoGeom) => number;
}
