import { afterEach, describe, expect, it } from "vitest";
import { formatColor, hsvaToRgb, normalizeColor, parseCssColor, rgbToHsva, type BkColorPanel } from "./bk-color-panel.js";
import type { BkInputColor } from "./bk-input-color.js";
import "./bk-input-color.js";
import "./bk-grid.js";
import { settled } from "../testing.js";

const settle = () => new Promise((r) => setTimeout(r, 0));
async function mount<T extends HTMLElement = HTMLElement>(markup: string): Promise<T> {
  const host = document.createElement("div");
  host.innerHTML = markup;
  document.body.append(host);
  await settle();
  await Promise.all([...host.querySelectorAll("*")].map((el) => (el as unknown as { updateComplete?: Promise<unknown> }).updateComplete));
  return host.firstElementChild as T;
}
const $ = (el: Element, sel: string) => el.shadowRoot!.querySelector(sel) as HTMLElement;
const thumb = (p: BkColorPanel) => $(p, ".thumb");

async function key(target: HTMLElement, el: HTMLElement & { updateComplete: Promise<unknown> }, k: string, init: KeyboardEventInit = {}) {
  target.dispatchEvent(new KeyboardEvent("keydown", { key: k, bubbles: true, composed: true, ...init }));
  await el.updateComplete;
}

function record(el: HTMLElement) {
  const log: string[] = [];
  el.addEventListener("input", () => log.push("input"));
  el.addEventListener("change", () => log.push("change"));
  return log;
}

/** Types into the panel's text field and commits it (Enter or blur). */
async function type(p: BkColorPanel, text: string) {
  const field = $(p, "bk-input-text") as HTMLElement & { value: string; error: string; updateComplete: Promise<unknown> };
  field.value = text;
  field.dispatchEvent(new Event("change", { bubbles: true }));
  await p.updateComplete;
  await field.updateComplete;
  return field;
}

afterEach(() => {
  document.body.innerHTML = "";
});

describe("colour maths", () => {
  it("parses the CSS colour syntaxes through the browser", () => {
    const hex = (t: string) => { const c = parseCssColor(t); return c && formatColor(c, "hex"); };
    expect(hex("#f00")).toBe("#ff0000");
    expect(hex("rgb(0 128 255)")).toBe("#0080ff");
    expect(hex("hsl(120 100% 25%)")).toBe("#008000");
    expect(hex("rebeccapurple")).toBe("#663399");
    expect(hex("oklch(0.628 0.258 29.23)")).toBe("#ff0000");
    expect(hex("rgb(255 0 0 / 0.5)")).toBe("#ff000080");
    expect(parseCssColor("not a colour")).toBeNull();
    expect(parseCssColor("currentcolor")).toBeNull();
    expect(parseCssColor("")).toBeNull();
  });

  it("writes hex, rgb, hsl and oklch", () => {
    expect(formatColor([1, 0, 0, 1], "hex")).toBe("#ff0000");
    expect(formatColor([1, 0, 0, 1], "hsl")).toBe("hsl(0 100% 50%)");
    expect(formatColor([0.2, 0.4, 0.8, 0.5], "hsl")).toBe("hsl(220 60% 50% / 0.5)");
    expect(formatColor([0.5, 0.5, 0.5, 1], "hsl")).toBe("hsl(0 0% 50%)");
    expect(formatColor([1, 0, 0, 0.5], "rgb")).toBe("rgb(255 0 0 / 0.5)");
    expect(formatColor([1, 0, 0, 1], "oklch")).toBe("oklch(0.628 0.258 29.2)");
    expect(formatColor([1, 1, 1, 1], "oklch")).toBe("oklch(1 0 0)");
    expect(normalizeColor("RED", "rgb", false)).toBe("rgb(255 0 0)");
    expect(normalizeColor("#ff000080", "hex", false)).toBe("#ff0000");
    expect(normalizeColor("nope", "hex", false)).toBe("");
  });

  it("round-trips HSV and keeps the hue of greys", () => {
    const hsv = rgbToHsva([0.2, 0.4, 0.8, 1]);
    expect(formatColor(hsvaToRgb(hsv))).toBe(formatColor([0.2, 0.4, 0.8, 1]));
    expect(rgbToHsva([0.5, 0.5, 0.5, 1], { h: 200, s: 0.5, v: 0.5, a: 1 }).h).toBe(200);
    expect(rgbToHsva([0, 0, 0, 1], { h: 200, s: 0.7, v: 0.5, a: 1 })).toMatchObject({ h: 200, s: 0.7, v: 0 });
  });
});

