import type { ChangeEvent, FormEvent, MouseEvent } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { afterEach, describe, expect, it, vi } from "vitest";
import { DEFAULT_CONFIG } from "../../robot/config.ts";
import { useRobotStore } from "../../store/useRobotStore.ts";
import { EYE_COLOUR_PALETTE } from "../../utils/eyeColours.ts";
import { REMOTE_LABELS } from "../../utils/remoteLabels.ts";
import { FaceStylePickerSection } from "../remote/FaceStylePickerSection.tsx";
import { PickerTileGrid } from "../remote/PickerTileGrid.tsx";
import { RemoteActions } from "../remote/RemoteActions.tsx";
import { usePresenter as useRemoteActionsPresenter } from "../remote/RemoteActions.presenter.ts";
import { RemoteJoystick } from "../remote/RemoteJoystick.tsx";
import { RemotePickerHeader } from "../remote/RemotePickerHeader.tsx";
import { RemoteTopBar } from "../remote/RemoteTopBar.tsx";
import { RemoteTypeModal } from "../remote/RemoteTypeModal.tsx";
import {
  submitTypedMessage,
  usePresenter as useRemoteTypeModalPresenter,
} from "../remote/RemoteTypeModal.presenter.ts";
import { RemoteControl } from "../RemoteControl.tsx";
import { usePresenter as usePickerPresenter, type RemotePickerKind } from "../RemotePickerModal.presenter.ts";
import { RemotePickerModal } from "../RemotePickerModal.tsx";

describe("RemoteControl", () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it("renders the top bar, joystick, and action buttons inside the remote stage", () => {
    const html = renderToStaticMarkup(<RemoteControl />);

    expect(html).toContain('class="remote-top-bar"');
    expect(html).toContain('class="joystick-pad ');
    expect(html).toContain('class="remote-actions"');
  });

  it("renders only the Close button in RemoteTopBar (Standby lives with the action buttons)", () => {
    const html = renderToStaticMarkup(<RemoteTopBar onClose={() => {}} />);

    expect(html).not.toContain("Standby");
    expect(html).toContain('aria-label="Close Remote Control"');
  });

  it("renders all four directional arrows and knob in RemoteJoystick", () => {
    const html = renderToStaticMarkup(<RemoteJoystick enabled />);

    expect(html).toContain("joystick-up");
    expect(html).toContain("joystick-down");
    expect(html).toContain("joystick-left");
    expect(html).toContain("joystick-right");
    expect(html).toContain("joystick-knob");
  });

  it("renders Dance, Joke, Faces, Voices, Standby, and Chat in RemoteActions and marks the active button", () => {
    const html = renderToStaticMarkup(
      <RemoteActions
        openPicker="faces"
        typeOpen={false}
        onOpenPicker={() => {}}
        onOpenType={() => {}}
      />
    );

    expect(html).toContain("Dance");
    expect(html).toContain("Joke");
    expect(html).toContain("Faces");
    expect(html).toContain("Voices");
    expect(html).toContain("Standby");
    expect(html).toContain("Chat");
    expect(html).toContain('class="remote-action-btn chip-active"');
    expect(html).toContain('aria-expanded="true"');
  });

  it("marks the Type button active when the typing modal is open", () => {
    const html = renderToStaticMarkup(
      <RemoteActions
        openPicker={null}
        typeOpen
        onOpenPicker={() => {}}
        onOpenType={() => {}}
      />
    );

    expect(html).toContain('title="Type a message instead of using voice"');
    expect(html).toContain('class="remote-action-btn chip-active"');
    expect(html).toContain('aria-expanded="true"');
  });

  it("wires the Standby and Type buttons in RemoteActions", () => {
    const openType = vi.fn();
    let capturedStandby: (() => void) | null = null;
    let capturedOpenType: (() => void) | null = null;
    function Probe() {
      const { onEnterStandby, onOpenType } = useRemoteActionsPresenter({
        openPicker: null,
        typeOpen: false,
        onOpenPicker: () => {},
        onOpenType: openType,
      });
      capturedStandby = onEnterStandby;
      capturedOpenType = onOpenType;
      return null;
    }
    renderToStaticMarkup(<Probe />);

    expect(capturedStandby).toBe(useRobotStore.getState().enterStandby);
    expect(capturedOpenType).toBe(openType);
  });
});

