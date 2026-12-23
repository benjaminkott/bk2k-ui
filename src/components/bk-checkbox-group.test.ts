import { afterEach, describe, expect, it } from "vitest";
import "./bk-checkbox-group.js";
import type { BkCheckbox } from "./bk-checkbox.js";

const settle = () => new Promise((r) => setTimeout(r, 0));
async function mount<T extends HTMLElement>(markup: string): Promise<T> {
  const host = document.createElement("div");
  host.innerHTML = markup;
  document.body.append(host);
  await settle();
  await Promise.all([...host.querySelectorAll("*")].map((el) => (el as unknown as { updateComplete?: Promise<unknown> }).updateComplete));
  return host.firstElementChild as T;
}
const boxes = (el: Element) => [...el.querySelectorAll<BkCheckbox>("bk-checkbox")];
const input = (b: BkCheckbox) => b.shadowRoot!.querySelector("input")!;
const internals = (el: Element) => (el as unknown as { internals: ElementInternals }).internals;
async function flush(el: Element) {
  await settle();
  await Promise.all([el, ...el.querySelectorAll("*")].map((x) => (x as unknown as { updateComplete?: Promise<unknown> }).updateComplete));
}

const form = (attrs = "") => `<form><bk-checkbox-group name="topics" label="Topics" ${attrs}>
  <bk-checkbox value="a" checked>A</bk-checkbox><bk-checkbox value="b" name="own">B</bk-checkbox><bk-checkbox value="c" checked>C</bk-checkbox>
</bk-checkbox-group></form>`;

afterEach(() => {
  document.body.innerHTML = "";
});

