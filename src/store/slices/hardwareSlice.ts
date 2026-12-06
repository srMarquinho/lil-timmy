// Hardware slice: microphone listening, Bluetooth LE tank driving,
// and camera / family face recognition.

import { classifyBleError } from "../../robot/ble.ts";
import { requestMicPermission as promptMicPermission } from "../../robot/ears.ts";
import { STRINGS } from "../../robot/i18n.ts";
import type { RobotStoreContext, RobotStoreState, StoreGet, StoreSet } from "../types.ts";

export type HardwareSlice = Pick<
  RobotStoreState,
  | "isListening"
  | "bleConnected"
  | "cameraActive"
  | "currentPerson"
  | "faceProfiles"
  | "toggleMic"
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

  return {
    isListening: false,
    bleConnected: false,
    cameraActive: false,
    currentPerson: null,
    faceProfiles: vision.listProfiles(),

    toggleMic: () => {
      if (!ears.supported) {
        set({ speechText: STRINGS[get().settings.language].micUnsupported });
        return;
      }
      ears.toggle();
    },

    requestMicPermission: async () => {
      await promptMicPermission();
    },

    toggleBle: async () => {
      if (ble.connected) {
        ble.disconnect();
        return;
      }
      try {
        await ble.connect();
      } catch (err) {
        const strings = STRINGS[get().settings.language];
        const kind = classifyBleError(err);
        const speechText =
          kind === "cancelled"
            ? strings.bleCancelled
            : kind === "unsupported"
              ? strings.bleUnsupported
              : strings.bleFailed;
        set({ speechText });
      }
    },

    manualMove: (cmd) => {
      void ble.sendCommand(cmd);
    },

    toggleCamera: async () => {
      if (vision.active) {
        vision.stopCamera();
        set({ cameraActive: false });
        return;
      }
      const ok = await vision.startCamera();
      set({ cameraActive: ok });
      if (!ok) {
        set({ speechText: "Could not start camera (check browser permissions)." });
      }
    },

    attachVideo: (videoEl) => {
      vision.attachVideo(videoEl);
    },

    pollVisionGreeting: async () => {
      if (!vision.active) return;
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
        set({ speechText: `Could not save face (${res.reason ?? "unknown"}).` });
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