describe("RemotePickerModal", () => {
  it("renders nothing when closed", () => {
    const html = renderToStaticMarkup(
      <RemotePickerModal kind={null} onClose={() => {}} />
    );

    expect(html).toBe("");
  });

  it("renders header, face styles, and expressions when opened for faces", () => {
    const html = renderToStaticMarkup(
      <RemotePickerModal kind="faces" onClose={() => {}} />
    );

    expect(html).toContain('class="picker-modal-header"');
    expect(html).toContain("Face Style");
    expect(html).toContain("Eye Colour");
    expect(html).toContain("Expressions");
    expect(html).toContain("Random");
    expect(html).toContain("Reset");
  });

  it("omits face styles and shows voice presets when opened for voices", () => {
    const html = renderToStaticMarkup(
      <RemotePickerModal kind="voices" onClose={() => {}} />
    );

    expect(html).toContain("Voices");
    expect(html).toContain("Random");
    expect(html).toContain("Reset");
    expect(html).not.toContain("Face Style");
    expect(html).not.toContain("Expressions");
  });

  it("renders RemotePickerHeader, FaceStylePickerSection, and PickerTileGrid independently", () => {
    const headerHtml = renderToStaticMarkup(
      <RemotePickerHeader
        kind="faces"
        onRandom={() => {}}
        onReset={() => {}}
        onClose={() => {}}
      />
    );
    const stylesHtml = renderToStaticMarkup(<FaceStylePickerSection />);
    const gridHtml = renderToStaticMarkup(<PickerTileGrid kind="voices" />);

    expect(headerHtml).toContain("Faces");
    expect(headerHtml).toContain("Random");
    expect(headerHtml).toContain("Reset");
    expect(headerHtml).toContain("picker-modal-close");
    expect(stylesHtml).toContain('type="color"');
    expect(gridHtml).toContain('role="grid"');
  });

  describe("onRandom behaviour", () => {
    afterEach(() => {
      vi.restoreAllMocks();
    });

    function captureOnRandom(kind: RemotePickerKind): () => void {
      let captured: (() => void) | null = null;
      function Probe() {
        const { onRandom } = usePickerPresenter({ kind, onClose: () => {} });
        captured = onRandom;
        return null;
      }
      renderToStaticMarkup(<Probe />);
      if (!captured) {
        throw new Error("Expected onRandom to be captured");
      }
      return captured;
    }

    it("randomises face style, eye colour, and expression in the faces modal", () => {
      useRobotStore.getState().updateFaceStyle("cozmo");
      useRobotStore.getState().updateEyeColor(EYE_COLOUR_PALETTE[0]);
      useRobotStore.getState().selectExpression("happy");
      vi.spyOn(Math, "random").mockReturnValue(0);

      const onRandom = captureOnRandom("faces");
      onRandom();

      const state = useRobotStore.getState();
      expect(state.settings.faceStyle).not.toBe("cozmo");
      expect(state.settings.eyeColor).not.toBe(EYE_COLOUR_PALETTE[0]);
      expect(EYE_COLOUR_PALETTE).toContain(state.settings.eyeColor);
      expect(state.expression).not.toBe("happy");
    });

    it("keeps face style and eye colour unchanged when randomising voices", () => {
      useRobotStore.getState().updateFaceStyle("pixel");
      useRobotStore.getState().updateEyeColor("#50d2ff");
      const beforeVoice = useRobotStore.getState().settings.voicePreset;
      vi.spyOn(Math, "random").mockReturnValue(0);

      const onRandom = captureOnRandom("voices");
      onRandom();

      const state = useRobotStore.getState();
      expect(state.settings.voicePreset).not.toBe(beforeVoice);
      expect(state.settings.faceStyle).toBe("pixel");
      expect(state.settings.eyeColor).toBe("#50d2ff");
    });
  });

  describe("onReset behaviour", () => {
    function captureOnReset(kind: RemotePickerKind): () => void {
      let captured: (() => void) | null = null;
      function Probe() {
        const { onReset } = usePickerPresenter({ kind, onClose: () => {} });
        captured = onReset;
        return null;
      }
      renderToStaticMarkup(<Probe />);
      if (!captured) {
        throw new Error("Expected onReset to be captured");
      }
      return captured;
    }

    it("resets face style, eye colour, and expression to defaults in the faces modal", () => {
      useRobotStore.getState().updateFaceStyle("pixel");
      useRobotStore.getState().updateEyeColor("#ff00ff");
      useRobotStore.getState().selectExpression("pirate");
      useRobotStore.getState().selectVoice("robot");

      const onReset = captureOnReset("faces");
      onReset();

      const state = useRobotStore.getState();
      expect(state.settings.faceStyle).toBe(DEFAULT_CONFIG.faceStyle);
      expect(state.settings.eyeColor).toBe(DEFAULT_CONFIG.eyeColor);
      expect(state.expression).toBe("happy");
      expect(state.settings.voicePreset).toBe("robot");
    });

    it("resets voice preset to default without changing face style or eye colour in the voices modal", () => {
      useRobotStore.getState().updateFaceStyle("anime");
      useRobotStore.getState().updateEyeColor("#ff8800");
      useRobotStore.getState().selectVoice("pirate");

      const onReset = captureOnReset("voices");
      onReset();

      const state = useRobotStore.getState();
      expect(state.settings.voicePreset).toBe(DEFAULT_CONFIG.voicePreset);
      expect(state.settings.faceStyle).toBe("anime");
      expect(state.settings.eyeColor).toBe("#ff8800");
    });
  });
});

