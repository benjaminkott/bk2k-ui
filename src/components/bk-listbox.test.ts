import { afterEach, describe, expect, it } from "vitest";
import { userEvent } from "vitest/browser";
import "./bk-listbox.js";
import type { BkListbox } from "./bk-listbox.js";

const settle = () => new Promise((r) => setTimeout(r, 0));
async function mount<T extends HTMLElement = HTMLElement>(markup: string): Promise<T> {
  const host = document.createElement("div");
  host.innerHTML = markup;
  document.body.append(host);
  await settle();
  await Promise.all([...host.querySelectorAll("*")].map((el) => (el as unknown as { updateComplete?: Promise<unknown> }).updateComplete));
  return host.firstElementChild as T;
}
const list = (el: BkListbox) => el.shadowRoot!.querySelector<HTMLElement>("[role=listbox]")!;
const options = (el: BkListbox) => [...el.shadowRoot!.querySelectorAll<HTMLElement>("[role=option]")];
/** Label of the active descendant. */
const active = (el: BkListbox) => {
  const id = list(el).getAttribute("aria-activedescendant");
  return id ? el.shadowRoot!.getElementById(id)!.querySelector(".label")!.textContent : null;
};
async function press(el: BkListbox, keys: string) {
  await userEvent.keyboard(keys);
  await el.updateComplete;
}

const fruit = `<option>Apple</option><option>Banana</option><option disabled>Cherry</option><option>Date</option><option>Elderberry</option>`;

afterEach(() => {
  document.body.innerHTML = "";
});

