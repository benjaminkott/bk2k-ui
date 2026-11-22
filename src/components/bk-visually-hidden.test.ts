import { afterEach, describe, expect, it } from "vitest";
import "./bk-visually-hidden.js";
import type { BkVisuallyHidden } from "./bk-visually-hidden.js";

async function mount(markup: string) {
  const host = document.createElement("div");
  host.style.position = "relative";
  host.innerHTML = markup;
  document.body.append(host);
  const el = host.querySelector<BkVisuallyHidden>("bk-visually-hidden")!;
  await el.updateComplete;
  return el;
}
const box = (el: Element) => el.getBoundingClientRect();

afterEach(() => (document.body.innerHTML = ""));

describe("bk-visually-hidden", () => {
  it("hides its content from sight and keeps it in the accessibility tree", async () => {
    const el = await mount(`<bk-visually-hidden>Opens in a new tab</bk-visually-hidden>`);
    expect(box(el).width).toBeLessThanOrEqual(1);
    expect(getComputedStyle(el).clipPath).toBe("inset(50%)");
    expect(getComputedStyle(el).display).not.toBe("none");
    expect(el.textContent).toBe("Opens in a new tab");
  });

  it("stays hidden with the focus inside unless it is focusable", async () => {
    const el = await mount(`<bk-visually-hidden><button>Move</button></bk-visually-hidden>`);
    el.querySelector("button")!.focus();
    expect(box(el).width).toBeLessThanOrEqual(1);
  });

  it("with focusable, shows its content in its place while the focus is inside", async () => {
    const el = await mount(`<span>Before</span><bk-visually-hidden focusable><button>Move this pane</button></bk-visually-hidden>`);
    const button = el.querySelector("button")!;
    expect(box(el).width).toBeLessThanOrEqual(1);
    button.focus();
    expect(document.activeElement).toBe(button);
    expect(box(el).width).toBeGreaterThan(10);
    expect(getComputedStyle(el).position).toBe("static");
    expect(box(el).left).toBeGreaterThanOrEqual(box(el.previousElementSibling!).right);
    button.blur();
    expect(box(el).width).toBeLessThanOrEqual(1);
  });
});
