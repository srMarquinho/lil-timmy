import { describe, expect, it } from "vitest";
import { BLEBody, classifyBleError } from "../ble.ts";

describe("classifyBleError", () => {
  it("classifies cancelled, unsupported, and generic BLE failures", () => {
    expect(
      classifyBleError(new DOMException("User cancelled the requestDevice() chooser.", "NotFoundError"))
    ).toBe("cancelled");
    expect(classifyBleError(new DOMException("Aborted", "AbortError"))).toBe("cancelled");
    expect(classifyBleError(new Error("Web Bluetooth not available"))).toBe("unsupported");
    expect(classifyBleError(new Error("GATT Server is disconnected"))).toBe("failed");
    expect(classifyBleError(null)).toBe("failed");
  });
});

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

describe("Front wall bump prevention simulation & BLE notifications", () => {
  it("blocks FWD and fires onBump with distance when a simulated wall is active", async () => {
    let caughtSide: string | null = null;
    let caughtDist: number | undefined;
    const body = new BLEBody({
      onBump: (side, dist) => {
        caughtSide = side;
        caughtDist = dist;
      },
    });
    body.triggerSimBump("front", 11, 2000);
    const outcome = await body.sendCommand("FWD");
    expect(outcome).toBe("bump");
    expect(caughtSide).toBe("front");
    expect(caughtDist).toBe(11);
  });

  it("still allows backing up or stopping when a front wall is simulated", async () => {
    let bumpCount = 0;
    const body = new BLEBody({
      onBump: () => {
        bumpCount++;
      },
    });
    body.triggerSimBump("front", 10, 2000);
    expect(await body.sendCommand("BACK")).toBe("ok");
    expect(await body.sendCommand("STOP")).toBe("ok");
    expect(bumpCount).toBe(0);
  });

  it("parses BUMP:front:<cm> and BUMP:front notifications from the ESP32", () => {
    const events: Array<{ side: string; dist?: number }> = [];
    const body = new BLEBody({
      onBump: (side, dist) => {
        events.push({ side, dist });
      },
    });
    const handle = body as unknown as { _handleNotification: (msg: string) => void };
    handle._handleNotification("BUMP:front:14");
    handle._handleNotification("BUMP:front");
    expect(events).toEqual([
      { side: "front", dist: 14 },
      { side: "front", dist: undefined },
    ]);
  });
});
