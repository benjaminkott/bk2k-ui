import { afterEach, describe, expect, it } from "vitest";
import { userEvent } from "vitest/browser";
import "./bk-zoom.js";
import type { BkZoom } from "./bk-zoom.js";
import type { BkButton } from "./bk-button.js";
import type { BkInputSlider } from "./bk-input-slider.js";

const settle = () => new Promise((r) => setTimeout(r, 0));
async function mount(markup: string): Promise<BkZoom> {
  const host = document.createElement("div");
  host.innerHTML = markup;
  document.body.append(host);
  await settle();
  const el = host.querySelector("bk-zoom")!;
  await el.updateComplete;
  return el;
}
const part = <T extends HTMLElement>(el: BkZoom, name: string) => el.shadowRoot!.querySelector<T>(`[part='${name}']`)!;
const inner = (b: BkButton) => b.shadowRoot!.querySelector<HTMLButtonElement>("button")!;
const thumb = (el: BkZoom) => part<BkInputSlider>(el, "slider").shadowRoot!.querySelector<HTMLElement>("[role=slider]")!;
function record(el: BkZoom) {
  const log: string[] = [];
  el.addEventListener("input", () => log.push(`input:${el.value}`));
  el.addEventListener("change", () => log.push(`change:${el.value}`));
  return log;
}

afterEach(() => {
  document.body.innerHTML = "";
});

describe("bk-zoom", () => {
  it("is a named group with a slider that says the level in percent", async () => {
    const el = await mount(`<bk-zoom value="1.25"></bk-zoom>`);
    expect((el as unknown as { internals: ElementInternals }).internals.role).toBe("group");
    expect((el as unknown as { internals: ElementInternals }).internals.ariaLabel).toBe("Zoom");
    const slider = part<BkInputSlider>(el, "slider");
    await slider.updateComplete;
    expect(thumb(el).getAttribute("aria-valuetext")).toBe("125%");
    expect(slider.getAttribute("aria-label")).toBe("Zoom level");
    expect(part(el, "value").textContent).toBe("125%");
    expect(part(el, "value").getAttribute("aria-hidden")).toBe("true");
  });

  it("goes to the next multiple of increment with the buttons and fires input and change", async () => {
    const el = await mount(`<bk-zoom value="1.1"></bk-zoom>`);
    const log = record(el);
    inner(part<BkButton>(el, "zoom-in")).click();
    await el.updateComplete;
    expect(el.value).toBe(1.25);
    inner(part<BkButton>(el, "zoom-out")).click();
    await el.updateComplete;
    expect(el.value).toBe(1);
    expect(log).toEqual(["input:1.25", "change:1.25", "input:1", "change:1"]);
  });

  it("clamps the value and turns the button at a limit off, but keeps it focusable", async () => {
    const el = await mount(`<bk-zoom value="9" min="0.5" max="2"></bk-zoom>`);
    expect(el.value).toBe(2);
    const zoomIn = part<BkButton>(el, "zoom-in");
    await zoomIn.updateComplete;
    expect(zoomIn.disabledReason).toBe("The zoom is at its largest level.");
    expect(inner(zoomIn).disabled).toBe(false);
    const log = record(el);
    inner(zoomIn).click();
    await el.updateComplete;
    expect(el.value).toBe(2);
    expect(log).toEqual([]);
  });

  it("follows the keys of the slider and sends its own events", async () => {
    const el = await mount(`<bk-zoom value="1"></bk-zoom>`);
    const log = record(el);
    let fromSlider = 0;
    part(el, "slider").addEventListener("change", () => fromSlider++);
    thumb(el).focus();
    await userEvent.keyboard("{ArrowUp}");
    await el.updateComplete;
    expect(el.value).toBe(1.05);
    expect(log).toEqual(["input:1.05", "change:1.05"]);
    expect(fromSlider).toBe(1);
  });

  it("puts zoom in at the top in a column", async () => {
    const el = await mount(`<bk-zoom orientation="vertical"></bk-zoom>`);
    const parts = [...el.shadowRoot!.querySelector(".base")!.children].filter((n) => n.localName !== "slot").map((n) => n.getAttribute("part"));
    expect(parts).toEqual(["zoom-in", "slider", "zoom-out", "value"]);
    expect(thumb(el).getAttribute("aria-orientation")).toBe("vertical");
    const zoomIn = part(el, "zoom-in").getBoundingClientRect(), zoomOut = part(el, "zoom-out").getBoundingClientRect();
    expect(zoomIn.bottom).toBeLessThan(zoomOut.top);
  });

  it("turns all controls off with disabled", async () => {
    const el = await mount(`<bk-zoom disabled></bk-zoom>`);
    const zoomIn = part<BkButton>(el, "zoom-in");
    await zoomIn.updateComplete;
    expect(inner(zoomIn).disabled).toBe(true);
    expect(thumb(el).getAttribute("aria-disabled")).toBe("true");
  });

  it("takes German names and formats the level for the locale", async () => {
    const el = await mount(`<div lang="de"><bk-zoom value="1.5"></bk-zoom></div>`);
    expect(part<BkButton>(el, "zoom-in").label).toBe("Vergrößern");
    expect(part(el, "value").textContent).toMatch(/^150\s%$/);
  });
  it("compact: zoom out, the level as a live region and zoom in, without a slider; the end slot takes more controls", async () => {
    const host = document.createElement("div");
    host.innerHTML = `<bk-zoom variant="compact" value="1.5"><button slot="end">Fit</button></bk-zoom>`;
    document.body.append(host);
    const el = host.querySelector("bk-zoom")!;
    await el.updateComplete;
    const root = el.shadowRoot!;
    expect(root.querySelector("bk-input-slider")).toBeNull();
    const parts = [...root.querySelector("[part=base]")!.children].map((c) => c.getAttribute("part") ?? c.localName);
    expect(parts).toEqual(["zoom-out", "value", "zoom-in", "slot"]);
    expect(root.querySelector("[part=value]")!.getAttribute("role")).toBe("status");
    expect(root.querySelector("[part=value]")!.textContent).toBe("150%");
    expect(root.querySelector<HTMLSlotElement>("slot[name=end]")!.assignedElements().length).toBe(1);
    host.remove();
  });
});