describe("bk-color-panel", () => {
  it("area keyboard: arrows change saturation and brightness, with valuetext", async () => {
    const p = await mount<BkColorPanel>(`<bk-color-panel value="#ff0000"></bk-color-panel>`);
    const t = thumb(p);
    expect(t.getAttribute("role")).toBe("slider");
    expect(t.getAttribute("aria-roledescription")).toBe("2D slider");
    expect(t.getAttribute("aria-valuetext")).toBe("saturation 100%, brightness 100%");
    const log = record(p);
    await key(t, p, "ArrowLeft");
    expect(t.getAttribute("aria-valuenow")).toBe("99");
    await key(t, p, "ArrowDown", { shiftKey: true });
    expect(t.getAttribute("aria-valuetext")).toBe("saturation 99%, brightness 90%");
    await key(t, p, "PageDown");
    await key(t, p, "Home");
    expect(t.getAttribute("aria-valuetext")).toBe("saturation 0%, brightness 80%");
    expect(p.value).toBe("#cccccc");
    expect(log).toEqual(["input", "change", "input", "change", "input", "change", "input", "change"]);
    // At the edge nothing changes and nothing fires.
    await key(t, p, "ArrowLeft");
    expect(log.length).toBe(8);
    // The hue survives the grey: back to saturation 100% is red again.
    await key(t, p, "End");
    expect(p.value).toBe("#cc0000");
  });

  it("area pointer: press jumps, drag fires input, release fires change", async () => {
    const p = await mount<BkColorPanel>(`<bk-color-panel value="#ff0000"></bk-color-panel>`);
    const area = $(p, ".area");
    const box = area.getBoundingClientRect();
    const log = record(p);
    const at = (type: string, fx: number, fy: number) => (type === "pointerdown" ? area : window).dispatchEvent(new PointerEvent(type,
      { pointerId: 7, button: 0, clientX: box.left + fx * box.width, clientY: box.top + fy * box.height, bubbles: true, composed: true }));
    at("pointerdown", 0, 0);
    await p.updateComplete;
    expect(p.value).toBe("#ffffff");
    at("pointermove", 1, 1);
    await p.updateComplete;
    expect(p.value).toBe("#000000");
    at("pointerup", 1, 1);
    await p.updateComplete;
    expect(log).toEqual(["input", "input", "change"]);
    expect(p.shadowRoot!.activeElement).toBe(thumb(p));
  });

  it("right-to-left: the area mirrors; saturation grows to the left, Left/Right follow", async () => {
    const p = await mount<BkColorPanel>(`<bk-color-panel dir="rtl" value="#ff8080"></bk-color-panel>`);
    const t = thumb(p);
    const area = $(p, ".area");
    const box = area.getBoundingClientRect();
    // Saturation 50%: the thumb sits in the middle; at 100% it sits at the left edge.
    await key(t, p, "End");
    const tb = t.getBoundingClientRect();
    expect(Math.round(tb.left + tb.width / 2)).toBe(Math.round(box.left));
    await key(t, p, "ArrowLeft");
    expect(t.getAttribute("aria-valuenow")).toBe("100");
    await key(t, p, "ArrowRight");
    expect(t.getAttribute("aria-valuenow")).toBe("99");
    expect(getComputedStyle(area).backgroundImage).toContain("to left");
    // A press at the right edge is saturation 0%.
    area.dispatchEvent(new PointerEvent("pointerdown", { pointerId: 8, button: 0, clientX: box.right - 1, clientY: box.top + 1, bubbles: true, composed: true }));
    window.dispatchEvent(new PointerEvent("pointerup", { pointerId: 8, button: 0, clientX: box.right - 1, clientY: box.top + 1 }));
    await p.updateComplete;
    expect(Number(t.getAttribute("aria-valuenow"))).toBeLessThanOrEqual(1);
  });

  it("hue and opacity sliders change the colour; their own events stay inside", async () => {
    const p = await mount<BkColorPanel>(`<bk-color-panel alpha value="#ff0000"></bk-color-panel>`);
    const log = record(p);
    const hue = $(p, "bk-input-slider.hue") as HTMLElement & { updateComplete: Promise<unknown> };
    const hueThumb = $(hue, ".thumb");
    expect(hueThumb.getAttribute("aria-label")).toBe("Hue");
    await key(hueThumb, p, "End");
    await hue.updateComplete;
    await p.updateComplete;
    expect(p.value).toBe("#ff0000"); // 360° is red again
    expect(log).toEqual([]); // the hue moved, the colour did not
    await key(hueThumb, p, "PageDown");
    await hue.updateComplete;
    await p.updateComplete;
    expect(p.value).toBe("#ff0099"); // 324°
    expect(log).toEqual(["input", "change"]);
    const alpha = $(p, "bk-input-slider.alpha") as HTMLElement & { updateComplete: Promise<unknown> };
    $(alpha, ".thumb").dispatchEvent(new KeyboardEvent("keydown", { key: "Home", bubbles: true, composed: true }));
    await alpha.updateComplete;
    await p.updateComplete;
    expect(p.value.endsWith("00")).toBe(true);
    expect(p.value).toHaveLength(9);
  });

  it("typing a value: any CSS colour, written in the format; invalid text stays with an error", async () => {
    const p = await mount<BkColorPanel>(`<bk-color-panel format="rgb" value="#000"></bk-color-panel>`);
    expect(p.value).toBe("rgb(0 0 0)");
    const log = record(p);
    await type(p, "hsl(240 100% 50%)");
    expect(p.value).toBe("rgb(0 0 255)");
    expect(log).toEqual(["input", "change"]);
    const field = await type(p, "banana");
    expect(p.value).toBe("rgb(0 0 255)");
    expect(field.value).toBe("banana");
    expect(field.error).toBe("Enter a valid colour.");
    expect(log).toHaveLength(2);
    await type(p, "oklch(0.7 0.1 150)");
    expect(p.value).toMatch(/^rgb\(\d+ \d+ \d+\)$/);
    expect(field.error).toBe("");
    // Empty text shows the value again, without an error.
    await type(p, "  ");
    expect(field.value).toBe(p.value);
    expect(field.error).toBe("");
  });

  it("a new colour replaces the text that was not a colour", async () => {
    const p = await mount<BkColorPanel>(`<bk-color-panel value="#000000"></bk-color-panel>`);
    const field = await type(p, "banana");
    expect(field.error).not.toBe("");
    await key(thumb(p), p, "PageUp");
    await field.updateComplete;
    expect(field.value).toBe(p.value);
    expect(field.error).toBe("");
  });

  it("swatches: a radio group; click and arrows pick", async () => {
    const p = await mount<BkColorPanel>(`<bk-color-panel value="#00ff00"></bk-color-panel>`);
    p.swatches = ["#ff0000", { color: "#00ff00", label: "Green" }, "#0000ff"];
    await p.updateComplete;
    const group = $(p, ".swatches");
    expect(group.getAttribute("role")).toBe("radiogroup");
    const radios = [...p.shadowRoot!.querySelectorAll<HTMLElement>(".swatch")];
    expect(radios.map((r) => r.getAttribute("aria-checked"))).toEqual(["false", "true", "false"]);
    expect(radios[0].getAttribute("aria-label")).toBe("Colour #ff0000");
    expect(radios[1].getAttribute("aria-label")).toBe("Green");
    expect(radios.map((r) => r.tabIndex)).toEqual([-1, 0, -1]);
    const log = record(p);
    radios[0].click();
    await p.updateComplete;
    expect(p.value).toBe("#ff0000");
    await key(radios[0], p, "ArrowLeft");
    expect(p.value).toBe("#0000ff");
    expect(log).toEqual(["input", "change", "input", "change"]);
  });
});

