import { afterEach, describe, expect, it } from "vitest";
import "./bk-switch.js";
import "./bk-checkbox.js";

async function mount(markup: string) {
  const host = document.createElement("div");
  host.style.width = "400px";
  host.innerHTML = markup;
  document.body.append(host);
  for (const el of host.querySelectorAll("*")) await (el as unknown as { updateComplete?: Promise<boolean> }).updateComplete;
  return host;
}
const box = (el: Element, sel: string) => el.shadowRoot!.querySelector(sel)!.getBoundingClientRect();

describe("label-position", () => {
  afterEach(() => (document.body.innerHTML = ""));

  it("end (default): the control first, the label after it", async () => {
    const host = await mount(`<bk-switch>Option</bk-switch>`);
    const s = host.querySelector("bk-switch")!;
    expect(box(s, ".indicator").right).toBeLessThanOrEqual(box(s, "[part=label]").left);
  });

  it("start: the label first, the control at the end of the row (switch and checkbox)", async () => {
    const host = await mount(`<bk-switch label-position="start" style="display: flex">Option</bk-switch><bk-checkbox label-position="start" style="display: flex">Option</bk-checkbox>`);
    for (const el of [host.querySelector("bk-switch")!, host.querySelector("bk-checkbox")!]) {
      expect(box(el, "[part=label]").right).toBeLessThanOrEqual(box(el, ".indicator").left);
      expect(Math.round(box(el, ".indicator").right)).toBe(Math.round(el.getBoundingClientRect().right));
    }
  });
});
