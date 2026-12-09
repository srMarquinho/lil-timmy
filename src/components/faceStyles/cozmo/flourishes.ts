// Extra expression flourishes for Cozmo Glow (cheeks, crown, halo, mind-blown cloud, ramen, tears & more!).

import {
  ANNOYED_ORANGE,
  HEART_PINK,
  SURPRISE_CORAL,
  THINK_YELLOW,
  WHITE,
  drawCheekLightningBolt,
  drawCheekLightningBolts,
  drawStar,
  roundRectPath,
} from "../../faceDrawing.ts";
import { drawSweatDrop } from "../moodBadges.ts";
import type { CozmoFrame } from "./types.ts";

export function drawCozmoFlourishes(f: CozmoFrame): void {
  const { ctx, s, exp, speaking, cx, cy, minDim, eyeOffsetX, eyeW, eyeH, lookDx, lookDy, boomP, puff } = f;

  // Lightning bolt cheek blushes
  switch (exp) {
    case "happy":
    case "love":
    case "shy":
    case "puppy":
    case "cat": {
      drawCheekLightningBolts(
        ctx,
        cx,
        cy + eyeH * 0.48,
        eyeOffsetX + eyeW * 0.52,
        exp === "shy" || exp === "puppy" ? 22 : 18
      );
      break;
    }
    case "wink": {
      drawCheekLightningBolt(ctx, cx + eyeOffsetX + eyeW * 0.52, cy + eyeH * 0.46, 18, 1);
      break;
    }
    default:
      break;
  }

  // Expression-specific props & particle effects
  switch (exp) {
    case "cat": {
      ctx.save();
      ctx.strokeStyle = s.eyeColor;
      ctx.globalAlpha = 0.55;
      ctx.lineWidth = Math.max(3, eyeW * 0.055);
      ctx.lineCap = "round";
      for (const side of [-1, 1] as const) {
        const wx = cx + side * (eyeOffsetX + eyeW * 0.65);
        const wy = cy + eyeH * 0.25;
        for (const row of [-1, 0, 1] as const) {
          ctx.beginPath();
          ctx.moveTo(wx, wy + row * 12);
          ctx.lineTo(wx + side * eyeW * 0.36, wy + row * 18);
          ctx.stroke();
        }
      }
      ctx.restore();
      break;
    }

    case "music": {
      ctx.save();
      ctx.fillStyle = s.eyeColor;
      ctx.font = `bold ${Math.max(24, Math.round(eyeH * 0.36))}px system-ui, sans-serif`;
      ctx.textAlign = "center";
      for (const [side, sym, offset] of [
        [-1, "♪", 0],
        [1, "♫", 0.5],
      ] as const) {
        const p = (s.t * 0.75 + offset) % 1;
        ctx.globalAlpha = Math.sin(p * Math.PI);
        const nx = cx + side * (eyeOffsetX + eyeW * 0.7) + Math.sin(s.t * 4 + offset) * 8;
        const ny = cy - eyeH * 0.2 - p * eyeH * 0.75;
        ctx.fillText(sym, nx, ny);
      }
      ctx.restore();
      break;
    }

    case "party": {
      const colors = [s.eyeColor, THINK_YELLOW, HEART_PINK, SURPRISE_CORAL, WHITE];
      ctx.save();
      for (let i = 0; i < 8; i++) {
        const p = (s.t * 0.9 + i * 0.13) % 1;
        const angle = -Math.PI + (i / 7) * Math.PI;
        const dist = eyeOffsetX * (0.4 + p * 1.15);
        const px = cx + Math.cos(angle) * dist;
        const py = cy - eyeH * 0.35 + Math.sin(angle) * dist * 0.75 + p * 22;
        ctx.globalAlpha = 1 - p;
        ctx.fillStyle = colors[i % colors.length];
        ctx.beginPath();
        ctx.arc(px, py, Math.max(4, eyeW * 0.08), 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
      break;
    }

    case "mind_blown": {
      const baseX = cx + lookDx * 0.5;
      const baseY = cy - eyeH * 0.52;
      const cloudH = Math.min(cy - minDim * 0.12, eyeH * 1.55) * puff;
      const capY = baseY - cloudH * 0.82;
      const capW = eyeW * 1.55 * puff;

      ctx.save();

      // Shocked open "O" mouth right below his eyes when not speaking
      if (!speaking) {
        ctx.strokeStyle = s.eyeColor;
        ctx.lineWidth = Math.max(5, eyeW * 0.09);
        ctx.beginPath();
        ctx.ellipse(
          cx + lookDx,
          cy + eyeH * 0.78 + lookDy,
          eyeW * 0.18,
          eyeH * 0.16,
          0,
          0,
          Math.PI * 2
        );
        ctx.stroke();
      }

      // 1. Double expanding shockwave rings
      for (let ring = 0; ring < 2; ring++) {
        const rp = (boomP + ring * 0.45) % 1;
        ctx.save();
        ctx.strokeStyle = ring === 0 ? s.eyeColor : THINK_YELLOW;
        ctx.shadowColor = ctx.strokeStyle;
        ctx.globalAlpha = (1 - rp) * 0.85;
        ctx.lineWidth = Math.max(3, eyeW * 0.07 * (1 - rp * 0.5));
        ctx.beginPath();
        ctx.ellipse(
          baseX,
          capY,
          eyeW * (0.55 + rp * 2.1),
          eyeH * (0.28 + rp * 0.95),
          0,
          0,
          Math.PI * 2
        );
        ctx.stroke();
        ctx.restore();
      }

      // 2. Jagged starburst flash right at the eruption point
      ctx.save();
      ctx.fillStyle = THINK_YELLOW;
      ctx.shadowColor = THINK_YELLOW;
      drawStar(ctx, baseX, baseY, eyeW * 0.65 * puff, eyeW * 0.28 * puff, 12, s.t * 1.8);
      ctx.fillStyle = WHITE;
      drawStar(ctx, baseX, baseY, eyeW * 0.36 * puff, eyeW * 0.14 * puff, 12, -s.t * 1.8);
      ctx.restore();

      // 3. Rising glowing blast stem column
      const stemW = eyeW * 0.52 * puff;
      ctx.save();
      ctx.fillStyle = ANNOYED_ORANGE;
      ctx.shadowColor = SURPRISE_CORAL;
      ctx.beginPath();
      ctx.moveTo(baseX - stemW * 0.75, baseY);
      ctx.quadraticCurveTo(baseX - stemW * 0.25, baseY - cloudH * 0.45, baseX - stemW * 0.48, capY);
      ctx.lineTo(baseX + stemW * 0.48, capY);
      ctx.quadraticCurveTo(baseX + stemW * 0.25, baseY - cloudH * 0.45, baseX + stemW * 0.75, baseY);
      ctx.closePath();
      ctx.fill();

      ctx.fillStyle = THINK_YELLOW;
      roundRectPath(ctx, baseX - stemW * 0.22, capY, stemW * 0.44, baseY - capY, stemW * 0.2);
      ctx.fill();
      ctx.restore();

      // 4. Billowing mushroom cloud cap (layered puffs!)
      const lobes: Array<[number, number, number, string]> = [
        [-capW * 0.62, capY + eyeH * 0.08, eyeW * 0.52 * puff, SURPRISE_CORAL],
        [capW * 0.62, capY + eyeH * 0.08, eyeW * 0.52 * puff, SURPRISE_CORAL],
        [-capW * 0.3, capY - eyeH * 0.12, eyeW * 0.58 * puff, ANNOYED_ORANGE],
        [capW * 0.3, capY - eyeH * 0.12, eyeW * 0.58 * puff, ANNOYED_ORANGE],
        [0, capY - eyeH * 0.22, eyeW * 0.66 * puff, THINK_YELLOW],
        [-capW * 0.28, capY + eyeH * 0.02, eyeW * 0.36 * puff, s.eyeColor],
        [capW * 0.28, capY + eyeH * 0.02, eyeW * 0.36 * puff, s.eyeColor],
        [0, capY - eyeH * 0.05, eyeW * 0.42 * puff, WHITE],
      ];
      for (const [lx, ly, lr, color] of lobes) {
        ctx.fillStyle = color;
        ctx.shadowColor = color;
        ctx.beginPath();
        ctx.arc(baseX + lx, ly, Math.max(4, lr), 0, Math.PI * 2);
        ctx.fill();
      }

      // 5. Flying stars & spark debris blasting outward in an arc
      const sparkColors = [THINK_YELLOW, SURPRISE_CORAL, s.eyeColor, WHITE];
      for (let i = 0; i < 10; i++) {
        const sp = (boomP + i * 0.09) % 1;
        const sideAngle = -Math.PI * 0.92 + (i / 9) * (Math.PI * 0.84);
        const speed = eyeW * (1.5 + (i % 3) * 0.55);
        const sx = baseX + Math.cos(sideAngle) * speed * sp;
        const sy = capY + Math.sin(sideAngle) * speed * 0.72 * sp + sp * sp * eyeH * 0.42;
        const sr = Math.max(4, eyeW * (0.14 - sp * 0.06));
        const color = sparkColors[i % sparkColors.length];

        ctx.save();
        ctx.globalAlpha = Math.max(0, 1 - sp * 0.9);
        ctx.fillStyle = color;
        ctx.shadowColor = color;
        if (i % 2 === 0) {
          drawStar(ctx, sx, sy, sr, sr * 0.32, 4, s.t * 4 + i);
        } else {
          ctx.beginPath();
          ctx.arc(sx, sy, sr * 0.55, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.restore();
      }

      ctx.restore();
      break;
    }

    case "king": {
      const cw = eyeW * 1.45;
      const ch = eyeH * 0.68;
      const crownY = cy - eyeH * 0.72 + Math.sin(s.t * 2.5) * 4;
      ctx.save();
      ctx.fillStyle = THINK_YELLOW;
      ctx.shadowColor = THINK_YELLOW;
      ctx.beginPath();
      ctx.moveTo(cx - cw * 0.5, crownY);
      ctx.lineTo(cx - cw * 0.55, crownY - ch * 0.85);
      ctx.lineTo(cx - cw * 0.22, crownY - ch * 0.42);
      ctx.lineTo(cx, crownY - ch);
      ctx.lineTo(cx + cw * 0.22, crownY - ch * 0.42);
      ctx.lineTo(cx + cw * 0.55, crownY - ch * 0.85);
      ctx.lineTo(cx + cw * 0.5, crownY);
      ctx.closePath();
      ctx.fill();
      // Glowing jewels
      for (const [jx, col] of [
        [-cw * 0.28, s.eyeColor],
        [0, HEART_PINK],
        [cw * 0.28, s.eyeColor],
      ] as const) {
        ctx.fillStyle = col;
        ctx.beginPath();
        ctx.arc(cx + jx, crownY - ch * 0.22, Math.max(5, eyeW * 0.08), 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
      break;
    }

    case "angel": {
      const haloY = cy - eyeH * 0.88 + Math.sin(s.t * 2.6) * 5;
      ctx.save();
      ctx.strokeStyle = THINK_YELLOW;
      ctx.shadowColor = THINK_YELLOW;
      ctx.lineWidth = Math.max(6, eyeW * 0.11);
      ctx.beginPath();
      ctx.ellipse(cx, haloY, eyeW * 0.82, eyeH * 0.22, 0, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
      break;
    }

    case "devil": {
      ctx.save();
      ctx.fillStyle = SURPRISE_CORAL;
      ctx.shadowColor = SURPRISE_CORAL;
      for (const side of [-1, 1] as const) {
        const hx = cx + side * eyeOffsetX;
        const hy = cy - eyeH * 0.58;
        ctx.beginPath();
        ctx.moveTo(hx - eyeW * 0.22, hy);
        ctx.quadraticCurveTo(hx + side * eyeW * 0.18, hy - eyeH * 0.65, hx + side * eyeW * 0.45, hy - eyeH * 0.72);
        ctx.quadraticCurveTo(hx + side * eyeW * 0.3, hy - eyeH * 0.18, hx + eyeW * 0.22, hy);
        ctx.closePath();
        ctx.fill();
      }
      if (!speaking) {
        ctx.strokeStyle = s.eyeColor;
        ctx.lineWidth = Math.max(5, eyeW * 0.085);
        ctx.lineCap = "round";
        ctx.beginPath();
        ctx.arc(cx, cy + eyeH * 0.66, eyeW * 0.45, 0.18 * Math.PI, 0.82 * Math.PI);
        ctx.stroke();
      }
      ctx.restore();
      break;
    }

    case "vampire": {
      if (!speaking) {
        const my = cy + eyeH * 0.68;
        const mw = eyeW * 0.95;
        ctx.save();
        ctx.strokeStyle = s.eyeColor;
        ctx.lineWidth = Math.max(5, eyeW * 0.085);
        ctx.lineCap = "round";
        ctx.beginPath();
        ctx.arc(cx, my - mw * 0.18, mw * 0.48, 0.15 * Math.PI, 0.85 * Math.PI);
        ctx.stroke();
        // Pointy white vampire fangs
        ctx.fillStyle = WHITE;
        for (const side of [-1, 1] as const) {
          const fx = cx + side * mw * 0.24;
          const fy = my + mw * 0.22;
          ctx.beginPath();
          ctx.moveTo(fx - 7, fy);
          ctx.lineTo(fx + 7, fy);
          ctx.lineTo(fx, fy + Math.max(14, eyeH * 0.24));
          ctx.closePath();
          ctx.fill();
        }
        ctx.restore();
      }
      break;
    }

    case "gamer": {
      const archR = eyeOffsetX + eyeW * 0.76;
      ctx.save();
      ctx.strokeStyle = s.eyeColor;
      ctx.lineWidth = Math.max(7, eyeW * 0.13);
      ctx.lineCap = "round";
      ctx.beginPath();
      ctx.arc(cx, cy, archR, Math.PI * 1.04, Math.PI * 1.96);
      ctx.stroke();
      ctx.fillStyle = s.eyeColor;
      for (const side of [-1, 1] as const) {
        roundRectPath(
          ctx,
          cx + side * archR - eyeW * 0.2,
          cy - eyeH * 0.34,
          eyeW * 0.4,
          eyeH * 0.72,
          eyeW * 0.16
        );
        ctx.fill();
      }
      ctx.restore();
      break;
    }

    case "superhero": {
      // Connecting mask bridge + animated speed lines
      ctx.save();
      ctx.fillStyle = s.eyeColor;
      roundRectPath(ctx, cx - eyeOffsetX * 0.5, cy - eyeH * 0.18, eyeOffsetX, eyeH * 0.28, 8);
      ctx.fill();
      ctx.strokeStyle = WHITE;
      ctx.globalAlpha = 0.45;
      ctx.lineWidth = 3;
      for (let i = 0; i < 4; i++) {
        const sp = (s.t * 1.9 + i * 0.25) % 1;
        const sy = cy - eyeH * 0.7 + i * eyeH * 0.48;
        const sx = s.width * (1.1 - sp * 1.3);
        ctx.beginPath();
        ctx.moveTo(sx, sy);
        ctx.lineTo(sx + eyeW * 0.85, sy);
        ctx.stroke();
      }
      ctx.restore();
      break;
    }

    case "ghost": {
      const gw = eyeOffsetX * 2 + eyeW * 1.5;
      const gh = eyeH * 1.75;
      const gx = cx - gw / 2;
      const gy = cy - gh * 0.48;
      ctx.save();
      ctx.strokeStyle = s.eyeColor;
      ctx.lineWidth = Math.max(4, eyeW * 0.075);
      ctx.beginPath();
      ctx.arc(cx, gy + gw * 0.35, gw * 0.5, Math.PI, 0);
      ctx.lineTo(gx + gw, gy + gh * 0.85);
      for (let i = 4; i >= 0; i--) {
        const wx = gx + (i / 4) * gw;
        const wy = gy + gh * 0.85 + (i % 2 === 0 ? 12 : -10);
        ctx.lineTo(wx, wy);
      }
      ctx.closePath();
      ctx.stroke();
      ctx.globalAlpha = 0.12;
      ctx.fillStyle = s.eyeColor;
      ctx.fill();
      ctx.restore();
      break;
    }

    case "frozen": {
      ctx.save();
      ctx.fillStyle = WHITE;
      for (let i = 0; i < 8; i++) {
        const fp = (s.t * 0.55 + i * 0.14) % 1;
        const fx = ((i * 113 + Math.sin(s.t * 2 + i) * 24) % Math.max(100, s.width));
        const fy = fp * s.height;
        ctx.globalAlpha = Math.sin(fp * Math.PI) * 0.8;
        drawStar(ctx, fx, fy, 7, 2.5, 6, s.t + i);
      }
      ctx.restore();
      break;
    }

    case "hungry": {
      if (!speaking) {
        // Cute glowing ramen bowl with chopsticks and rising steam!
        const bw = eyeW * 1.35;
        const bh = eyeH * 0.54;
        const by = cy + eyeH * 0.72;
        ctx.save();
        ctx.fillStyle = s.eyeColor;
        ctx.beginPath();
        ctx.arc(cx, by, bw * 0.5, 0, Math.PI);
        ctx.closePath();
        ctx.fill();

        // Rim + chopsticks
        ctx.strokeStyle = WHITE;
        ctx.lineWidth = 4;
        ctx.lineCap = "round";
        ctx.beginPath();
        ctx.moveTo(cx - bw * 0.52, by);
        ctx.lineTo(cx + bw * 0.52, by);
        ctx.moveTo(cx + bw * 0.1, by - 4);
        ctx.lineTo(cx + bw * 0.65, by - bh * 0.55);
        ctx.moveTo(cx - bw * 0.05, by - 4);
        ctx.lineTo(cx + bw * 0.58, by - bh * 0.35);
        ctx.stroke();

        // Wavy rising steam
        ctx.strokeStyle = THINK_YELLOW;
        ctx.lineWidth = 3;
        for (const sx of [-bw * 0.22, 0, bw * 0.22]) {
          const sp = (s.t * 1.2 + sx * 0.01) % 1;
          ctx.globalAlpha = Math.sin(sp * Math.PI);
          ctx.beginPath();
          ctx.moveTo(cx + sx, by - 6 - sp * 18);
          ctx.quadraticCurveTo(cx + sx + 6, by - 14 - sp * 18, cx + sx, by - 24 - sp * 18);
          ctx.stroke();
        }
        ctx.restore();
      }
      break;
    }

    case "lightning": {
      ctx.save();
      ctx.strokeStyle = WHITE;
      ctx.shadowColor = s.eyeColor;
      ctx.lineWidth = Math.max(4, eyeW * 0.075);
      ctx.lineJoin = "round";
      ctx.lineCap = "round";
      // Crackling lightning arc between the eyes
      const j1 = Math.sin(s.t * 35) * 14;
      const j2 = Math.cos(s.t * 42) * 14;
      ctx.beginPath();
      ctx.moveTo(cx - eyeOffsetX * 0.45, cy);
      ctx.lineTo(cx - eyeOffsetX * 0.15, cy - 12 + j1);
      ctx.lineTo(cx + eyeOffsetX * 0.15, cy + 12 + j2);
      ctx.lineTo(cx + eyeOffsetX * 0.45, cy);
      ctx.stroke();
      ctx.restore();
      break;
    }

    case "sad": {
      const dropP = (s.t * 0.85) % 1;
      drawSweatDrop(
        ctx,
        cx - eyeOffsetX - eyeW * 0.3,
        cy + eyeH * 0.4 + dropP * eyeH * 0.45,
        Math.max(8, eyeW * 0.12),
        s.eyeColor
      );
      break;
    }

    case "laugh": {
      for (const side of [-1, 1] as const) {
        const pop = (s.t * 1.8) % 1;
        drawSweatDrop(
          ctx,
          cx + side * (eyeOffsetX + eyeW * 0.58 + pop * eyeW * 0.2),
          cy + eyeH * 0.15 - pop * eyeH * 0.18,
          Math.max(7, eyeW * 0.1),
          s.eyeColor
        );
      }
      break;
    }

    case "excited":
    case "starry":
    case "money": {
      ctx.fillStyle = WHITE;
      for (const [sx, sy, phase] of [
        [cx - eyeOffsetX - eyeW * 0.72, cy - eyeH * 0.52, 0],
        [cx + eyeOffsetX + eyeW * 0.74, cy - eyeH * 0.48, 1.6],
        [cx, cy - eyeH * 0.65, 3.1],
      ] as const) {
        const r = Math.max(5, eyeW * 0.13) * (0.45 + 0.55 * Math.abs(Math.sin(s.t * 4 + phase)));
        drawStar(ctx, sx, sy, r, r * 0.28, 4, s.t * 0.8 + phase);
      }
      break;
    }

    default:
      break;
  }
}
