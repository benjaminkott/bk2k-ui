import { afterEach, describe, expect, it } from "vitest";
import "./bk-radio-group.js";
import type { BkRadio } from "./bk-radio.js";
import type { BkRadioGroup } from "./bk-radio-group.js";

const settle = () => new Promise((r) => setTimeout(r, 0));
async function mount<T extends HTMLElement>(markup: string): Promise<T> {
  const host = document.createElement("div");
  host.innerHTML = markup;
  document.body.append(host);
  await settle();
  await Promise.all([...host.querySelectorAll("*")].map((el) => (el as unknown as { updateComplete?: Promise<unknown> }).updateComplete));
  return host.firstElementChild as T;
}
const radios = (el: Element) => [...el.querySelectorAll<BkRadio>("bk-radio")];
const internals = (el: Element) => (el as unknown as { internals: ElementInternals }).internals;
async function key(el: BkRadioGroup, target: Element, k: string) {
  target.dispatchEvent(new KeyboardEvent("keydown", { key: k, bubbles: true, composed: true, cancelable: true }));
  await el.updateComplete;
}

const group = (attrs = "") => `<bk-radio-group ${attrs}>
  <bk-radio value="a">A</bk-radio><bk-radio value="b">B</bk-radio><bk-radio value="c" disabled>C</bk-radio><bk-radio value="d">D</bk-radio>
</bk-radio-group>`;

afterEach(() => {
  document.body.innerHTML = "";
});