describe("bk-color-panel formats", () => {
  const segments = (p: BkColorPanel) => [...p.shadowRoot!.querySelectorAll("bk-segmented-item")].map((i) => i.getAttribute("value"));

  it("without formats every format is free; the switch writes the value again and fires input and change", async () => {
    const p = await mount<BkColorPanel>(`<bk-color-panel value="#ff0000"></bk-color-panel>`);
    expect(segments(p)).toEqual(["hex", "rgb", "hsl", "oklch"]);
    const log = record(p);
    const seg = $(p, "bk-segmented") as HTMLElement & { value: string };
    seg.value = "hsl";
    seg.dispatchEvent(new Event("input", { bubbles: true, composed: true }));
    seg.dispatchEvent(new Event("change", { bubbles: true, composed: true }));
    await p.updateComplete;
    expect(p.format).toBe("hsl");
    expect(p.value).toBe("hsl(0 100% 50%)");
    expect(log).toEqual(["input", "change"]);
  });

  it("formats limits the switch; one format shows none; a format outside the list falls back to the first", async () => {
    const two = await mount<BkColorPanel>(`<bk-color-panel formats="hex rgb" value="#ff0000"></bk-color-panel>`);
    expect(segments(two)).toEqual(["hex", "rgb"]);
    const one = await mount<BkColorPanel>(`<bk-color-panel formats="hex" format="oklch" value="oklch(0.628 0.258 29.2)"></bk-color-panel>`);
    expect($(one, "bk-segmented")).toBeNull();
    expect(one.format).toBe("hex");
    expect(one.value).toBe("#ff0000");
  });
});

