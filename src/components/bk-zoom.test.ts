import { afterEach, describe, expect, it } from "vitest";
import { userEvent } from "vitest/browser";
import "./bk-zoom.js";
import type { BkZoom } from "./bk-zoom.js";
import type { BkButton } from "./bk-button.js";
import type { BkInputSlider } from "./bk-input-slider.js";
import type { BkInputText } from "./bk-input-text.js";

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

  it("editable: the level is a field; Enter sets a typed level with or without %, clamped", async () => {
    const el = await mount(`<bk-zoom editable value="1"></bk-zoom>`);
    const log = record(el);
    const field = part<BkInputText>(el, "value");
    expect(field.localName).toBe("bk-input-text");
    await field.updateComplete;
    expect(field.value).toBe("100%");
    const native = field.shadowRoot!.querySelector("input")!;
    expect(native.getAttribute("aria-label")).toBe("Zoom level");
    native.focus();
    native.select();
    await userEvent.keyboard("150{Enter}");
    await el.updateComplete;
    expect(el.value).toBe(1.5);
    expect(field.value).toBe("150%");
    native.select();
    await userEvent.keyboard("900 %{Enter}");
    await el.updateComplete;
    expect(el.value).toBe(4);
    expect(field.value).toBe("400%");
    expect(log).toEqual(["input:1.5", "change:1.5", "input:4", "change:4"]);
  });

  it("editable: Escape restores the level; the field's own events stay inside", async () => {
    const el = await mount(`<bk-zoom editable value="1.25"></bk-zoom>`);
    const log = record(el);
    const field = part<BkInputText>(el, "value");
    await field.updateComplete;
    const native = field.shadowRoot!.querySelector("input")!;
    native.focus();
    native.select();
    let escapes = 0;
    document.addEventListener("keydown", (e) => e.key === "Escape" && escapes++, { once: true });
    await userEvent.keyboard("300{Escape}");
    expect(field.value).toBe("125%");
    expect(escapes).toBe(0); // the field took the key: a dialog around it stays open
    expect(log).toEqual([]);
  });

  it("editable: text without a number stays with an error until the user types again or presses Escape", async () => {
    const el = await mount(`<bk-zoom editable value="1.25"></bk-zoom>`);
    const log = record(el);
    const field = part<BkInputText>(el, "value");
    await field.updateComplete;
    const native = field.shadowRoot!.querySelector("input")!;
    native.focus();
    native.select();
    await userEvent.keyboard("abc{Enter}");
    await field.updateComplete;
    expect(field.value).toBe("abc");
    expect(el.value).toBe(1.25);
    expect(field.invalid).toBe(true);
    expect(native.getAttribute("aria-invalid")).toBe("true");
    expect(field.shadowRoot!.querySelector("[part=error]")!.textContent!.trim()).toBe("Enter a valid zoom level in percent.");
    expect(log).toEqual([]);
    // Typing removes the error.
    await userEvent.keyboard("d");
    await field.updateComplete;
    expect(field.invalid).toBe(false);
    await userEvent.keyboard("{Enter}");
    await field.updateComplete;
    expect(field.invalid).toBe(true);
    await userEvent.keyboard("{Escape}");
    await field.updateComplete;
    expect(field.value).toBe("125%");
    expect(field.invalid).toBe(false);
    expect(field.shadowRoot!.querySelector("[part=error]")).toBeNull();
    // Empty text restores the level without an error.
    native.select();
    await userEvent.keyboard("{Backspace}{Enter}");
    await field.updateComplete;
    expect(field.value).toBe("125%");
    expect(field.invalid).toBe(false);
    expect(log).toEqual([]);
  });

  it("toLevel: the slider and the field show the same level after a typed level", async () => {
    const el = await mount(`<bk-zoom editable min="0" max="1" step="0.01" value="0"></bk-zoom>`);
    el.toLevel = (t) => 0.4 * 10 ** t;
    el.fromLevel = (level) => Math.log10(level / 0.4);
    await el.updateComplete;
    const field = part<BkInputText>(el, "value");
    const slider = part<BkInputSlider>(el, "slider");
    const native = field.shadowRoot!.querySelector("input")!;
    native.focus();
    native.select();
    await userEvent.keyboard("150%{Enter}");
    await el.updateComplete;
    await slider.updateComplete;
    expect(field.value).toBe("150%");
    expect(thumb(el).getAttribute("aria-valuetext")).toBe("150%");
  });

  it("toLevel and fromLevel: the value stays in the units of the app, the texts show the factor", async () => {
    const el = await mount(`<bk-zoom editable min="0" max="1" step="0.01" increment="0.1" value="0"></bk-zoom>`);
    el.toLevel = (t) => 0.4 * 10 ** t;
    el.fromLevel = (level) => Math.log10(level / 0.4);
    await el.updateComplete;
    const field = part<BkInputText>(el, "value");
    const slider = part<BkInputSlider>(el, "slider");
    await slider.updateComplete;
    expect(field.value).toBe("40%");
    expect(thumb(el).getAttribute("aria-valuetext")).toBe("40%");
    expect(el.valueText).toBe("40%");
    const native = field.shadowRoot!.querySelector("input")!;
    native.focus();
    native.select();
    await userEvent.keyboard("400{Enter}");
    await el.updateComplete;
    await slider.updateComplete;
    expect(el.value).toBe(1);
    expect(thumb(el).getAttribute("aria-valuetext")).toBe("400%");
    el.reset();
    await el.updateComplete;
    expect(el.valueText).toBe("100%");
    expect(el.value).toBeCloseTo(Math.log10(2.5), 5);
  });

  it("editable compact: the field and a polite status for the buttons", async () => {
    const el = await mount(`<bk-zoom editable variant="compact" value="1"></bk-zoom>`);
    const root = el.shadowRoot!;
    expect(root.querySelector("[part=value]")!.localName).toBe("bk-input-text");
    expect(root.querySelector("[role=status]")!.textContent).toBe("100%");
    inner(part<BkButton>(el, "zoom-in")).click();
    await el.updateComplete;
    expect(root.querySelector("[role=status]")!.textContent).toBe("125%");
    expect(part<BkInputText>(el, "value").value).toBe("125%");
  });
});
