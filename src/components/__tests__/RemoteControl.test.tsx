import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { RemoteControl } from "../RemoteControl.tsx";

describe("RemoteControl", () => {
  it("renders the Standby button directly in the top bar without a double-border pill wrapper", () => {
    const html = renderToStaticMarkup(<RemoteControl />);

    expect(html).not.toContain("remote-bar-group");
    expect(html).toContain('<header class="remote-top-bar"><button class="btn-hud"');
  });
});