describe("bk-input-color", () => {
  it("formats: the format that the user selects in the panel becomes the format of the field", async () => {
    const el = await mount<BkInputColor>(`<bk-input-color value="#ff0000"></bk-input-color>`);
    el.showPicker();
    await el.updateComplete;
    const panel = $(el, "bk-color-panel") as BkColorPanel;
    const log = record(el);
    const seg = $(panel, "bk-segmented") as HTMLElement & { value: string };
    seg.value = "rgb";
    seg.dispatchEvent(new Event("change", { bubbles: true, composed: true }));
    await el.updateComplete;
    expect(el.format).toBe("rgb");
    expect(el.value).toBe("rgb(255 0 0)");
    expect(log).toEqual(["input", "change"]);
    const locked = await mount<BkInputColor>(`<bk-input-color formats="hex" format="rgb" value="red"></bk-input-color>`);
    expect(locked.value).toBe("#ff0000");
  });

  it("normalises the value to the format and shows it in the box", async () => {
    const el = await mount<BkInputColor>(`<bk-input-color label="Colour" value="RED"></bk-input-color>`);
    expect(el.value).toBe("#ff0000");
    expect($(el, ".value").textContent).toBe("#ff0000");
    el.format = "oklch";
    await el.updateComplete;
    expect(el.value).toBe("oklch(0.628 0.258 29.2)");
    el.value = "nonsense";
    await el.updateComplete;
    expect(el.value).toBe("");
    expect($(el, ".value").textContent).toBe("No colour");
  });

  it("the box has no chevron: the swatch shows that it opens a colour panel", async () => {
    const el = await mount<BkInputColor>(`<bk-input-color label="Colour" value="#336699"></bk-input-color>`);
    expect(el.shadowRoot!.querySelector("bk-icon")).toBeNull();
  });

  it("opens the panel on click, focuses the area, Esc closes and returns focus", async () => {
    const el = await mount<BkInputColor>(`<bk-input-color label="Colour" value="#336699"></bk-input-color>`);
    const box = $(el, "#control");
    expect(box.getAttribute("aria-haspopup")).toBe("dialog");
    box.click();
    await el.updateComplete;
    await el.updateComplete;
    await settle();
    const pop = $(el, "[popover]");
    expect(pop.matches(":popover-open")).toBe(true);
    expect(box.getAttribute("aria-expanded")).toBe("true");
    const panel = $(el, "bk-color-panel") as BkColorPanel;
    expect(panel.shadowRoot!.activeElement).toBe(thumb(panel));
    await key(thumb(panel), el, "Escape");
    expect(pop.matches(":popover-open")).toBe(false);
    expect(el.shadowRoot!.activeElement).toBe(box);
  });

  it("keyboard on the box: ArrowDown opens", async () => {
    const el = await mount<BkInputColor>(`<bk-input-color label="Colour" value="#336699"></bk-input-color>`);
    await key($(el, "#control"), el, "ArrowDown");
    await el.updateComplete;
    expect($(el, "[popover]").matches(":popover-open")).toBe(true);
  });

  it("panel changes become the picker's value and events, once", async () => {
    const el = await mount<BkInputColor>(`<bk-input-color label="Colour" format="rgb" value="#ff0000"></bk-input-color>`);
    const log = record(el);
    el.showPicker();
    await el.updateComplete;
    await el.updateComplete;
    const panel = $(el, "bk-color-panel") as BkColorPanel;
    await key(thumb(panel), panel, "Home");
    await el.updateComplete;
    expect(el.value).toBe("rgb(255 255 255)");
    expect(log).toEqual(["input", "change"]);
  });

  it("form: submits the value, required, reset, disabled fieldset, label for", async () => {
    const form = await mount<HTMLFormElement>(`<form><fieldset>
      <label for="c">Accent</label>
      <bk-input-color id="c" name="accent" value="#00ff00"></bk-input-color>
      <bk-input-color name="other" required></bk-input-color>
    </fieldset></form>`);
    await settle();
    const [a, b] = form.querySelectorAll("bk-input-color");
    await a.updateComplete;
    expect(new FormData(form).get("accent")).toBe("#00ff00");
    expect(new FormData(form).has("other")).toBe(false);
    expect(b.checkValidity()).toBe(false);
    expect(b.validity.valueMissing).toBe(true);
    expect($(a, "#control").getAttribute("aria-label")).toBe("Accent, #00ff00");
    a.value = "#123456";
    await a.updateComplete;
    form.reset();
    await a.updateComplete;
    expect(a.value).toBe("#00ff00");
    form.querySelector("fieldset")!.disabled = true;
    await a.updateComplete;
    expect(($(a, "#control") as HTMLButtonElement).disabled).toBe(true);
  });
});