describe("RemoteTypeModal", () => {
  afterEach(() => {
    useRobotStore.setState((s) => ({ settings: { ...s.settings, language: "en" } }));
    vi.restoreAllMocks();
  });

  it("renders nothing when closed", () => {
    const html = renderToStaticMarkup(<RemoteTypeModal open={false} onClose={() => {}} />);
    expect(html).toBe("");
  });

  it("renders English chat modal with input and disabled Send button when empty", () => {
    useRobotStore.setState((s) => ({ settings: { ...s.settings, language: "en" } }));
    const html = renderToStaticMarkup(<RemoteTypeModal open onClose={() => {}} />);

    expect(html).toContain("Chat");
    expect(html).toContain('placeholder="Type a message or command…"');
    expect(html).toContain("Send");
    expect(html).toContain("disabled");
  });

  it("provides Brazilian Portuguese labels for the Chat button and typing modal", () => {
    expect(REMOTE_LABELS.pt.typeButtonLabel).toBe("Chat");
    expect(REMOTE_LABELS.pt.typeModalTitle).toBe("Chat");
    expect(REMOTE_LABELS.pt.typeInputPlaceholder).toBe("Digite uma mensagem ou comando…");
    expect(REMOTE_LABELS.pt.typeSendLabel).toBe("Enviar");
  });

  it("trims and submits typed text then closes, and ignores blank messages", () => {
    const onClose = vi.fn();
    const submitSpy = vi.fn().mockResolvedValue(undefined);

    expect(submitTypedMessage("   ", submitSpy, onClose)).toBe(false);
    expect(submitSpy).not.toHaveBeenCalled();
    expect(onClose).not.toHaveBeenCalled();

    expect(submitTypedMessage("  tell me a joke  ", submitSpy, onClose)).toBe(true);
    expect(onClose).toHaveBeenCalledOnce();
    expect(submitSpy).toHaveBeenCalledWith("tell me a joke");
  });

  it("ignores blank form submit and closes when clicking the backdrop", () => {
    const onClose = vi.fn();
    const submitSpy = vi.spyOn(useRobotStore.getState(), "submitText").mockResolvedValue(undefined);

    let capturedSubmit: ((ev: FormEvent<HTMLFormElement>) => void) | null = null;
    let capturedBackdrop: ((ev: MouseEvent<HTMLDivElement>) => void) | null = null;
    let capturedChange: ((ev: ChangeEvent<HTMLInputElement>) => void) | null = null;

    function Probe() {
      const { onSubmit, onBackdropClick, onChange } = useRemoteTypeModalPresenter({
        open: true,
        onClose,
      });
      capturedSubmit = onSubmit;
      capturedBackdrop = onBackdropClick;
      capturedChange = onChange;
      return null;
    }

    renderToStaticMarkup(<Probe />);
    expect(capturedChange).not.toBeNull();

    const preventDefault = vi.fn();
    capturedSubmit!({ preventDefault } as unknown as FormEvent<HTMLFormElement>);
    expect(preventDefault).toHaveBeenCalledOnce();
    expect(submitSpy).not.toHaveBeenCalled();
    expect(onClose).not.toHaveBeenCalled();

    const backdropNode = {} as HTMLDivElement;
    capturedBackdrop!({
      target: backdropNode,
      currentTarget: backdropNode,
    } as unknown as MouseEvent<HTMLDivElement>);
    expect(onClose).toHaveBeenCalledOnce();
  });
});
