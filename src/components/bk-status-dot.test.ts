import { afterEach, describe, expect, it } from "vitest";
import "./bk-status-dot.js";
import type { BkStatusDot } from "./bk-status-dot.js";

const settle = () => new Promise((r) => setTimeout(r, 0));
async function mount(markup: string): Promise<BkStatusDot> {
  const host = document.createElement("div");
  host.innerHTML = markup;
  document.body.append(host);
  await settle();
  const el = host.firstElementChild as BkStatusDot;
  await el.updateComplete;
  return el;
}
const internals = (el: BkStatusDot) => (el as unknown as { internals: ElementInternals }).internals;

afterEach(() => (document.body.innerHTML = ""));

describe("bk-status-dot", () => {
  it("is an image named by label, decorative without", async () => {
    const named = await mount(`<bk-status-dot tone="success" label="Online"></bk-status-dot>`);
    expect(internals(named).role).toBe("img");
    expect(internals(named).ariaLabel).toBe("Online");
    const plain = await mount(`<bk-status-dot></bk-status-dot>`);
    expect(internals(plain).role).toBeNull();
    expect(internals(plain).ariaHidden).toBe("true");
  });

  it("uses the tone colour and adds rings only with pulse", async () => {
    const el = await mount(`<bk-status-dot tone="danger" style="--bk-danger-solid: rgb(1, 2, 3)"></bk-status-dot>`);
    expect(getComputedStyle(el.shadowRoot!.querySelector(".dot")!).backgroundColor).toBe("rgb(1, 2, 3)");
    expect(el.shadowRoot!.querySelectorAll(".ring").length).toBe(0);
    el.pulse = true;
    await el.updateComplete;
    expect(el.shadowRoot!.querySelectorAll(".ring").length).toBe(2);
  });
});