describe("bk-listbox", () => {
  it("renders options from children with icons, hints, groups and disabled state", async () => {
    const el = await mount<BkListbox>(`<bk-listbox label="Role">
      <option value="viewer" data-icon="visibility" data-hint="Can open and read">Viewer</option>
      <optgroup label="Admin"><option value="owner" disabled>Owner</option></optgroup>
    </bk-listbox>`);
    expect(list(el).getAttribute("aria-labelledby")).toBe("label");
    const [viewer, owner] = options(el);
    expect(viewer.querySelector("bk-icon.icon")!.getAttribute("name")).toBe("visibility");
    expect(viewer.querySelector(".hint")!.textContent).toBe("Can open and read");
    expect(owner.getAttribute("aria-disabled")).toBe("true");
    const group = owner.closest("[role=group]")!;
    expect(el.shadowRoot!.getElementById(group.getAttribute("aria-labelledby")!)!.textContent).toBe("Admin");
  });

  it("takes options from the `options` property", async () => {
    const el = await mount<BkListbox>(`<bk-listbox aria-label="Lang"></bk-listbox>`);
    el.options = [{ value: "en", label: "English" }, { value: "de", label: "Deutsch", hint: "German" }];
    el.value = "de";
    await el.updateComplete;
    expect(options(el).map((o) => o.getAttribute("aria-selected"))).toEqual(["false", "true"]);
    expect(list(el).getAttribute("aria-label")).toBe("Lang");
  });

  it("keyboard: arrows skip disabled, Home/End, typeahead, Space/Enter select", async () => {
    const el = await mount<BkListbox>(`<bk-listbox label="Fruit">${fruit}</bk-listbox>`);
    const events: string[] = [];
    el.addEventListener("input", () => events.push(`input:${el.value}`));
    el.addEventListener("change", () => events.push(`change:${el.value}`));
    el.focus();
    await el.updateComplete;
    expect(active(el)).toBe("Apple"); // nothing selected: the first enabled option
    await press(el, "{ArrowDown}");
    await press(el, "{ArrowDown}"); // skips Cherry
    expect(active(el)).toBe("Date");
    expect(el.value).toBe(""); // moving does not select
    await press(el, " ");
    expect(el.value).toBe("Date");
    await press(el, "{End}");
    expect(active(el)).toBe("Elderberry");
    await press(el, "{Home}");
    expect(active(el)).toBe("Apple");
    await press(el, "b");
    expect(active(el)).toBe("Banana");
    await press(el, "{Enter}");
    expect(el.value).toBe("Banana");
    expect(events).toEqual(["input:Date", "change:Date", "input:Banana", "change:Banana"]);
    await press(el, "{Enter}"); // same option again: no change
    expect(events.length).toBe(4);
  });

  it("starts on the selected option and scrolls PageUp/PageDown by ten", async () => {
    const many = Array.from({ length: 30 }, (_, i) => `<option value="o${i}">Option ${i}</option>`).join("");
    const el = await mount<BkListbox>(`<bk-listbox aria-label="Many" value="o12" style="--bk-listbox-max-height:200px">${many}</bk-listbox>`);
    el.focus();
    await el.updateComplete;
    expect(active(el)).toBe("Option 12");
    await press(el, "{PageDown}");
    expect(active(el)).toBe("Option 22");
    await press(el, "{PageUp}");
    expect(active(el)).toBe("Option 12");
  });

  it("click selects and focuses the list without a focus ring", async () => {
    const el = await mount<BkListbox>(`<bk-listbox label="Fruit">${fruit}</bk-listbox>`);
    await userEvent.click(options(el)[1]);
    await el.updateComplete;
    expect(el.value).toBe("Banana");
    expect(el.shadowRoot!.activeElement).toBe(list(el));
    expect(getComputedStyle(options(el)[1]).outlineStyle).toBe("none");
    options(el)[2].click(); // disabled (Playwright refuses to click aria-disabled)
    await el.updateComplete;
    expect(el.value).toBe("Banana");
  });

  it("multiple: Space toggles, Shift+arrows select a range, Ctrl+A all, Shift+click a range", async () => {
    const el = await mount<BkListbox>(`<bk-listbox multiple label="Fruit" name="f">${fruit}</bk-listbox>`);
    expect(list(el).getAttribute("aria-multiselectable")).toBe("true");
    el.focus();
    await el.updateComplete;
    await press(el, " ");
    await press(el, "{ArrowDown}");
    await press(el, " ");
    expect(el.values).toEqual(["Apple", "Banana"]);
    await press(el, " "); // toggles Banana off
    expect(el.values).toEqual(["Apple"]);
    await press(el, "{Shift>}{ArrowDown}{ArrowDown}{/Shift}"); // range from Banana (last toggled) to Elderberry, Cherry is disabled
    expect(el.values).toEqual(["Banana", "Date", "Elderberry"]);
    await press(el, "{Control>}a{/Control}");
    expect(el.values).toEqual(["Apple", "Banana", "Date", "Elderberry"]);
    await press(el, "{Control>}a{/Control}");
    expect(el.values).toEqual([]);
    await userEvent.click(options(el)[0]);
    await userEvent.keyboard("{Shift>}");
    await userEvent.click(options(el)[3]);
    await userEvent.keyboard("{/Shift}");
    await el.updateComplete;
    expect(el.values).toEqual(["Apple", "Banana", "Date"]);
  });

  it("is form-associated: value, values, required, reset", async () => {
    const form = await mount<HTMLFormElement>(`<form>
      <bk-listbox name="one" required aria-label="One"><option value="a">A</option><option value="b">B</option></bk-listbox>
      <bk-listbox name="many" multiple aria-label="Many"><option value="x" selected>X</option><option value="y" selected>Y</option><option value="z">Z</option></bk-listbox>
    </form>`);
    const [one, many] = form.querySelectorAll<BkListbox>("bk-listbox");
    expect(one.checkValidity()).toBe(false);
    expect(one.validity.valueMissing).toBe(true);
    expect(new FormData(form).getAll("many")).toEqual(["x", "y"]);
    one.value = "b";
    many.values = ["z"];
    await one.updateComplete;
    await many.updateComplete;
    expect(one.checkValidity()).toBe(true);
    expect(new FormData(form).get("one")).toBe("b");
    expect(new FormData(form).getAll("many")).toEqual(["z"]);
    form.reset();
    await one.updateComplete;
    await many.updateComplete;
    expect(one.value).toBe("");
    expect(many.values).toEqual(["x", "y"]);
  });

  it("disabled: not focusable and not selectable", async () => {
    const el = await mount<BkListbox>(`<bk-listbox disabled aria-label="Off">${fruit}</bk-listbox>`);
    expect(list(el).getAttribute("tabindex")).toBe("-1");
    expect(list(el).getAttribute("aria-disabled")).toBe("true");
    options(el)[0].click();
    expect(el.value).toBe("");
  });

  it("keyboard focus shows the ring on the highlighted option", async () => {
    const before = await mount<HTMLButtonElement>(`<button>before</button><bk-listbox label="Fruit">${fruit}</bk-listbox>`);
    const lb = document.querySelector<BkListbox>("bk-listbox")!;
    before.focus();
    await userEvent.keyboard("{Tab}");
    await lb.updateComplete;
    const opt = lb.shadowRoot!.querySelector<HTMLElement>("[role=option].active")!;
    expect(getComputedStyle(opt).outlineStyle).not.toBe("none");
  });
});
