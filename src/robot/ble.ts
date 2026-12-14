// Web Bluetooth (BLE) link to the ESP32 robot body — with built-in Simulation mode!
// IMPORTANT: Keep these UUIDs 100% identical to firmware/robot_body/robot_body.ino!

import type { BleMoveCommand, TouchSpot } from "../types.ts";

export const BLE_DEVICE_NAME = "HomemadeRobot";
export const SERVICE_UUID = "19b10000-e8f2-537e-4f6c-d104768a1214";
export const CMD_CHAR_UUID = "19b10001-e8f2-537e-4f6c-d104768a1214";
export const EVT_CHAR_UUID = "19b10002-e8f2-537e-4f6c-d104768a1214";

export type BleErrorKind = "cancelled" | "unsupported" | "failed";

/** Classify a Web Bluetooth error so the UI can show a kid-friendly message instead of raw browser text. */
export function classifyBleError(err: unknown): BleErrorKind {
  if (!err || typeof err !== "object") return "failed";
  const name = "name" in err ? String((err as { name?: unknown }).name ?? "") : "";
  const message = "message" in err ? String((err as { message?: unknown }).message ?? "") : "";
  const lowerMsg = message.toLowerCase();

  if (name === "BleUnsupportedError" || lowerMsg.includes("web bluetooth not available")) {
    return "unsupported";
  }
  // Chrome throws NotFoundError ("User cancelled the requestDevice() chooser.") when the picker is closed.
  if (
    name === "NotFoundError" ||
    name === "AbortError" ||
    lowerMsg.includes("cancel") ||
    lowerMsg.includes("chooser")
  ) {
    return "cancelled";
  }
  return "failed";
}

interface BleCharacteristicLike {
  value?: DataView;
  writeValue(value: BufferSource): Promise<void>;
  startNotifications(): Promise<BleCharacteristicLike>;
  addEventListener(type: string, listener: (ev: Event) => void): void;
}

interface BleDeviceLike {
  gatt?: {
    connected: boolean;
    connect(): Promise<{
      getPrimaryService(uuid: string): Promise<{
        getCharacteristic(uuid: string): Promise<BleCharacteristicLike>;
      }>;
    }>;
    disconnect(): void;
  };
  addEventListener(type: string, listener: () => void): void;
}

export interface BLEBodyCallbacks {
  onCliff?: (side: string) => void;
  onBump?: (side: string, distanceCm?: number) => void;
  onTouch?: (spot: TouchSpot) => void;
  onStatusChange?: (connected: boolean) => void;
}

export class BLEBody {
  private onCliff?: (side: string) => void;
  private onBump?: (side: string, distanceCm?: number) => void;
  private onTouch?: (spot: TouchSpot) => void;
  private onStatusChange?: (connected: boolean) => void;

  private device: BleDeviceLike | null = null;
  private cmdChar: BleCharacteristicLike | null = null;
  private evtChar: BleCharacteristicLike | null = null;
  public connected = false;

  private simCliffSide: string | null = null;
  private simCliffUntil = 0;
  private simBumpSide: string | null = null;
  private simBumpDistCm: number | undefined = undefined;
  private simBumpUntil = 0;

  constructor(callbacks: BLEBodyCallbacks = {}) {
    this.onCliff = callbacks.onCliff;
    this.onBump = callbacks.onBump;
    this.onTouch = callbacks.onTouch;
    this.onStatusChange = callbacks.onStatusChange;
  }

  get mode(): "BLE" | "SIM" {
    return this.connected ? "BLE" : "SIM";
  }

  triggerSimCliff(side = "front_both", durationMs = 2000): void {
    this.simCliffSide = side;
    this.simCliffUntil = Date.now() + durationMs;
  }

  clearSimCliff(): void {
    this.simCliffSide = null;
    this.simCliffUntil = 0;
  }

  isSimCliffActive(): boolean {
    if (!this.simCliffSide) return false;
    if (Date.now() > this.simCliffUntil) {
      this.clearSimCliff();
      return false;
    }
    return true;
  }

