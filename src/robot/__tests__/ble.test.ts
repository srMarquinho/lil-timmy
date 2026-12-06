import { describe, expect, it } from "vitest";
import { BLEBody } from "../ble.ts";

describe("Table-edge cliff safety simulation", () => {
  it("stops movement and fires onCliff when a simulated cliff is active", async () => {
    let caughtSide: string | null = null;
    const body = new BLEBody({
      onCliff: (side) => {
        caughtSide = side;
      },
    });
    body.triggerSimCliff("front_left", 2000);
    const outcome = await body.sendCommand("FWD");
    expect(outcome).toBe("cliff");
    expect(caughtSide).toBe("front_left");
  });
});
