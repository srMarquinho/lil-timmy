// Shared render context passed to Cozmo Glow helper modules.

import type { Expression } from "../../../types.ts";
import type { FaceRenderState } from "../../faceDrawing.ts";

export interface CozmoFrame {
  ctx: CanvasRenderingContext2D;
  s: FaceRenderState;
  exp: Expression;
  speaking: boolean;
  cx: number;
  cy: number;
  minDim: number;
  eyeOffsetX: number;
  eyeW: number;
  eyeH: number;
  lookDx: number;
  lookDy: number;
  boomP: number;
  puff: number;
}
