// Floating mood badges (sweat drop, Zzz, steam puffs & sparkles) shared across face styles.

import type { Expression } from "../../types.ts";
import {
  ANNOYED_ORANGE,
  SURPRISE_CORAL,
  THINK_YELLOW,
} from "../faceDrawing.ts";

export function drawSweatDrop(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  size: number,
  color: string
): void {
  ctx.save();
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.moveTo(x, y - size);
  ctx.bezierCurveTo(x + size * 0.9, y + size * 0.1, x + size * 0.75, y + size, x, y + size);
  ctx.bezierCurveTo(x - size * 0.75, y + size, x - size * 0.9, y + size * 0.1, x, y - size);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

function drawZzz(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  size: number,
  color: string,
  t: number
): void {
  ctx.save();
  ctx.fillStyle = color;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  const letters = ["z", "Z", "Z"];
  for (let i = 0; i < 3; i++) {
    const p = ((t * 0.65 + i * 0.33) % 1);
    const lx = x + i * size * 0.55 + Math.sin(t * 2 + i) * 4;
    const ly = y - p * size * 2.1;
    ctx.globalAlpha = Math.sin(p * Math.PI);
    ctx.font = `bold ${Math.round(size * (0.65 + i * 0.22))}px system-ui, sans-serif`;
    ctx.fillText(letters[i], lx, ly);
  }
  ctx.restore();
}

function drawSteamPuffs(
  ctx: CanvasRenderingContext2D,
  cx: number,
  topY: number,
  eyeOffsetX: number,
  size: number,
  t: number
): void {
  ctx.save();
  for (const side of [-1, 1] as const) {
    for (let i = 0; i < 2; i++) {
      const p = (t * 1.4 + i * 0.5 + (side === 1 ? 0.25 : 0)) % 1;
      const px = cx + side * (eyeOffsetX + i * size * 0.3);
      const py = topY - p * size * 2.0;
      const r = size * (0.38 + p * 0.42);
      ctx.globalAlpha = (1 - p) * 0.85;
      ctx.fillStyle = i === 0 ? SURPRISE_CORAL : ANNOYED_ORANGE;
      ctx.beginPath();
      ctx.arc(px, py, r, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  ctx.restore();
}

export function drawMoodBadges(
  ctx: CanvasRenderingContext2D,
  expression: Expression,
  cx: number,
  cy: number,
  eyeOffsetX: number,
  eyeW: number,
  eyeH: number,
  t: number
): void {
  const badgeX = cx + eyeOffsetX + eyeW * 0.62;
  const badgeY = cy - eyeH * 0.5;
  const fontSize = Math.max(22, Math.round(eyeH * 0.36));

  if (expression === "thinking") {
    ctx.save();
    ctx.fillStyle = THINK_YELLOW;
    ctx.font = `bold ${fontSize}px system-ui, sans-serif`;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText("?", badgeX, badgeY + Math.sin(t * 4) * 6);
    ctx.restore();
  } else if (expression === "surprised") {
    ctx.save();
    ctx.fillStyle = SURPRISE_CORAL;
    ctx.font = `bold ${fontSize}px system-ui, sans-serif`;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText("!", badgeX, badgeY);
    ctx.restore();
  } else if (expression === "annoyed" || expression === "angry") {
    const gx = badgeX + Math.sin(t * 18) * 1.5;
    const gy = badgeY + Math.cos(t * 15) * 1.5;
    const gs = Math.max(8, eyeW * 0.12);
    ctx.save();
    ctx.strokeStyle = expression === "angry" ? SURPRISE_CORAL : ANNOYED_ORANGE;
    ctx.lineWidth = Math.max(2.5, gs * 0.32);
    ctx.lineCap = "round";
    for (const [dx, dy, a0, a1] of [
      [-1, -1, 0.05 * Math.PI, 0.45 * Math.PI],
      [1, -1, 0.55 * Math.PI, 0.95 * Math.PI],
      [1, 1, 1.05 * Math.PI, 1.45 * Math.PI],
      [-1, 1, 1.55 * Math.PI, 1.95 * Math.PI],
    ] as const) {
      ctx.beginPath();
      ctx.arc(gx + dx * gs, gy + dy * gs, gs * 0.65, a0, a1);
      ctx.stroke();
    }
    ctx.restore();
    if (expression === "angry") {
      drawSteamPuffs(ctx, cx, cy - eyeH * 0.65, eyeOffsetX * 0.95, Math.max(12, eyeW * 0.16), t);
    }
  } else if (expression === "sleepy") {
    drawZzz(ctx, badgeX, badgeY, Math.max(18, eyeH * 0.25), THINK_YELLOW, t);
  } else if (expression === "scared") {
    drawSweatDrop(
      ctx,
      badgeX,
      badgeY + Math.sin(t * 9) * 3,
      Math.max(10, eyeW * 0.13),
      "#7be3ff"
    );
  }
}
