// Hardware slice: microphone listening, Bluetooth LE tank driving,
// and camera / family face recognition.

import { classifyBleError } from "../../robot/ble.ts";
import { requestMicPermission as promptMicPermission } from "../../robot/ears.ts";
import { STRINGS } from "../../robot/i18n.ts";
import { BLE_ERROR_STRING_KEY } from "../../utils/uiLabels.ts";
import type { RobotStoreContext, RobotStoreState, StoreGet, StoreSet } from "../types.ts";

export type HardwareSlice = Pick<
  RobotStoreState,
  | "isListening"
  | "bleConnected"
  | "cameraActive"
  | "currentPerson"
  | "faceProfiles"
  | "toggleMic"
  | "ensureMicListening"
  | "requestMicPermission"
  | "toggleBle"
  | "manualMove"
  | "toggleCamera"
  | "attachVideo"
  | "pollVisionGreeting"
  | "enrollFace"
  | "deleteFace"
>;

export function createHardwareSlice(
  set: StoreSet,
  get: StoreGet,
  ctx: RobotStoreContext
): HardwareSlice {
  const { ble, ears, vision } = ctx;
  // Stays false so the mic auto-starts and stays on; flips true only if the user manually mutes it.
  let micManuallyMuted = false;

  return {
    isListening: false,
    bleConnected: false,
    cameraActive: false,
    currentPerson: null,
    faceProfiles: vision.listProfiles(),

    toggleMic: () => {
      ctx.recordInteraction();
      if (!ears.supported) {
        ctx.setSpeechText(STRINGS[get().settings.language].micUnsupported);
        return;
      }
      const nowListening = ears.toggle();
      micManuallyMuted = !nowListening;
    },

    ensureMicListening: () => {
      if (micManuallyMuted || ears.listening || !ears.supported) return;
      ears.start();
    },

    requestMicPermission: async () => {
      const state = await promptMicPermission();
      if (state === "granted" && !micManuallyMuted && ears.supported) {
        ears.start();
      }
    },

    toggleBle: async () => {
      ctx.recordInteraction();
      if (ble.connected) {
        ble.disconnect();
        return;
      }
      try {
        await ble.connect();
      } catch (err) {
        const strings = STRINGS[get().settings.language];
        const kind = classifyBleError(err);
        ctx.setSpeechText(strings[BLE_ERROR_STRING_KEY[kind]]);
      }
    },

    manualMove: (cmd) => {
      ctx.recordInteraction();
      void ble.sendCommand(cmd);
    },

    toggleCamera: async () => {
      ctx.recordInteraction();
      if (vision.active) {
        vision.stopCamera();
        set({ cameraActive: false });
        return;
      }
      const ok = await vision.startCamera();
      set({ cameraActive: ok });
      if (!ok) {
        ctx.setSpeechText("Could not start camera (check browser permissions).");
      }
    },

    attachVideo: (videoEl) => {
      vision.attachVideo(videoEl);
    },

    pollVisionGreeting: async () => {
      // Stay quiet and still during standby mode — no automatic greetings!
      if (!vision.active || get().isStandby) return;
      const person = await vision.pollGreeting();
      if (person) {
        set({ currentPerson: person });
        get().say(STRINGS[get().settings.language].greetFace(person), "excited");
      }
    },

    enrollFace: async (name) => {
      const res = await vision.enroll(name);
      if (res.ok) {
        const cleanName = name.trim();
        set({
          cameraActive: true,
          faceProfiles: vision.listProfiles(),
          currentPerson: cleanName,
        });
        get().say(STRINGS[get().settings.language].greetFace(cleanName), "excited");
      } else {
        ctx.setSpeechText(`Could not save face (${res.reason ?? "unknown"}).`);
      }
    },

    deleteFace: (name) => {
      vision.deleteProfile(name);
      set({
        faceProfiles: vision.listProfiles(),
        currentPerson: vision.currentPerson,
      });
    },
  };
}
