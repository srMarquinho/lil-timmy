import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { FaceStylePickerSection } from "../remote/FaceStylePickerSection.tsx";
import { PickerTileGrid } from "../remote/PickerTileGrid.tsx";
import { RemoteActions } from "../remote/RemoteActions.tsx";
import { RemoteJoystick } from "../remote/RemoteJoystick.tsx";
import { RemotePickerHeader } from "../remote/RemotePickerHeader.tsx";
import { RemoteTopBar } from "../remote/RemoteTopBar.tsx";
import { RemoteControl } from "../RemoteControl.tsx";
import { RemotePickerModal } from "../RemotePickerModal.tsx";

describe("RemoteControl", () => {
  it("renders the Standby button directly in the top bar without a double-border pill wrapper", () => {
    const html = renderToStaticMarkup(<RemoteControl />);

    expect(html).not.toContain("remote-bar-group");
    expect(html).toContain('<header class="remote-top-bar"><button class="btn-hud"');
  });

  it("renders the top bar, joystick, and action buttons inside the remote stage", () => {
    const html = renderToStaticMarkup(<RemoteControl />);

    expect(html).toContain('class="remote-top-bar"');
    expect(html).toContain('class="joystick-pad ');
    expect(html).toContain('class="remote-actions"');
  });

  it("renders Standby and Close buttons in RemoteTopBar", () => {
    const html = renderToStaticMarkup(<RemoteTopBar onClose={() => {}} />);

    expect(html).toContain("Standby");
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

  it("renders all four action buttons and marks the active picker in RemoteActions", () => {
    const html = renderToStaticMarkup(
      <RemoteActions openPicker="faces" onOpenPicker={() => {}} />
    );

    expect(html).toContain("Dance");
    expect(html).toContain("Joke");
    expect(html).toContain("Faces");
    expect(html).toContain("Voices");
    expect(html).toContain('class="remote-action-btn chip-active"');
    expect(html).toContain('aria-expanded="true"');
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
  });

  it("omits face styles and shows voice presets when opened for voices", () => {
    const html = renderToStaticMarkup(
      <RemotePickerModal kind="voices" onClose={() => {}} />
    );

    expect(html).toContain("Voices");
    expect(html).not.toContain("Face Style");
    expect(html).not.toContain("Expressions");
  });

  it("renders RemotePickerHeader, FaceStylePickerSection, and PickerTileGrid independently", () => {
    const headerHtml = renderToStaticMarkup(
      <RemotePickerHeader kind="faces" onRandom={() => {}} onClose={() => {}} />
    );
    const stylesHtml = renderToStaticMarkup(<FaceStylePickerSection />);
    const gridHtml = renderToStaticMarkup(<PickerTileGrid kind="voices" />);

    expect(headerHtml).toContain("Faces");
    expect(headerHtml).toContain("Random");
    expect(stylesHtml).toContain('type="color"');
    expect(gridHtml).toContain('role="grid"');
  });
});
