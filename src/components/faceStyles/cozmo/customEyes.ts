// Custom per-eye shapes for Cozmo Glow (hearts, stars, spirals, flames, lasers, radar & more!).

import {
  DARK_PUPIL,
  HEART_PINK,
  WHITE,
  drawHeart,
  drawSpiral,
  drawStar,
  roundRectPath,
} from "../../faceDrawing.ts";
import type { CozmoFrame } from "./types.ts";

// Returns true when this eye has a custom shape drawn; false falls back to the standard OLED eye box.
export function drawCozmoCustomEye(
  f: CozmoFrame,
  side: -1 | 1,
  ex: number,
  ey: number
): boolean {
  const { ctx, s, exp, eyeW, eyeH, lookDx } = f;

  switch (exp) {
    case "love": {
      const beat = 1 + Math.pow(Math.max(0, Math.sin(s.t * 3.8)), 6) * 0.14;
      ctx.shadowColor = HEART_PINK;
      drawHeart(ctx, ex, ey, eyeW * 0.6 * beat, HEART_PINK);
      return true;
    }

    case "starry": {
      const pulse = 1 + Math.sin(s.t * 6 + side) * 0.08;
      const outerR = eyeW * 0.62 * pulse;
      ctx.fillStyle = s.eyeColor;
      drawStar(ctx, ex, ey, outerR, outerR * 0.44, 5, Math.sin(s.t * 2) * 0.18);
      ctx.fillStyle = WHITE;
      drawStar(ctx, ex, ey, outerR * 0.42, outerR * 0.18, 5, Math.sin(s.t * 2) * 0.18);
      return true;
    }

    case "dizzy": {
      ctx.strokeStyle = s.eyeColor;
      drawSpiral(
        ctx,
        ex,
        ey,
        eyeW * 0.48,
        side * s.t * 5.5,
        Math.max(4.5, eyeW * 0.085)
      );
      return true;
    }

    case "loading": {
      const lr = eyeW * 0.46;
      const spin = s.t * 5.2 + (side === 1 ? Math.PI : 0);
      ctx.strokeStyle = s.eyeColor;
      ctx.lineWidth = Math.max(6, eyeW * 0.12);
      ctx.lineCap = "round";
      ctx.beginPath();
      ctx.arc(ex, ey, lr, spin, spin + Math.PI * 1.45);
      ctx.stroke();
      ctx.fillStyle = WHITE;
      ctx.beginPath();
      ctx.arc(ex, ey, lr * (0.2 + 0.08 * Math.sin(s.t * 6)), 0, Math.PI * 2);
      ctx.fill();
      return true;
    }

    case "glitch": {
      const gw = eyeW * 1.08;
      const gh = eyeH * 1.05;
      const slices = 5;
      const sliceH = gh / slices;
      for (let k = 0; k < slices; k++) {
        const jitter =
          Math.sin(s.t * 29 + k * 7.3 + side * 3) > 0.05
            ? Math.sin(s.t * 53 + k * 11) * eyeW * 0.26
            : 0;
        ctx.fillStyle = k === 2 && jitter !== 0 ? WHITE : s.eyeColor;
        roundRectPath(
          ctx,
          ex - gw / 2 + jitter,
          ey - gh / 2 + k * sliceH + 1,
          gw,
          sliceH - 2,
          4
        );
        ctx.fill();
      }
      // Flickering digital glitch pixel blocks near the eye
      for (let b = 0; b < 3; b++) {
        const bx = ex + Math.sin(s.t * 37 + b * 9 + side * 5) * (gw * 0.72);
        const by = ey + Math.cos(s.t * 43 + b * 7 + side * 2) * (gh * 0.62);
        const bw = Math.max(8, eyeW * (0.16 + ((b + 1) % 2) * 0.12));
        const bh = Math.max(4, eyeH * 0.07);
        ctx.fillStyle = b === 1 ? WHITE : s.eyeColor;
        ctx.fillRect(bx - bw / 2, by - bh / 2, bw, bh);
      }
      return true;
    }

    case "fire": {
      const fh = eyeH * 1.18;
      const fw = eyeW * 0.96;
      const flicker = Math.sin(s.t * 14 + side * 2) * (eyeW * 0.1);
      ctx.fillStyle = s.eyeColor;
      ctx.beginPath();
      ctx.moveTo(ex, ey - fh * 0.62);
      ctx.bezierCurveTo(
        ex + fw * 0.68 + flicker,
        ey - fh * 0.12,
        ex + fw * 0.56,
        ey + fh * 0.52,
        ex,
        ey + fh * 0.5
      );
      ctx.bezierCurveTo(
        ex - fw * 0.56,
        ey + fh * 0.52,
        ex - fw * 0.68 + flicker,
        ey - fh * 0.12,
        ex,
        ey - fh * 0.62
      );
      ctx.fill();

      ctx.fillStyle = WHITE;
      ctx.beginPath();
      ctx.moveTo(ex - flicker * 0.3, ey - fh * 0.24);
      ctx.bezierCurveTo(
        ex + fw * 0.3,
        ey + fh * 0.04,
        ex + fw * 0.25,
        ey + fh * 0.42,
        ex,
        ey + fh * 0.42
      );
      ctx.bezierCurveTo(
        ex - fw * 0.25,
        ey + fh * 0.42,
        ex - fw * 0.3,
        ey + fh * 0.04,
        ex - flicker * 0.3,
        ey - fh * 0.24
      );
      ctx.fill();
      return true;
    }

    case "alien": {
      ctx.save();
      ctx.translate(ex, ey);
      ctx.rotate(side * -0.34);
      ctx.fillStyle = s.eyeColor;
      ctx.beginPath();
      ctx.ellipse(0, 0, eyeW * 0.62, eyeH * 0.38, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = WHITE;
      ctx.beginPath();
      ctx.ellipse(-eyeW * 0.18, -eyeH * 0.1, eyeW * 0.14, eyeH * 0.08, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
      return true;
    }

    case "cat": {
      // Pointy cat ear perched above each eye
      const earY = ey - eyeH * 0.68;
      ctx.strokeStyle = s.eyeColor;
      ctx.lineWidth = Math.max(4.5, eyeW * 0.08);
      ctx.lineJoin = "round";
      ctx.beginPath();
      ctx.moveTo(ex - side * eyeW * 0.35, earY + eyeH * 0.18);
      ctx.lineTo(ex + side * eyeW * 0.15, earY - eyeH * 0.28);
      ctx.lineTo(ex + side * eyeW * 0.46, earY + eyeH * 0.18);
      ctx.stroke();

      // Almond cat eye with vertical slit pupil
      ctx.fillStyle = s.eyeColor;
      ctx.beginPath();
      ctx.ellipse(ex, ey, eyeW * 0.56, eyeH * 0.48, 0, 0, Math.PI * 2);
      ctx.fill();

      ctx.save();
      ctx.shadowBlur = 0;
      ctx.fillStyle = DARK_PUPIL;
      ctx.beginPath();
      ctx.ellipse(ex + lookDx * 0.4, ey, eyeW * 0.12, eyeH * 0.36, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = WHITE;
      ctx.beginPath();
      ctx.arc(ex - eyeW * 0.14, ey - eyeH * 0.16, eyeW * 0.09, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
      return true;
    }

    case "pirate": {
      if (side === 1) {
        // Dark pirate eyepatch over the right eye
        ctx.fillStyle = DARK_PUPIL;
        ctx.strokeStyle = s.eyeColor;
        ctx.lineWidth = Math.max(5, eyeW * 0.09);
        roundRectPath(ctx, ex - eyeW * 0.58, ey - eyeH * 0.46, eyeW * 1.16, eyeH * 0.92, eyeW * 0.34);
        ctx.fill();
        ctx.stroke();
        return true;
      }
      return false;
    }

    case "nerd": {
      const frameR = eyeW * 0.64;
      ctx.strokeStyle = s.eyeColor;
      ctx.lineWidth = Math.max(5, eyeW * 0.1);
      ctx.beginPath();
      ctx.arc(ex, ey, frameR, 0, Math.PI * 2);
      ctx.stroke();

      ctx.fillStyle = s.eyeColor;
      roundRectPath(ctx, ex - eyeW * 0.36, ey - eyeH * 0.36, eyeW * 0.72, eyeH * 0.72, eyeW * 0.24);
      ctx.fill();
      return true;
    }

    case "laser": {
      const curW = eyeW * 1.12;
      const curH = eyeH * 0.96;
      ctx.fillStyle = s.eyeColor;
      roundRectPath(ctx, ex - curW / 2, ey - curH / 2, curW, curH, curW * 0.34);
      ctx.fill();

      // White-hot laser core
      ctx.fillStyle = WHITE;
      ctx.beginPath();
      ctx.arc(ex, ey, curW * 0.2, 0, Math.PI * 2);
      ctx.fill();

      // Twin glowing beams shooting downward
      const beamW = curW * (0.34 + Math.sin(s.t * 28) * 0.08);
      ctx.fillStyle = s.eyeColor;
      ctx.fillRect(ex - beamW / 2, ey, beamW, s.height - ey);
      ctx.fillStyle = WHITE;
      ctx.fillRect(ex - beamW * 0.22, ey, beamW * 0.44, s.height - ey);
      return true;
    }

    case "dead": {
      const r = eyeW * 0.38;
      const sway = Math.sin(s.t * 2.2) * 0.08;
      ctx.save();
      ctx.translate(ex, ey);
      ctx.rotate(sway);
      ctx.strokeStyle = s.eyeColor;
      ctx.lineWidth = Math.max(7, eyeW * 0.15);
      ctx.lineCap = "round";
      ctx.beginPath();
      ctx.moveTo(-r, -r);
      ctx.lineTo(r, r);
      ctx.moveTo(r, -r);
      ctx.lineTo(-r, r);
      ctx.stroke();
      ctx.restore();
      return true;
    }

    case "money": {
      const pulse = 1 + Math.sin(s.t * 5 + side) * 0.07;
      ctx.save();
      ctx.fillStyle = s.eyeColor;
      ctx.font = `900 ${Math.round(eyeH * 1.15 * pulse)}px system-ui, sans-serif`;
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText("$", ex, ey + eyeH * 0.04);
      ctx.restore();
      return true;
    }

    case "laugh":
    case "crying": {
      // Bouncy > < eyes (shared by laughing & waterfall crying)
      const r = eyeW * 0.4;
      ctx.strokeStyle = s.eyeColor;
      ctx.lineWidth = Math.max(7, eyeW * 0.14);
      ctx.lineCap = "round";
      ctx.lineJoin = "round";
      ctx.beginPath();
      ctx.moveTo(ex + side * r * 0.85, ey - r * 0.65);
      ctx.lineTo(ex - side * r * 0.65, ey);
      ctx.lineTo(ex + side * r * 0.85, ey + r * 0.65);
      ctx.stroke();

      // Twin waterfall tear streams for crying
      if (exp === "crying") {
        const streamW = eyeW * 0.44;
        const startY = ey + r * 0.55;
        const streamH = Math.max(40, s.height - startY);
        ctx.save();
        ctx.fillStyle = s.eyeColor;
        ctx.globalAlpha = 0.72;
        ctx.fillRect(ex - streamW / 2, startY, streamW, streamH);
        ctx.fillStyle = WHITE;
        ctx.globalAlpha = 0.5;
        for (let d = 0; d < 4; d++) {
          const dp = (s.t * 2.4 + d * 0.25 + (side === 1 ? 0.12 : 0)) % 1;
          const dy = startY + dp * streamH;
          ctx.beginPath();
          ctx.arc(ex + Math.sin(d * 3 + side) * streamW * 0.22, dy, Math.max(4, streamW * 0.16), 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.restore();
      }
      return true;
    }

    case "radar": {
      const rr = eyeW * 0.54;
      ctx.strokeStyle = s.eyeColor;
      ctx.lineWidth = Math.max(3.5, eyeW * 0.065);
      ctx.beginPath();
      ctx.arc(ex, ey, rr, 0, Math.PI * 2);
      ctx.stroke();

      ctx.save();
      ctx.globalAlpha = 0.45;
      ctx.lineWidth = Math.max(2, eyeW * 0.035);
      ctx.beginPath();
      ctx.arc(ex, ey, rr * 0.55, 0, Math.PI * 2);
      ctx.moveTo(ex - rr, ey);
      ctx.lineTo(ex + rr, ey);
      ctx.moveTo(ex, ey - rr);
      ctx.lineTo(ex, ey + rr);
      ctx.stroke();
      ctx.restore();

      // Rotating radar sweep + target blip
      const sweep = s.t * 3.2 + (side === 1 ? 0.8 : 0);
      ctx.strokeStyle = WHITE;
      ctx.lineWidth = Math.max(3.5, eyeW * 0.06);
      ctx.lineCap = "round";
      ctx.beginPath();
      ctx.moveTo(ex, ey);
      ctx.lineTo(ex + Math.cos(sweep) * rr * 0.92, ey + Math.sin(sweep) * rr * 0.92);
      ctx.stroke();

      const blipAlpha = 0.35 + 0.65 * Math.abs(Math.sin(s.t * 4 + side));
      ctx.save();
      ctx.globalAlpha = blipAlpha;
      ctx.fillStyle = WHITE;
      ctx.beginPath();
      ctx.arc(ex + side * rr * 0.42, ey - rr * 0.3, Math.max(4, rr * 0.12), 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
      return true;
    }

    case "hypnotized": {
      const maxR = eyeW * 0.58;
      ctx.strokeStyle = s.eyeColor;
      for (let rIdx = 0; rIdx < 3; rIdx++) {
        const rp = (s.t * 1.4 + rIdx * 0.33) % 1;
        ctx.save();
        ctx.globalAlpha = 1 - rp * 0.85;
        ctx.lineWidth = Math.max(4, eyeW * 0.075);
        ctx.beginPath();
        ctx.arc(ex, ey, Math.max(4, rp * maxR), 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
      }
      return true;
    }

    case "superhero": {
      // Domino mask lens with glowing heroic white slit
      const mw = eyeW * 1.32;
      const mh = eyeH * 0.78;
      ctx.fillStyle = s.eyeColor;
      roundRectPath(ctx, ex - mw / 2, ey - mh / 2, mw, mh, mw * 0.28);
      ctx.fill();

      ctx.fillStyle = WHITE;
      ctx.beginPath();
      ctx.moveTo(ex - side * mw * 0.3, ey - mh * 0.06);
      ctx.lineTo(ex + side * mw * 0.34, ey - mh * 0.24);
      ctx.lineTo(ex + side * mw * 0.26, ey + mh * 0.2);
      ctx.lineTo(ex - side * mw * 0.28, ey + mh * 0.14);
      ctx.closePath();
      ctx.fill();
      return true;
    }

    case "detective": {
      if (side === 1) {
        // Enlarged eye inside a glowing magnifying glass!
        const mr = eyeW * 0.68;
        ctx.fillStyle = s.eyeColor;
        ctx.beginPath();
        ctx.arc(ex, ey, mr * 0.74, 0, Math.PI * 2);
        ctx.fill();

        ctx.save();
        ctx.shadowBlur = 0;
        ctx.fillStyle = DARK_PUPIL;
        ctx.beginPath();
        ctx.arc(ex + lookDx * 0.5, ey, mr * 0.32, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = WHITE;
        ctx.beginPath();
        ctx.arc(ex - mr * 0.22, ey - mr * 0.22, mr * 0.14, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();

        // Magnifying glass rim & handle
        ctx.strokeStyle = WHITE;
        ctx.lineWidth = Math.max(5, eyeW * 0.1);
        ctx.beginPath();
        ctx.arc(ex, ey, mr, 0, Math.PI * 2);
        ctx.stroke();
        ctx.lineCap = "round";
        ctx.beginPath();
        ctx.moveTo(ex + mr * 0.72, ey + mr * 0.72);
        ctx.lineTo(ex + mr * 1.32, ey + mr * 1.32);
        ctx.stroke();
        return true;
      }
      return false;
    }

    default:
      return false;
  }
}
