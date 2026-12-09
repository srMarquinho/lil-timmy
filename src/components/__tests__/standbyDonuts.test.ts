import { describe, expect, it } from "vitest";
import { DONUT_CYCLE_SEC, drawStandby } from "../standbyDonuts.ts";

function createMockCtx() {
  const ops: string[] = [];
  const ctx = {
    fillStyle: "",
    strokeStyle: "",
    lineWidth: 1,
    lineCap: "butt",
    lineJoin: "miter",
    shadowColor: "",
    shadowBlur: 0,
    globalAlpha: 1,
    save: () => ops.push("save"),
    restore: () => ops.push("restore"),
    beginPath: () => ops.push("beginPath"),
    closePath: () => ops.push("closePath"),
    moveTo: () => ops.push("moveTo"),
    lineTo: () => ops.push("lineTo"),
    arc: () => ops.push("arc"),
    arcTo: () => ops.push("arcTo"),
    ellipse: () => ops.push("ellipse"),
    bezierCurveTo: () => ops.push("bezierCurveTo"),
    fill: () => ops.push("fill"),
    stroke: () => ops.push("stroke"),
    translate: () => ops.push("translate"),
    rotate: () => ops.push("rotate"),
  };
  return { ctx: ctx as unknown as CanvasRenderingContext2D, ops };
}

describe("standby doughnut-eating animation", () => {
  it("renders every phase of the doughnut cycle across multiple flavours without errors", () => {
    const sampleTimes = [0.2, 1.0, 1.4, 2.2, 2.7, 3.4, 4.0, 5.2, 7.5, DONUT_CYCLE_SEC + 1.5, 25.0];
    for (const t of sampleTimes) {
      for (const blinking of [false, true]) {
        const { ctx, ops } = createMockCtx();
        expect(() =>
          drawStandby(ctx, {
            width: 800,
            height: 450,
            eyeColor: "#50d2ff",
            bgColor: "#121622",
            blinking,
            t,
          })
        ).not.toThrow();
        expect(ops.length).toBeGreaterThan(10);
      }
    }
  });

  it("changes drawing operations between arriving, chomping, chewing, and finished phases", () => {
    const traceAt = (t: number) => {
      const { ctx, ops } = createMockCtx();
      drawStandby(ctx, {
        width: 800,
        height: 450,
        eyeColor: "#50d2ff",
        bgColor: "#121622",
        blinking: false,
        t,
      });
      return ops.join(",");
    };

    const arriving = traceAt(0.3);
    const biteOneChew = traceAt(1.5);
    const finishedHeart = traceAt(4.2);
    const restingPause = traceAt(7.5);

    expect(arriving).not.toBe(biteOneChew);
    expect(biteOneChew).not.toBe(finishedHeart);
    expect(finishedHeart).not.toBe(restingPause);
  });
});
