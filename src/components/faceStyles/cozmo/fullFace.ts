// Full-face Cozmo Glow expressions (cool sunglasses, battery meter) and pre-eye accessories.

import {
  DARK_PUPIL,
  SURPRISE_CORAL,
  WHITE,
  drawStar,
  roundRectPath,
} from "../../faceDrawing.ts";
import type { CozmoFrame } from "./types.ts";

// Returns true when the expression draws its own full-face art instead of two separate eyes.
export function drawCozmoFullFace(f: CozmoFrame): boolean {
  const { ctx, s, exp, cx, cy, eyeOffsetX, eyeW, eyeH } = f;

  switch (exp) {
    case "cool": {
      const lensW = eyeW * 1.28;
      const lensH = eyeH * 0.78;
      const lensY = cy - lensH * 0.48;
      const bridgeH = Math.max(6, eyeH * 0.1);

      ctx.fillStyle = s.eyeColor;
      // Sleek bridge + ear stems
      roundRectPath(ctx, cx - eyeOffsetX * 0.5, lensY + lensH * 0.16, eyeOffsetX, bridgeH, bridgeH / 2);
      ctx.fill();
      for (const side of [-1, 1] as const) {
        const lx = cx + side * eyeOffsetX - lensW / 2;
        roundRectPath(ctx, lx, lensY, lensW, lensH, lensW * 0.24);
        ctx.fill();

        // Dark tinted glass core
        ctx.save();
        ctx.shadowBlur = 0;
        ctx.fillStyle = DARK_PUPIL;
        roundRectPath(
          ctx,
          lx + lensW * 0.07,
          lensY + lensH * 0.09,
          lensW * 0.86,
          lensH * 0.82,
          lensW * 0.18
        );
        ctx.fill();
        ctx.clip();

        // Animated diagonal white shine sweep
        const sweep = ((s.t * 0.7) % 1.8) - 0.4;
        const sx = lx + sweep * lensW;
        ctx.fillStyle = "rgba(255, 255, 255, 0.35)";
        ctx.beginPath();
        ctx.moveTo(sx, lensY);
        ctx.lineTo(sx + lensW * 0.22, lensY);
        ctx.lineTo(sx - lensW * 0.08, lensY + lensH);
        ctx.lineTo(sx - lensW * 0.3, lensY + lensH);
        ctx.closePath();
        ctx.fill();
        ctx.restore();
      }

      // Little confident cool glint
      ctx.fillStyle = WHITE;
      drawStar(
        ctx,
        cx + eyeOffsetX + lensW * 0.48,
        lensY - lensH * 0.06,
        eyeW * 0.16,
        eyeW * 0.04,
        4,
        s.t * 1.2
      );
      return true;
    }

    case "battery_low": {
      // Centered glowing low-battery meter
      const bw = Math.min(s.width * 0.56, eyeW * 2.5);
      const bh = eyeH * 1.02;
      const bx = cx - bw / 2;
      const by = cy - bh / 2;
      const strokeW = Math.max(5, eyeW * 0.09);

      ctx.strokeStyle = s.eyeColor;
      ctx.lineWidth = strokeW;
      roundRectPath(ctx, bx, by, bw, bh, bh * 0.22);
      ctx.stroke();

      // Terminal nub on the right
      ctx.fillStyle = s.eyeColor;
      roundRectPath(ctx, bx + bw + strokeW * 0.4, cy - bh * 0.22, strokeW * 1.35, bh * 0.44, 4);
      ctx.fill();

      // Blinking single coral low-battery bar inside
      if (Math.sin(s.t * 5) > -0.25) {
        ctx.save();
        ctx.fillStyle = SURPRISE_CORAL;
        ctx.shadowColor = SURPRISE_CORAL;
        const pad = strokeW * 1.45;
        roundRectPath(ctx, bx + pad, by + pad, bw * 0.22, bh - pad * 2, bh * 0.1);
        ctx.fill();
        ctx.restore();
      }
      return true;
    }

    default:
      return false;
  }
}

// Draws face accessories that sit behind the eyes (headband, glasses bridge, eyepatch strap).
export function drawCozmoPreEyeAccessories(f: CozmoFrame): void {
  const { ctx, s, exp, cx, cy, eyeOffsetX, eyeW, eyeH } = f;

  switch (exp) {
    case "ninja": {
      const bandY = cy - eyeH * 0.72;
      const bandH = Math.max(12, eyeH * 0.22);
      ctx.fillStyle = s.eyeColor;
      roundRectPath(
        ctx,
        cx - eyeOffsetX - eyeW * 0.72,
        bandY,
        (eyeOffsetX + eyeW * 0.72) * 2,
        bandH,
        bandH / 2
      );
      ctx.fill();

      // Center headband metal plate
      ctx.save();
      ctx.fillStyle = DARK_PUPIL;
      roundRectPath(ctx, cx - eyeW * 0.42, bandY - bandH * 0.22, eyeW * 0.84, bandH * 1.44, 6);
      ctx.fill();
      ctx.strokeStyle = WHITE;
      ctx.lineWidth = 2;
      ctx.stroke();
      ctx.restore();

      // Fluttering headband ribbons on the right
      const wave = Math.sin(s.t * 6) * 8;
      ctx.strokeStyle = s.eyeColor;
      ctx.lineWidth = Math.max(5, bandH * 0.45);
      ctx.lineCap = "round";
      for (const offset of [0, 12] as const) {
        ctx.beginPath();
        ctx.moveTo(cx + eyeOffsetX + eyeW * 0.68, bandY + bandH * 0.5);
        ctx.quadraticCurveTo(
          cx + eyeOffsetX + eyeW * 1.05,
          bandY + offset + wave * 0.6,
          cx + eyeOffsetX + eyeW * 1.28,
          bandY + offset + 12 + wave
        );
        ctx.stroke();
      }
      break;
    }

    case "nerd": {
      ctx.strokeStyle = s.eyeColor;
      ctx.lineWidth = Math.max(5, eyeW * 0.1);
      ctx.beginPath();
      ctx.arc(cx, cy - eyeH * 0.05, eyeOffsetX * 0.36, 1.15 * Math.PI, 1.85 * Math.PI);
      ctx.stroke();
      break;
    }

    case "pirate": {
      ctx.save();
      ctx.strokeStyle = s.eyeColor;
      ctx.globalAlpha = 0.7;
      ctx.lineWidth = Math.max(5, eyeW * 0.1);
      ctx.lineCap = "round";
      ctx.beginPath();
      ctx.moveTo(cx - eyeOffsetX - eyeW * 0.85, cy - eyeH * 0.9);
      ctx.lineTo(cx + eyeOffsetX + eyeW * 0.85, cy + eyeH * 0.48);
      ctx.stroke();
      ctx.restore();
      break;
    }

    default:
      break;
  }
}