describe("bk-input-color text field extras", () => {
  it("clearable sets no colour, fires input and change, keeps focus on the trigger; the trigger still opens", async () => {
    const el = await mount<BkInputColor>(`<bk-input-color label="Highlight" value="#f3a712" clearable></bk-input-color>`);
    const log = record(el);
    const clear = $(el, "[part=clear-button]") as HTMLButtonElement;
    expect(clear.tabIndex).toBe(-1);
    expect(clear.closest("button#control")).toBeNull();
    clear.click();
    await el.updateComplete;
    expect(el.value).toBe("");
    expect($(el, ".value").textContent).toBe("No colour");
    expect(log).toEqual(["input", "change"]);
    expect(el.shadowRoot!.activeElement).toBe($(el, "#control"));
    expect($(el, "[part=clear-button]")).toBeNull();
    $(el, "#control").click();
    await el.updateComplete;
    await settle();
    expect($(el, "[popover]").matches(":popover-open")).toBe(true);
  });
});

describe("bk-input-color editable", () => {
  /** Types text into the field of `editable` and commits it (Enter or blur). */
  async function enter(el: BkInputColor, text: string) {
    const input = $(el, "input") as HTMLInputElement;
    input.value = text;
    input.dispatchEvent(new Event("input", { bubbles: true, composed: true }));
    input.dispatchEvent(new Event("change", { bubbles: true }));
    await el.updateComplete;
    return input;
  }

  it("the label names a text field in the box; the swatch opens the panel; the box has no chevron", async () => {
    const el = await mount<BkInputColor>(`<bk-input-color label="Colour" value="#336699" editable></bk-input-color>`);
    const input = $(el, "input") as HTMLInputElement;
    expect(input.id).toBe("control");
    expect(input.value).toBe("#336699");
    expect(el.shadowRoot!.querySelector("label")!.htmlFor).toBe("control");
    const pick = $(el, ".pick");
    expect(pick.getAttribute("aria-label")).toBe("Select colour");
    expect(el.shadowRoot!.querySelector(".chevron")).toBeNull();
    expect(pick.getAttribute("aria-haspopup")).toBe("dialog");
    pick.click();
    await el.updateComplete;
    await settle();
    expect($(el, "[popover]").matches(":popover-open")).toBe(true);
    expect(pick.getAttribute("aria-expanded")).toBe("true");
    const panel = $(el, "bk-color-panel") as BkColorPanel;
    await key(thumb(panel), el, "Escape");
    expect(el.shadowRoot!.activeElement).toBe(pick);
    await key(input, el, "ArrowDown");
    await settle();
    expect($(el, "[popover]").matches(":popover-open")).toBe(true);
  });

  it("commits a typed colour in the format and fires input and change once", async () => {
    const el = await mount<BkInputColor>(`<bk-input-color label="Colour" value="#000000" editable></bk-input-color>`);
    const log = record(el);
    const input = await enter(el, "#F00");
    expect(el.value).toBe("#ff0000");
    expect(input.value).toBe("#ff0000");
    expect(log).toEqual(["input", "change"]);
    await enter(el, "red");
    expect(log).toHaveLength(2);
    el.format = "rgb";
    await el.updateComplete;
    await enter(el, "#0000ff");
    expect(el.value).toBe("rgb(0 0 255)");
  });

  it("text that is not a colour stays with an error and makes the field invalid until the user corrects it", async () => {
    const el = await mount<BkInputColor>(`<bk-input-color label="Colour" value="#336699" editable></bk-input-color>`);
    const log = record(el);
    const input = await enter(el, "#12345");
    expect(el.value).toBe("#336699");
    expect(input.value).toBe("#12345");
    expect(el.checkValidity()).toBe(false);
    expect(el.validity.badInput).toBe(true);
    expect(input.getAttribute("aria-invalid")).toBe("true");
    expect($(el, "[part=error]").textContent!.trim()).toBe("Enter a valid colour.");
    expect(log).toEqual([]);
    await enter(el, "#123456");
    expect(el.value).toBe("#123456");
    expect(el.checkValidity()).toBe(true);
    expect($(el, "[part=error]")).toBeNull();
    expect(log).toEqual(["input", "change"]);
  });

  it("takes a hex colour without #, as the hex field of the panel does", async () => {
    const el = await mount<BkInputColor>(`<bk-input-color label="Colour" value="#000000" editable></bk-input-color>`);
    await enter(el, "abc");
    expect(el.value).toBe("#aabbcc");
    await enter(el, "336699");
    expect(el.value).toBe("#336699");
    expect(el.checkValidity()).toBe(true);
    await enter(el, "12345");
    expect(el.value).toBe("#336699");
    expect(el.validity.badInput).toBe(true);
  });

  it("Escape restores the last valid colour and removes the error; blur keeps the text and the error", async () => {
    const el = await mount<BkInputColor>(`<bk-input-color label="Colour" value="#336699" editable></bk-input-color>`);
    const input = await enter(el, "zzz");
    input.dispatchEvent(new FocusEvent("focusout", { bubbles: true, composed: true }));
    await el.updateComplete;
    expect(input.value).toBe("zzz");
    expect(el.hasAttribute("invalid")).toBe(true);
    expect($(el, "[part=error]").textContent!.trim()).toBe("Enter a valid colour.");
    let outside = 0;
    document.addEventListener("keydown", () => outside++, { once: true });
    await key(input, el, "Escape");
    await el.updateComplete;
    expect(outside).toBe(0); // the field took the key: a dialog around it stays open
    expect(input.value).toBe("#336699");
    expect(el.value).toBe("#336699");
    expect(el.checkValidity()).toBe(true);
    expect(el.hasAttribute("invalid")).toBe(false);
    expect($(el, "[part=error]")).toBeNull();
  });

  it("empty text sets no colour; a new value and a form reset replace the typed text", async () => {
    const form = await mount<HTMLFormElement>(`<form><bk-input-color name="c" label="Colour" value="#336699" editable></bk-input-color></form>`);
    const el = form.querySelector("bk-input-color")!;
    await el.updateComplete;
    await enter(el, " ");
    expect(el.value).toBe("");
    const input = await enter(el, "nope");
    el.value = "#00ff00";
    await el.updateComplete;
    expect(input.value).toBe("#00ff00");
    expect(el.checkValidity()).toBe(true);
    await enter(el, "nope");
    form.reset();
    await el.updateComplete;
    expect(input.value).toBe("#336699");
    expect(el.checkValidity()).toBe(true);
  });
});