  triggerSimBump(side = "front", distanceCm = 12, durationMs = 2000): void {
    this.simBumpSide = side;
    this.simBumpDistCm = distanceCm;
    this.simBumpUntil = Date.now() + durationMs;
  }

  clearSimBump(): void {
    this.simBumpSide = null;
    this.simBumpDistCm = undefined;
    this.simBumpUntil = 0;
  }

  isSimBumpActive(): boolean {
    if (!this.simBumpSide) return false;
    if (Date.now() > this.simBumpUntil) {
      this.clearSimBump();
      return false;
    }
    return true;
  }

  async connect(): Promise<boolean> {
    const nav =
      typeof navigator !== "undefined"
        ? (navigator as unknown as {
            bluetooth?: {
              requestDevice(opts: {
                filters: Array<{ name?: string; services?: string[] }>;
                optionalServices: string[];
              }): Promise<BleDeviceLike>;
            };
          })
        : null;

    if (!nav?.bluetooth) {
      const err = new Error(
        "Web Bluetooth not available in this browser (use Chrome on Android/macOS)."
      );
      err.name = "BleUnsupportedError";
      throw err;
    }

    const device = await nav.bluetooth.requestDevice({
      filters: [{ name: BLE_DEVICE_NAME }, { services: [SERVICE_UUID] }],
      optionalServices: [SERVICE_UUID],
    });
    device.addEventListener("gattserverdisconnected", () => this._handleDisconnect());

    const server = await device.gatt!.connect();
    const service = await server.getPrimaryService(SERVICE_UUID);
    this.cmdChar = await service.getCharacteristic(CMD_CHAR_UUID);
    this.evtChar = await service.getCharacteristic(EVT_CHAR_UUID);

    await this.evtChar.startNotifications();
    this.evtChar.addEventListener("characteristicvaluechanged", (ev) => {
      const target = ev.target as unknown as BleCharacteristicLike;
      if (!target.value) return;
      const msg = new TextDecoder().decode(target.value).trim();
      this._handleNotification(msg);
    });

    this.device = device;
    this.connected = true;
    this.onStatusChange?.(true);
    return true;
  }

  disconnect(): void {
    if (this.device?.gatt?.connected) {
      this.device.gatt.disconnect();
    }
    this._handleDisconnect();
  }

  private _handleDisconnect(): void {
    this.connected = false;
    this.cmdChar = null;
    this.evtChar = null;
    this.onStatusChange?.(false);
  }

  private _handleNotification(msg: string): void {
    if (msg.startsWith("CLIFF:")) {
      const side = msg.slice(6) || "front_both";
      this.onCliff?.(side);
    } else if (msg.startsWith("BUMP:")) {
      const parts = msg.slice(5).split(":");
      const side = parts[0] || "front";
      const parsed = parts[1] ? Number.parseInt(parts[1], 10) : Number.NaN;
      const distanceCm = Number.isFinite(parsed) && parsed > 0 ? parsed : undefined;
      this.onBump?.(side, distanceCm);
    } else if (msg.startsWith("TOUCH:")) {
      const raw = msg.slice(6) || "back";
      const spot: TouchSpot = raw === "side" ? "side" : "back";
      this.onTouch?.(spot);
    }
  }

  async sendCommand(cmd: BleMoveCommand | string): Promise<"ok" | "cliff" | "bump"> {
    const clean = String(cmd || "").toUpperCase().trim();
    if (!clean) return "ok";

    if (this.connected && this.cmdChar) {
      const bytes = new TextEncoder().encode(clean);
      await this.cmdChar.writeValue(bytes);
      return "ok";
    }

    if (clean !== "STOP" && this.isSimCliffActive()) {
      const side = this.simCliffSide ?? "front_both";
      this.clearSimCliff();
      this.onCliff?.(side);
      return "cliff";
    }
    if (clean === "FWD" && this.isSimBumpActive()) {
      const side = this.simBumpSide ?? "front";
      const distanceCm = this.simBumpDistCm;
      this.clearSimBump();
      this.onBump?.(side, distanceCm);
      return "bump";
    }
    return "ok";
  }
}
