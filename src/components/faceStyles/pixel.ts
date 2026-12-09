// Pixel Arcade: glowing 24x14 LED dot-matrix face

import {
  HEART_PINK,
  SURPRISE_CORAL,
  THINK_YELLOW,
  WHITE,
  roundRectPath,
  type FaceRenderState,
} from "../faceDrawing.ts";

export function drawPixel(ctx: CanvasRenderingContext2D, s: FaceRenderState): void {
  const cols = 24;
  const rows = 14;
  const padX = s.width * 0.08;
  const padY = s.height * 0.08;
  const cell = Math.min((s.width - padX * 2) / cols, (s.height - padY * 2) / rows);
  const ox = (s.width - cols * cell) / 2;
  const oy = (s.height - rows * cell) / 2;
  const dot = cell * 0.74;

  const lit = new Map<string, string>();
  const set = (x: number, y: number, color = s.eyeColor) => {
    if (x >= 0 && x < cols && y >= 0 && y < rows) lit.set(`${x},${y}`, color);
  };
  const rect = (x0: number, y0: number, rw: number, rh: number, color = s.eyeColor) => {
    for (let yy = y0; yy < y0 + rh; yy++) {
      for (let xx = x0; xx < x0 + rw; xx++) set(xx, yy, color);
    }
  };

  const speaking = s.isSpeaking || s.expression === "talking";
  const lookShift = Math.round(Math.sin(s.t * 1.1) * 0.6);

  for (const baseX of [4, 15]) {
    if (s.expression === "love") {
      const heart = [
        [1, 0], [3, 0],
        [0, 1], [1, 1], [2, 1], [3, 1], [4, 1],
        [0, 2], [1, 2], [2, 2], [3, 2], [4, 2],
        [1, 3], [2, 3], [3, 3],
        [2, 4],
      ];
      for (const [dx, dy] of heart) set(baseX + dx, 3 + dy, HEART_PINK);
    } else if (s.blinking || s.expression === "sleepy") {
      rect(baseX, 6, 5, 1);
    } else if (s.expression === "happy") {
      set(baseX + 2, 4);
      set(baseX + 1, 5);
      set(baseX + 3, 5);
      set(baseX, 6);
      set(baseX + 4, 6);
    } else if (s.expression === "excited" || s.expression === "surprised") {
      rect(baseX, 3, 5, 5);
      set(baseX + 1 + lookShift, 5, WHITE);
    } else if (s.expression === "annoyed") {
      const isLeft = baseX < 12;
      rect(baseX, 5, 5, 3);
      if (isLeft) {
        set(baseX + 3, 4);
        lit.delete(`${baseX + 4},5`);
      } else {
        set(baseX + 1, 4);
        lit.delete(`${baseX},5`);
      }
    } else if (s.expression === "sad") {
      const isLeft = baseX < 12;
      rect(baseX, 5, 5, 3);
      if (isLeft) {
        set(baseX + 1, 4);
        lit.delete(`${baseX},5`);
      } else {
        set(baseX + 3, 4);
        lit.delete(`${baseX + 4},5`);
      }
    } else {
      rect(baseX, 4, 5, 4);
      lit.delete(`${baseX},4`);
      lit.delete(`${baseX + 4},4`);
      lit.delete(`${baseX},7`);
      lit.delete(`${baseX + 4},7`);
      set(baseX + 1 + Math.max(0, lookShift), 5, WHITE);
    }
  }

  if (["happy", "excited", "love"].includes(s.expression)) {
    // Left & right pixel lightning bolt cheeks
    set(3, 7, THINK_YELLOW);
    set(2, 8, THINK_YELLOW);
    set(3, 8, THINK_YELLOW);
    set(2, 9, THINK_YELLOW);
    set(20, 7, THINK_YELLOW);
    set(20, 8, THINK_YELLOW);
    set(21, 8, THINK_YELLOW);
    set(21, 9, THINK_YELLOW);
  }

  if (speaking) {
    if (Math.sin(s.t * 14) > 0) {
      rect(9, 10, 6, 1);
      set(9, 11);
      set(14, 11);
      rect(10, 12, 4, 1);
    } else {
      rect(9, 11, 6, 1);
    }
  } else if (["happy", "excited", "love"].includes(s.expression)) {
    set(8, 10);
    set(15, 10);
    rect(9, 11, 6, 1);
    if (s.expression === "excited") rect(10, 12, 4, 1);
  } else if (s.expression === "annoyed" || s.expression === "sad") {
    rect(10, 10, 4, 1);
    set(9, 11);
    set(14, 11);
  } else if (s.expression === "surprised") {
    rect(11, 10, 2, 1);
    set(10, 11);
    set(13, 11);
    rect(11, 12, 2, 1);
  } else if (s.expression === "sleepy") {
    rect(10, 11, 4, 1);
  } else if (s.expression === "thinking") {
    rect(9, 11, 3, 1);
    rect(12, 10, 3, 1);
    set(21, 1, THINK_YELLOW);
    set(22, 1, THINK_YELLOW);
    set(22, 2, THINK_YELLOW);
    set(21, 3, THINK_YELLOW);
    set(21, 5, THINK_YELLOW);
  } else {
    set(9, 10);
    set(14, 10);
    rect(10, 11, 4, 1);
  }

  if (s.expression === "surprised") {
    set(21, 1, SURPRISE_CORAL);
    set(21, 2, SURPRISE_CORAL);
    set(21, 3, SURPRISE_CORAL);
    set(21, 5, SURPRISE_CORAL);
  }

  for (let y = 0; y < rows; y++) {
    for (let x = 0; x < cols; x++) {
      const c = lit.get(`${x},${y}`);
      const px = ox + x * cell + (cell - dot) / 2;
      const py = oy + y * cell + (cell - dot) / 2;
      ctx.save();
      if (c) {
        ctx.fillStyle = c;
        ctx.shadowColor = c;
        ctx.shadowBlur = cell * 0.45;
      } else {
        ctx.fillStyle = s.eyeColor;
        ctx.globalAlpha = 0.08;
      }
      roundRectPath(ctx, px, py, dot, dot, dot * 0.2);
      ctx.fill();
      ctx.restore();
    }
  }
}