describe("bk-input-color with a reference", () => {
  it("a button goes back to the colour of the start while the value differs", async () => {
    const el = await mount<BkInputColor>(`<bk-input-color label="Colour" reference="rgb(51 102 153)" value="#336699" clearable></bk-input-color>`);
    const log = record(el), reset = () => $(el, "[part=reset]");
    expect([reset(), el.matches(":state(differs)")]).toEqual([null, false]);
    el.value = "#00ff00";
    await el.updateComplete;
    expect(el.matches(":state(differs)")).toBe(true);
    expect(reset().getAttribute("aria-label")).toBe("Reset to #336699");
    const r = reset().getBoundingClientRect();
    expect(el.shadowRoot!.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2)?.closest("button")).toBe(reset());
    reset().click();
    await el.updateComplete;
    expect([el.value, log, reset()]).toEqual(["#336699", ["input", "change"], null]);
    expect(el.shadowRoot!.activeElement?.id).toBe("control");
    el.value = "#00ff00";
    el.disabled = true;
    await el.updateComplete;
    expect(reset()).toBe(null);
  });

  it("the clear button and the reset button stand close together", async () => {
    const el = await mount<BkInputColor>(`<bk-input-color label="Line" reference="#4f46e5" value="#16a34a" clearable></bk-input-color>`);
    const gap = $(el, "[part=reset]").getBoundingClientRect().left - $(el, "[part=clear-button]").getBoundingClientRect().right;
    expect(gap).toBeGreaterThanOrEqual(0);
    expect(gap).toBeLessThanOrEqual(2);
  });

  it("an empty reference is no colour, and its button replaces the clear button", async () => {
    const el = await mount<BkInputColor>(`<bk-input-color label="Tint" reference="" placeholder="As shot" value="#336699" clearable editable></bk-input-color>`);
    expect($(el, "[part=clear-button]")).toBe(null);
    expect($(el, "[part=reset]").getAttribute("aria-label")).toBe("Reset to As shot");
    $(el, "[part=reset]").click();
    await el.updateComplete;
    expect([el.value, $(el, "[part=reset]")]).toEqual(["", null]);
  });
});