describe("bk-checkbox-group", () => {
  it("variant=card shows every box as a card: bordered, check at the end, the checked one accent", async () => {
    const g = await mount<HTMLElement>(`<bk-checkbox-group label="Pick" variant="card">
      <bk-checkbox value="a" description="First option"><span slot="start" id="key">1</span>A</bk-checkbox>
      <bk-checkbox value="b" checked>B</bk-checkbox></bk-checkbox-group>`);
    const [a, b] = [...g.querySelectorAll<BkCheckbox>("bk-checkbox")];
    await flush(g);
    const label = (x: BkCheckbox) => x.shadowRoot!.querySelector("label")!;
    expect(getComputedStyle(label(a)).borderTopStyle).toBe("solid");
    const box = a.shadowRoot!.querySelector(".indicator")!.getBoundingClientRect();
    const text = a.shadowRoot!.querySelector(".text")!.getBoundingClientRect();
    expect(box.left).toBeGreaterThan(text.left);
    expect(document.getElementById("key")!.getBoundingClientRect().right).toBeLessThanOrEqual(text.left);
    expect(getComputedStyle(label(b)).backgroundColor).not.toBe(getComputedStyle(label(a)).backgroundColor);
    expect(Math.round(a.getBoundingClientRect().width)).toBe(Math.round(b.getBoundingClientRect().width));
    // A box can opt out, and a plain group draws no cards.
    a.variant = "default";
    await flush(g);
    expect(getComputedStyle(label(a)).borderTopStyle).toBe("none");
  });

  it("readonly keeps the checked boxes at full strength and takes no change", async () => {
    const g = await mount<HTMLElement & { value: string[] }>(`<bk-checkbox-group label="Pick" variant="card" readonly>
      <bk-checkbox value="a" checked>A</bk-checkbox><bk-checkbox value="b">B</bk-checkbox></bk-checkbox-group>`);
    await flush(g);
    const [, b] = [...g.querySelectorAll<BkCheckbox>("bk-checkbox")];
    let changes = 0;
    g.addEventListener("change", () => changes++);
    b.shadowRoot!.querySelector("input")!.click();
    await flush(g);
    expect(b.checked).toBe(false);
    expect(g.value).toEqual(["a"]);
    expect(changes).toBe(0);
    expect(b.shadowRoot!.querySelector("input")!.getAttribute("aria-readonly")).toBe("true");
    expect(getComputedStyle(b.shadowRoot!.querySelector("label")!).opacity).toBe("1");
  });

  it("is a named group; the boxes submit under the group's name only", async () => {
    const f = await mount<HTMLFormElement>(form());
    const el = f.querySelector("bk-checkbox-group")!;
    expect(internals(el).role).toBe("group");
    expect(internals(el).ariaLabel).toBe("Topics");
    expect(el.value).toEqual(["a", "c"]);
    expect(new FormData(f).getAll("topics")).toEqual(["a", "c"]);
    expect(new FormData(f).has("own")).toBe(false);
  });

  it("a click on a box updates the value and fires the group's input and change", async () => {
    const f = await mount<HTMLFormElement>(form());
    const el = f.querySelector("bk-checkbox-group")!;
    const events: string[] = [];
    el.addEventListener("input", (e) => events.push(`input:${(e.target as Element).localName}`));
    el.addEventListener("change", (e) => events.push(`change:${(e.target as Element).localName}`));
    let outer = 0;
    f.addEventListener("change", () => outer++);
    input(boxes(el)[1]).click();
    await flush(el);
    expect(el.value).toEqual(["a", "b", "c"]);
    expect(events).toEqual(["input:bk-checkbox-group", "change:bk-checkbox-group"]);
    expect(outer).toBe(1);
    expect(new FormData(f).getAll("topics")).toEqual(["a", "b", "c"]);
  });

  it("setting value checks the boxes; reset restores the initial value", async () => {
    const f = await mount<HTMLFormElement>(form());
    const el = f.querySelector("bk-checkbox-group")!;
    el.value = ["b"];
    await flush(el);
    expect(boxes(el).map((b) => b.checked)).toEqual([false, true, false]);
    f.reset();
    await flush(el);
    expect(el.value).toEqual(["a", "c"]);
    expect(boxes(el).map((b) => b.checked)).toEqual([true, false, true]);
  });

  it("validates required, min and max with their own messages", async () => {
    const f = await mount<HTMLFormElement>(form(`required`));
    const el = f.querySelector("bk-checkbox-group")!;
    el.value = [];
    await flush(el);
    expect(el.validity.valueMissing).toBe(true);
    expect(el.validationMessage).toBe("Check at least one option.");
    expect(f.checkValidity()).toBe(false);
    await flush(el);
    expect(el.invalid).toBe(false); // checkValidity() only answers
    expect(f.reportValidity()).toBe(false);
    await flush(el);
    expect(el.invalid).toBe(true);
    expect(boxes(el)[0].matches(":state(invalid)")).toBe(true);

    el.min = 2;
    el.value = ["a"];
    await flush(el);
    expect(el.validity.rangeUnderflow).toBe(true);
    expect(el.validationMessage).toBe("Check at least 2 options.");

    el.max = 2;
    el.value = ["a", "b", "c"];
    await flush(el);
    expect(el.validity.rangeOverflow).toBe(true);
    expect(el.validationMessage).toBe("Check at most 2 options.");

    el.value = ["a", "b"];
    await flush(el);
    expect(el.validity.valid).toBe(true);
    expect(el.invalid).toBe(false);
  });

  it("has no limit after the app removes max", async () => {
    const el = (await mount(form(`max="1"`))).firstElementChild as HTMLElementTagNameMap["bk-checkbox-group"];
    expect(el.checkValidity()).toBe(false);
    el.removeAttribute("max");
    await flush(el);
    expect(el.checkValidity()).toBe(true);
  });

  it("a box with its own required does not block the form", async () => {
    const f = await mount<HTMLFormElement>(`<form><bk-checkbox-group name="x"><bk-checkbox value="a" required>A</bk-checkbox></bk-checkbox-group></form>`);
    expect(f.checkValidity()).toBe(true);
  });

  it("disabled (own or from a fieldset) disables every box and submits nothing", async () => {
    const f = await mount<HTMLFormElement>(form(`disabled`));
    const el = f.querySelector("bk-checkbox-group")!;
    expect(boxes(el).every((b) => input(b).disabled && b.matches(":state(disabled)"))).toBe(true);
    expect(new FormData(f).has("topics")).toBe(false);

    const g = await mount<HTMLFormElement>(`<form><fieldset disabled>${form().replace(/<\/?form>/g, "")}</fieldset></form>`);
    const el2 = g.querySelector("bk-checkbox-group")!;
    expect(internals(el2).ariaDisabled).toBe("true");
    expect(boxes(el2).every((b) => input(b).disabled)).toBe(true);
    expect(new FormData(g).has("topics")).toBe(false);
  });

  it("restores a saved state", async () => {
    const f = await mount<HTMLFormElement>(form());
    const el = f.querySelector("bk-checkbox-group")!;
    (el as unknown as { formStateRestoreCallback(s: string): void }).formStateRestoreCallback(JSON.stringify(["b"]));
    await flush(el);
    expect(boxes(el).map((b) => b.checked)).toEqual([false, true, false]);
  });
});

