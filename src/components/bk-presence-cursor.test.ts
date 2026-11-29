import { afterEach, describe, expect, it } from "vitest";
import "./bk-presence-cursor.js";
import type { BkPresenceCursor } from "./bk-presence-cursor.js";

async function mount(name: string): Promise<BkPresenceCursor> {
  const el = document.createElement("bk-presence-cursor");
  el.name = name;
  document.body.append(el);
  await el.updateComplete;
  return el;
}
afterEach(() => (document.body.innerHTML = ""));

describe("bk-presence-cursor", () => {
  it("the colour is stable for a name and differs between names; it is hidden from assistive technology", async () => {
    const a = await mount("Alex Rivera");
    const b = await mount("Alex Rivera");
    const c = await mount("Sam Okafor");
    const bg = (el: Element) => getComputedStyle(el.shadowRoot!.querySelector(".name")!).backgroundColor;
    expect(bg(a)).toBe(bg(b));
    expect(bg(a)).not.toBe(bg(c));
    expect((a as unknown as { internals: ElementInternals }).internals.ariaHidden).toBe("true");
    expect(a.shadowRoot!.querySelector(".name")!.textContent).toBe("Alex Rivera");
    expect(getComputedStyle(a).pointerEvents).toBe("none");
  });
});
