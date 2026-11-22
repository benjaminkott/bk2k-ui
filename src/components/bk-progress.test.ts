import { afterEach, describe, expect, it } from "vitest";
import "./bk-progress.js";

async function mount(markup: string) {
  const host = document.createElement("div");
  host.innerHTML = markup;
  document.body.append(host);
  for (const el of host.querySelectorAll("*")) await (el as unknown as { updateComplete?: Promise<boolean> }).updateComplete;
  return host;
}

describe("bk-progress hide-label", () => {
  afterEach(() => (document.body.innerHTML = ""));

  it("keeps the label as the accessible name but does not show it", async () => {
    const host = await mount(`<bk-progress id="a" value="40" label="Rendering"></bk-progress><bk-progress id="b" value="40" label="Rendering" hide-label></bk-progress>`);
    const root = (id: string) => host.querySelector(`#${id}`)!.shadowRoot!;
    expect(root("a").querySelector("[part=label]")).not.toBeNull();
    expect(root("b").querySelector("[part=label]")).toBeNull();
    const track = root("b").querySelector("[role=progressbar]")!;
    expect(track.getAttribute("aria-label")).toBe("Rendering");
    expect(track.getAttribute("aria-valuenow")).toBe("40");
  });
});