describe("bk-checkbox-group: select all", () => {
  it("a tri-state box checks all enabled boxes or none", async () => {
    const f = await mount<HTMLFormElement>(`<form><bk-checkbox-group name="t" label="Topics" select-all>
      <bk-checkbox value="a" checked>A</bk-checkbox><bk-checkbox value="b">B</bk-checkbox><bk-checkbox value="c" disabled>C</bk-checkbox>
    </bk-checkbox-group></form>`);
    const group = f.querySelector("bk-checkbox-group")!;
    await flush(group);
    const all = group.shadowRoot!.querySelector<BkCheckbox>("bk-checkbox[part=select-all]")!;
    expect(all.textContent).toContain("Select all");
    expect(all.indeterminate).toBe(true);
    let changes = 0;
    group.addEventListener("change", () => changes++);
    input(all).click();
    await flush(group);
    expect(group.value).toEqual(["a", "b"]);
    expect(all.checked).toBe(true);
    expect(all.indeterminate).toBe(false);
    expect(changes).toBe(1);
    expect(new FormData(f).getAll("t")).toEqual(["a", "b"]);
    input(all).click();
    await flush(group);
    expect(group.value).toEqual([]);
    expect(all.checked).toBe(false);
  });

  it("cards with pictures are a grid; the arrow keys move the focus and keep the state", async () => {
    const pic = `<svg slot="media" viewBox="0 0 4 3"></svg>`;
    const g = await mount<HTMLElement & { value: string[] }>(`<bk-checkbox-group label="Pick" variant="card" orientation="horizontal"
      style="width:330px;--bk-checkbox-group-card-min-width:100px;--bk-checkbox-group-gap-inline:10px">
      ${["a", "b", "c", "d", "e"].map((v) => `<bk-checkbox value="${v}" ${v === "e" ? `aria-label="Only a picture"` : ""}>${pic}${v === "e" ? "" : v}</bk-checkbox>`).join("")}</bk-checkbox-group>`);
    await flush(g);
    await flush(g);
    const all = boxes(g);
    const rect = (x: Element) => x.getBoundingClientRect();
    expect(rect(all[3]).left).toBe(rect(all[0]).left);
    expect(rect(all[3]).width).toBe(rect(all[0]).width);
    expect(rect(all[3]).top).toBeGreaterThan(rect(all[0]).top);
    const press = (from: BkCheckbox, key: string) => input(from).dispatchEvent(new KeyboardEvent("keydown", { key, bubbles: true, composed: true, cancelable: true }));
    all[1].focus();
    press(all[1], "ArrowDown");
    expect(document.activeElement).toBe(all[4]);
    press(all[4], "ArrowLeft");
    expect(document.activeElement).toBe(all[3]);
    press(all[3], "ArrowUp");
    expect(document.activeElement).toBe(all[0]);
    expect(g.value).toEqual([]);
    // The name of a card with only a picture, and a click on the picture.
    expect(input(all[4]).getAttribute("aria-label")).toBe("Only a picture");
    all[4].querySelector<SVGElement>("svg")!.dispatchEvent(new MouseEvent("click", { bubbles: true, composed: true, cancelable: true }));
    await flush(g);
    expect(g.value).toEqual(["e"]);
  });

  it("the arrow keys do nothing in a group without pictures", async () => {
    const g = await mount<HTMLElement>(`<bk-checkbox-group label="Pick" variant="card" orientation="horizontal"><bk-checkbox value="a">A</bk-checkbox><bk-checkbox value="b">B</bk-checkbox></bk-checkbox-group>`);
    await flush(g);
    const [a] = boxes(g);
    a.focus();
    input(a).dispatchEvent(new KeyboardEvent("keydown", { key: "ArrowRight", bubbles: true, composed: true, cancelable: true }));
    expect(document.activeElement).toBe(a);
  });
});
