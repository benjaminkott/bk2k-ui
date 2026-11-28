import { afterEach, describe, expect, it } from "vitest";
import { userEvent } from "vitest/browser";
import "./bk-swatch-group.js";
import type { BkSwatchGroup } from "./bk-swatch-group.js";

const options = `<option value="#e03131">Red</option><option value="#2f9e44">Green</option><option value="#1971c2">Blue</option>`;

async function mount(markup: string): Promise<HTMLElement> {
  const host = document.createElement("div");
  host.innerHTML = markup;
  document.body.append(host);
  for (const el of host.querySelectorAll("bk-swatch-group")) await (el as BkSwatchGroup).updateComplete;
  return host;
}
const radios = (el: BkSwatchGroup) => [...el.shadowRoot!.querySelectorAll<HTMLButtonElement>("[role=radio]")];
const checked = (el: BkSwatchGroup) => radios(el).map((r) => r.getAttribute("aria-checked") === "true");

afterEach(() => (document.body.innerHTML = ""));

describe("bk-swatch-group", () => {
  it("is a radio group of the colours, named by its label; each swatch is named by its colour", async () => {
    const host = await mount(`<bk-swatch-group label="Colour" hint="For lists" value="#2f9e44">${options}</bk-swatch-group>`);
    const el = host.querySelector<BkSwatchGroup>("bk-swatch-group")!;
    const group = el.shadowRoot!.querySelector("[role=radiogroup]")!;
    expect(group.getAttribute("aria-labelledby")).toBe("label");
    expect(el.shadowRoot!.getElementById("label")!.textContent).toBe("Colour");
    expect(group.getAttribute("aria-describedby")).toBe("hint");
    expect(radios(el).map((r) => r.getAttribute("aria-label"))).toEqual(["Red", "Green", "Blue"]);
    expect(checked(el)).toEqual([false, true, false]);
    // One tab stop: the chosen swatch.
    expect(radios(el).map((r) => r.tabIndex)).toEqual([-1, 0, -1]);
  });

  it("a click and the arrow keys choose; input and change fire; the focus follows", async () => {
    const host = await mount(`<bk-swatch-group label="Colour">${options}</bk-swatch-group>`);
    const el = host.querySelector<BkSwatchGroup>("bk-swatch-group")!;
    const events: string[] = [];
    el.addEventListener("input", () => events.push("input"));
    el.addEventListener("change", () => events.push("change"));
    radios(el)[0].click();
    await el.updateComplete;
    expect(el.value).toBe("#e03131");
    expect(events).toEqual(["input", "change"]);
    radios(el)[0].focus();
    await userEvent.keyboard("{ArrowRight}");
    await el.updateComplete;
    expect(el.value).toBe("#2f9e44");
    expect(el.shadowRoot!.activeElement).toBe(radios(el)[1]);
    await userEvent.keyboard("{End}");
    await el.updateComplete;
    expect(el.value).toBe("#1971c2");
    await userEvent.keyboard("{ArrowRight}");
    await el.updateComplete;
    expect(el.value).toBe("#e03131");
    // The same colour again changes nothing.
    events.length = 0;
    radios(el)[0].click();
    expect(events).toEqual([]);
  });

  it("clearable adds a swatch for no colour; colors takes the place of the options", async () => {
    const host = await mount(`<bk-swatch-group label="Colour" value="#1971c2" clearable none-label="Automatic">${options}</bk-swatch-group>`);
    const el = host.querySelector<BkSwatchGroup>("bk-swatch-group")!;
    expect(radios(el).map((r) => r.getAttribute("aria-label"))).toEqual(["Automatic", "Red", "Green", "Blue"]);
    radios(el)[0].click();
    await el.updateComplete;
    expect(el.value).toBe("");
    expect(checked(el)).toEqual([true, false, false, false]);
    el.colors = ["#000000", { color: "oklch(0.6 0.2 250)", label: "Calm blue" }];
    await el.updateComplete;
    expect(radios(el).map((r) => r.getAttribute("aria-label"))).toEqual(["Automatic", "Colour #000000", "Calm blue"]);
  });

  it("submits the colour, validates required, resets, and follows options that change", async () => {
    const host = await mount(`<form><bk-swatch-group name="color" label="Colour" required>${options}</bk-swatch-group></form>`);
    const form = host.querySelector("form")!;
    const el = host.querySelector<BkSwatchGroup>("bk-swatch-group")!;
    expect(form.checkValidity()).toBe(false);
    expect(new FormData(form).get("color")).toBeNull();
    radios(el)[2].click();
    await el.updateComplete;
    expect(form.checkValidity()).toBe(true);
    expect(new FormData(form).get("color")).toBe("#1971c2");
    form.reset();
    await el.updateComplete;
    expect(el.value).toBe("");
    el.querySelector("option")!.remove();
    await new Promise((r) => setTimeout(r, 0));
    await el.updateComplete;
    expect(radios(el).length).toBe(2);
  });

  it("disabled: nothing is chosen and no swatch takes focus", async () => {
    const host = await mount(`<bk-swatch-group label="Colour" disabled value="#e03131">${options}</bk-swatch-group>`);
    const el = host.querySelector<BkSwatchGroup>("bk-swatch-group")!;
    radios(el)[1].click();
    await el.updateComplete;
    expect(el.value).toBe("#e03131");
    expect(radios(el).every((r) => r.disabled && r.tabIndex === -1)).toBe(true);
  });
});