describe("bk-radio-group", () => {
  it("readonly keeps the choice at full strength, says so, and takes no new one", async () => {
    document.body.innerHTML = `<bk-radio-group label="Plan" value="a" readonly><bk-radio value="a">A</bk-radio><bk-radio value="b">B</bk-radio></bk-radio-group>`;
    const g = document.querySelector("bk-radio-group")!;
    await g.updateComplete;
    const [a, b] = [...g.querySelectorAll("bk-radio")];
    await Promise.all([a, b].map((r) => (r as unknown as { updateComplete: Promise<unknown> }).updateComplete));
    let changes = 0;
    g.addEventListener("change", () => changes++);
    (b as HTMLElement).click();
    b.dispatchEvent(new KeyboardEvent("keydown", { key: " ", bubbles: true, composed: true, cancelable: true }));
    await g.updateComplete;
    expect(g.value).toBe("a");
    expect(changes).toBe(0);
    expect(getComputedStyle(b).opacity).toBe("1");
  });

  it("is a radiogroup of radios with a roving tabindex", async () => {
    const el = await mount<BkRadioGroup>(group(`value="b" label="Mode"`));
    const r = radios(el);
    expect(internals(el).role).toBe("radiogroup");
    expect(internals(el).ariaLabel).toBe("Mode");
    expect(r.map((x) => internals(x).role)).toEqual(["radio", "radio", "radio", "radio"]);
    expect(r.map((x) => internals(x).ariaChecked)).toEqual(["false", "true", "false", "false"]);
    expect(r.map((x) => x.tabIndex)).toEqual([-1, 0, -1, -1]);
    expect(internals(r[2]).ariaDisabled).toBe("true");
  });

  it("without a value, Tab enters at the first enabled radio", async () => {
    const el = await mount<BkRadioGroup>(`<bk-radio-group><bk-radio value="x" disabled>X</bk-radio><bk-radio value="y">Y</bk-radio></bk-radio-group>`);
    expect(el.value).toBe("");
    expect(radios(el).map((x) => x.tabIndex)).toEqual([-1, 0]);
  });

  it("takes the initial value from a checked radio", async () => {
    const el = await mount<BkRadioGroup>(`<bk-radio-group><bk-radio value="x">X</bk-radio><bk-radio value="y" checked>Y</bk-radio></bk-radio-group>`);
    expect(el.value).toBe("y");
    expect(radios(el).map((x) => x.tabIndex)).toEqual([-1, 0]);
  });

  it("arrow keys move and select, wrap and skip disabled radios; Space selects", async () => {
    const el = await mount<BkRadioGroup>(group(`value="a"`));
    const r = radios(el);
    const events: string[] = [];
    el.addEventListener("input", () => events.push(`input:${el.value}`));
    el.addEventListener("change", (e) => events.push(`change:${el.value}:${e.bubbles && !e.composed}`));
    r[0].focus();
    await key(el, r[0], "ArrowDown");
    expect(el.value).toBe("b");
    expect(document.activeElement).toBe(r[1]);
    await key(el, r[1], "ArrowRight"); // skips disabled
    expect(el.value).toBe("d");
    expect(document.activeElement).toBe(r[3]);
    await key(el, r[3], "ArrowDown"); // wraps
    expect(el.value).toBe("a");
    await key(el, r[0], "ArrowLeft"); // wraps backwards
    expect(el.value).toBe("d");
    await key(el, r[3], "ArrowUp");
    expect(el.value).toBe("b");
    expect(events).toEqual(["input:b", "change:b:true", "input:d", "change:d:true", "input:a", "change:a:true", "input:d", "change:d:true", "input:b", "change:b:true"]);
    expect(r.map((x) => x.tabIndex)).toEqual([-1, 0, -1, -1]);

    const empty = await mount<BkRadioGroup>(`<bk-radio-group><bk-radio value="x">X</bk-radio></bk-radio-group>`);
    await key(empty, radios(empty)[0], " ");
    expect(empty.value).toBe("x");
  });

  it("Space on the checked radio fires nothing", async () => {
    const el = await mount<BkRadioGroup>(group(`value="a"`));
    let changes = 0;
    el.addEventListener("change", () => changes++);
    await key(el, radios(el)[0], " ");
    expect(changes).toBe(0);
  });

  it("click selects; disabled radios and groups ignore clicks", async () => {
    const el = await mount<BkRadioGroup>(group(`value="a"`));
    const r = radios(el);
    let changes = 0;
    el.addEventListener("change", () => changes++);
    r[2].click();
    await el.updateComplete;
    expect(el.value).toBe("a");
    r[1].click();
    await el.updateComplete;
    expect(el.value).toBe("b");
    expect(r[1].checked).toBe(true);
    expect(r[0].checked).toBe(false);
    expect(changes).toBe(1);
    el.disabled = true;
    await el.updateComplete;
    r[3].click();
    expect(el.value).toBe("b");
    expect(r.every((x) => x.tabIndex === -1)).toBe(true);
    expect(internals(el).ariaDisabled).toBe("true");
  });

  it("takes part in FormData and reset", async () => {
    const form = await mount<HTMLFormElement>(`<form>${group(`name="mode" value="a"`)}</form>`);
    const el = form.querySelector<BkRadioGroup>("bk-radio-group")!;
    expect(new FormData(form).get("mode")).toBe("a");
    radios(el)[1].click();
    await el.updateComplete;
    expect(new FormData(form).get("mode")).toBe("b");
    form.reset();
    await el.updateComplete;
    expect(el.value).toBe("a");
    expect(new FormData(form).get("mode")).toBe("a");
  });

  it("required is invalid until a radio is chosen", async () => {
    const form = await mount<HTMLFormElement>(`<form>${group(`name="mode" required label="Mode"`)}</form>`);
    const el = form.querySelector<BkRadioGroup>("bk-radio-group")!;
    expect(new FormData(form).get("mode")).toBeNull();
    expect(el.checkValidity()).toBe(false);
    expect(el.validity.valueMissing).toBe(true);
    expect(internals(el).ariaRequired).toBe("true");
    el.reportValidity();
    await el.updateComplete;
    expect(el.invalid).toBe(true);
    expect(el.shadowRoot!.querySelector("[part=error]")).not.toBeNull();
    radios(el)[0].click();
    await el.updateComplete;
    expect(el.checkValidity()).toBe(true);
    expect(el.invalid).toBe(false);
  });

  it("follows a disabled fieldset", async () => {
    const form = await mount<HTMLFormElement>(`<form><fieldset>${group(`name="m" value="a"`)}</fieldset></form>`);
    const el = form.querySelector<BkRadioGroup>("bk-radio-group")!;
    form.querySelector("fieldset")!.disabled = true;
    await el.updateComplete;
    expect(internals(el).ariaDisabled).toBe("true");
    expect(radios(el).every((x) => x.tabIndex === -1)).toBe(true);
    expect(new FormData(form).get("m")).toBeNull();
  });

  it("focus() goes to the checked radio; an outer label for focuses it too", async () => {
    const host = await mount<HTMLDivElement>(`<div><label for="g">Mode</label>${group(`id="g" value="d"`)}</div>`);
    const el = host.querySelector<BkRadioGroup>("bk-radio-group")!;
    el.focus();
    expect(document.activeElement).toBe(radios(el)[3]);
    (document.activeElement as HTMLElement).blur();
    host.querySelector("label")!.click();
    expect(document.activeElement).toBe(radios(el)[3]);
  });

  it("restores a saved state", async () => {
    const el = await mount<BkRadioGroup>(group(`value="a"`));
    (el as unknown as { formStateRestoreCallback(s: string): void }).formStateRestoreCallback("d");
    await el.updateComplete;
    expect(el.value).toBe("d");
    expect(radios(el)[3].checked).toBe(true);
  });

  it("description is the radio's description, not part of its name", async () => {
    const el = await mount<BkRadioGroup>(`<bk-radio-group variant="card"><bk-radio value="a" description="Second line">A</bk-radio></bk-radio-group>`);
    const r = radios(el)[0];
    expect(internals(r).ariaDescription).toBe("Second line");
    expect(r.shadowRoot!.querySelector("[part=description]")!.getAttribute("aria-hidden")).toBe("true");
    expect(internals(r).states.has("card")).toBe(true);
  });

  it("the radio circle matches the checkbox box", async () => {
    await import("./bk-checkbox.js");
    const host = await mount<HTMLDivElement>(`<div><bk-checkbox>C</bk-checkbox>${group()}</div>`);
    const box = host.querySelector("bk-checkbox")!.shadowRoot!.querySelector("[part=box]")!.getBoundingClientRect();
    const circle = radios(host)[0].shadowRoot!.querySelector("[part=control]")!.getBoundingClientRect();
    expect(circle.width).toBe(box.width);
    expect(circle.height).toBe(box.height);
    expect(radios(host)[0].getBoundingClientRect().height).toBeGreaterThanOrEqual(24);
  });

  it("horizontal cards that wrap keep the columns of a grid (time slots)", async () => {
    const el = await mount<BkRadioGroup>(`<bk-radio-group aria-label="Time" variant="card" orientation="horizontal">
      ${["09:00", "09:30", "10:00", "10:30", "11:00"].map((t) => `<bk-radio value="${t}">${t}</bk-radio>`).join("")}
    </bk-radio-group>`);
    el.style.width = "20rem";
    el.style.setProperty("--bk-radio-group-card-min-width", "6rem");
    await new Promise((r) => requestAnimationFrame(r));
    const boxes = radios(el).map((r) => r.getBoundingClientRect());
    // Three columns of the same width; the cards of the second row are in the first two columns.
    expect(boxes[3].top).toBeGreaterThan(boxes[0].top);
    expect(boxes[3].left).toBeCloseTo(boxes[0].left, 0);
    expect(boxes[4].left).toBeCloseTo(boxes[1].left, 0);
    expect(boxes[4].width).toBeCloseTo(boxes[1].width, 0);
    expect(boxes[0].width).toBeCloseTo(boxes[2].width, 0);
  });

  it("three cards side by side share the row", async () => {
    const el = await mount<BkRadioGroup>(`<bk-radio-group aria-label="Plan" variant="card" orientation="horizontal">
      <bk-radio value="a">A</bk-radio><bk-radio value="b">B</bk-radio><bk-radio value="c">C</bk-radio>
    </bk-radio-group>`);
    el.style.width = "60rem";
    await new Promise((r) => requestAnimationFrame(r));
    const boxes = radios(el).map((r) => r.getBoundingClientRect());
    expect(boxes[0].top).toBe(boxes[2].top);
    expect(boxes[2].right).toBeCloseTo(el.getBoundingClientRect().right, 0);
  });
});


it("selects, validates, submits and resets an empty-valued radio", async () => {
  const form = await mount<HTMLFormElement>(`<form><bk-radio-group label="Mode" name="mode" required value="other">
    <bk-radio value="">Default</bk-radio><bk-radio value="other">Other</bk-radio>
  </bk-radio-group></form>`);
  const g = form.querySelector("bk-radio-group")!;
  const [empty, other] = radios(g);
  empty.click();
  await g.updateComplete;
  await empty.updateComplete;
  expect(g.selected).toBe(empty);
  expect(empty.checked).toBe(true);
  expect(g.checkValidity()).toBe(true);
  expect(new FormData(form).get("mode")).toBe("");
  other.focus();
  await key(g, other, "ArrowUp");
  expect(g.selected).toBe(empty);
  form.reset();
  await g.updateComplete;
  expect(g.selected).toBe(other);
  expect(new FormData(form).get("mode")).toBe("other");
  g.value = "";
  await g.updateComplete;
  expect(g.selected).toBe(empty);
  expect(new FormData(form).get("mode")).toBe("");
});