describe("bk-input-color in a field row of bk-grid", () => {
  it("keeps the swatch as wide as it is high, before the text", async () => {
    const grid = await mount(`<bk-grid cols="3" min="none" style="width:460px">
      <bk-input-color editable size="sm" label="Accent" value="#3266e4" format="hex"></bk-input-color>
      <bk-input-color editable size="sm" label="Second accent" value="#3266e4" format="hex"></bk-input-color>
      <bk-input-color size="sm" label="Grey" value="#717175" format="hex"></bk-input-color></bk-grid>`);
    await settled(grid);
    for (const el of grid.querySelectorAll("bk-input-color")) {
      const swatch = $(el, ".box bk-swatch").getBoundingClientRect();
      const box = $(el, ".box").getBoundingClientRect();
      const text = ($(el, "input") ?? $(el, ".value")).getBoundingClientRect();
      expect(swatch.width).toBeGreaterThan(0);
      expect(swatch.width).toBeCloseTo(swatch.height, 0);
      // The same gap above, below and before the swatch.
      expect(swatch.left - box.left).toBeCloseTo(box.bottom - swatch.bottom, 0);
      expect(text.left).toBeGreaterThanOrEqual(swatch.right);
    }
  });
});

describe("bk-input-color open", () => {
  it("`open` tells if the panel is open, and opens and closes it, as on bk-select", async () => {
    const el = await mount<BkInputColor>(`<bk-input-color label="Colour" value="#336699"></bk-input-color>`);
    const pop = $(el, "[popover]");
    expect(el.open).toBe(false);
    el.showPicker();
    await settled(el);
    expect(el.matches("[open]")).toBe(true);
    el.open = false;
    await settled(el);
    expect(pop.matches(":popover-open")).toBe(false);
    el.open = true;
    await settled(el);
    expect(pop.matches(":popover-open")).toBe(true);
    pop.hidePopover();
    await settle();
    await settled(el);
    expect(el.open).toBe(false);
    el.disabled = true;
    el.open = true;
    await settled(el);
    expect(el.open).toBe(false);
  });

  it("Escape closes the panel also when the focus is outside it, and the app sees defaultPrevented", async () => {
    const el = await mount<BkInputColor>(`<bk-input-color label="Colour" value="#336699"></bk-input-color>`);
    el.open = true;
    await settled(el);
    const press = () => {
      const e = new KeyboardEvent("keydown", { key: "Escape", bubbles: true, composed: true, cancelable: true });
      document.body.dispatchEvent(e);
      return e.defaultPrevented;
    };
    expect(press()).toBe(true);
    await settled(el);
    expect(el.open).toBe(false);
    expect(press()).toBe(false);
  });
});
