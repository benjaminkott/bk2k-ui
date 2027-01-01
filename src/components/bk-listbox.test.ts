import { afterEach, describe, expect, it } from "vitest";
import { userEvent } from "vitest/browser";
import { html } from "lit";
// The icons that the tests name as an app would: the whole set.
import "../icons/core.js";
import "./bk-listbox.js";
import type { BkListbox } from "./bk-listbox.js";
import { frames } from "../test-utils.js";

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
  it("a selected option keeps its tint under the pointer", async () => {
    document.body.innerHTML = `<bk-listbox label="Fruit" value="a"><option value="a">Apple</option><option value="b">Banana</option></bk-listbox>`;
    const el = document.querySelector("bk-listbox") as BkListbox;
    await el.updateComplete;
    const row = options(el)[0];
    await userEvent.unhover(row);
    await new Promise((r) => setTimeout(r, 300));
    const mark = getComputedStyle(row).backgroundColor;
    expect(mark).not.toBe("rgba(0, 0, 0, 0)");
    await userEvent.hover(row);
    await new Promise((r) => setTimeout(r, 300));
    expect(getComputedStyle(row).backgroundColor).toBe(mark);
    expect(getComputedStyle(row).backgroundImage).toContain("gradient");
  });

  it("renders options from children with icons, descriptions, groups and disabled state", async () => {
    const el = await mount<BkListbox>(`<bk-listbox label="Role">
      <option value="viewer" data-icon="visibility" data-description="Can open and read">Viewer</option>
      <optgroup label="Admin"><option value="owner" disabled>Owner</option></optgroup>
    </bk-listbox>`);
    expect(list(el).getAttribute("aria-labelledby")).toBe("label");
    const [viewer, owner] = options(el);
    expect(viewer.querySelector("bk-icon.icon")!.getAttribute("name")).toBe("visibility");
    expect(viewer.querySelector(".description")!.textContent).toBe("Can open and read");
    expect(owner.getAttribute("aria-disabled")).toBe("true");
    const group = owner.closest("[role=group]")!;
    expect(el.shadowRoot!.getElementById(group.getAttribute("aria-labelledby")!)!.textContent).toBe("Admin");
  });

  it("takes options from the `options` property", async () => {
    const el = await mount<BkListbox>(`<bk-listbox aria-label="Lang"></bk-listbox>`);
    el.options = [{ value: "en", label: "English" }, { value: "de", label: "Deutsch", description: "German" }];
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

describe("bk-listbox: long lists", () => {
  const many = (n: number) => Array.from({ length: n }, (_, i) => ({ value: `v${i}`, label: `Item ${i + 1}` }));

  it("renders only a window of 10 000 options and keeps their place in the list", async () => {
    const el = await mount<BkListbox>(`<bk-listbox label="Items"></bk-listbox>`);
    el.options = many(10_000);
    await el.updateComplete;
    await frames(2);
    await el.updateComplete;
    expect(options(el).length).toBeLessThan(80);
    expect(options(el)[0].getAttribute("aria-setsize")).toBe("10000");
    expect(options(el)[0].getAttribute("aria-posinset")).toBe("1");
    expect(list(el).classList.contains("virtual")).toBe(true);
  });

  it("shows a far option when the key comes before the list knows its row height", async () => {
    const el = await mount<BkListbox>(`<bk-listbox label="Items" style="--bk-control-md: 61px"></bk-listbox>`);
    el.options = many(10_000);
    await el.updateComplete;
    list(el).focus();
    list(el).dispatchEvent(new KeyboardEvent("keydown", { key: "End", bubbles: true, composed: true, cancelable: true }));
    await el.updateComplete;
    await frames(3);
    await el.updateComplete;
    expect(active(el)).toBe("Item 10000");
  });

  it("keeps the active option rendered while the keyboard moves through the list", async () => {
    const el = await mount<BkListbox>(`<bk-listbox label="Items"></bk-listbox>`);
    el.options = many(10_000);
    await el.updateComplete;
    list(el).focus();
    await el.updateComplete;
    await press(el, "{End}");
    await frames(2);
    await el.updateComplete;
    expect(active(el)).toBe("Item 10000");
    const id = list(el).getAttribute("aria-activedescendant")!;
    expect(el.shadowRoot!.getElementById(id)!.getAttribute("aria-posinset")).toBe("10000");
    await press(el, "{Home}");
    await frames(2);
    await el.updateComplete;
    expect(active(el)).toBe("Item 1");
    await press(el, "{PageDown}");
    await el.updateComplete;
    expect(active(el)).toBe("Item 11");
    await press(el, " ");
    expect(el.value).toBe("v10");
  });
});

describe("bk-listbox: select all", () => {
  it("a tri-state row chooses all enabled options or none", async () => {
    const el = await mount<BkListbox>(`<bk-listbox label="Fruit" multiple select-all>${fruit}</bk-listbox>`);
    const all = () => options(el)[0];
    expect(all().textContent).toContain("Select all");
    expect(all().getAttribute("aria-checked")).toBe("false");
    expect(all().hasAttribute("aria-selected")).toBe(false);
    options(el)[1].click();
    await el.updateComplete;
    expect(all().getAttribute("aria-checked")).toBe("mixed");
    let changes = 0;
    el.addEventListener("change", () => changes++);
    all().click();
    await el.updateComplete;
    expect(el.values).toEqual(["Apple", "Banana", "Date", "Elderberry"]);
    expect(all().getAttribute("aria-checked")).toBe("true");
    expect(changes).toBe(1);
    // Keyboard: Home goes to the row, Space chooses none.
    list(el).focus();
    await press(el, "{Home}");
    expect(active(el)).toBe("Select all");
    await press(el, " ");
    expect(el.values).toEqual([]);
    expect(all().getAttribute("aria-checked")).toBe("false");
  });

  it("says it in German", async () => {
    const el = await mount<BkListbox>(`<div lang="de"><bk-listbox label="Obst" multiple select-all>${fruit}</bk-listbox></div>`);
    const lb = el.querySelector("bk-listbox")!;
    await lb.updateComplete;
    expect(options(lb)[0].textContent).toContain("Alle auswählen");
  });
});

describe("bk-listbox: load more", () => {
  it("fires loadmore at the end; loading shows a skeleton row and aria-busy", async () => {
    const el = await mount<BkListbox>(`<bk-listbox label="Items" style="--bk-listbox-max-height: 120px"></bk-listbox>`);
    const events: number[] = [];
    el.addEventListener("loadmore", (e) => events.push((e as CustomEvent<{ count: number }>).detail.count));
    el.options = Array.from({ length: 30 }, (_, i) => ({ value: `v${i}`, label: `Item ${i + 1}` }));
    await el.updateComplete;
    await frames(3);
    expect(events).toEqual([]);
    list(el).scrollTop = list(el).scrollHeight;
    await frames(3);
    expect(events).toEqual([30]);
    el.loading = true;
    await el.updateComplete;
    expect(list(el).getAttribute("aria-busy")).toBe("true");
    expect(el.shadowRoot!.querySelector(".loading-row bk-skeleton")).not.toBeNull();
    expect(el.shadowRoot!.querySelector("[role=status]")!.textContent).toContain("Loading more");
    el.options = [...el.options, { value: "x", label: "Next" }];
    el.loading = false;
    await el.updateComplete;
    list(el).scrollTop = list(el).scrollHeight;
    await frames(3);
    expect(events).toEqual([30, 31]);
  });

  it("a cancelled loadmore fires again only after the options change", async () => {
    const el = await mount<BkListbox>(`<bk-listbox label="Items"></bk-listbox>`);
    let count = 0;
    el.addEventListener("loadmore", (e) => {
      count++;
      e.preventDefault();
    });
    el.options = [{ value: "a", label: "A" }];
    await el.updateComplete;
    await frames(3);
    expect(count).toBe(1);
    el.loading = true;
    await el.updateComplete;
    el.loading = false;
    await el.updateComplete;
    await frames(3);
    expect(count).toBe(1);
    el.options = [{ value: "a", label: "A" }, { value: "b", label: "B" }];
    await el.updateComplete;
    await frames(3);
    expect(count).toBe(2);
  });
});

describe("bk-listbox activeValue", () => {
  it("is the value of the highlighted option while the list has focus, else undefined", async () => {
    const el = await mount<BkListbox>(`<bk-listbox label="Fruit">${fruit}</bk-listbox>`);
    expect(el.activeValue).toBeUndefined();
    el.focus();
    await el.updateComplete;
    expect(el.activeValue).toBe("Apple");
    await press(el, "{ArrowDown}");
    expect(el.activeValue).toBe("Banana");
    el.blur();
    await el.updateComplete;
    expect(el.activeValue).toBeUndefined();
  });

  it("renderOption draws the label part; the row keeps its role, id, selection and typeahead on the label text", async () => {
    const el = await mount<BkListbox>(`<bk-listbox label="Font" value="serif">
      <option value="serif" data-description="Classic">Serif</option><option value="sans">Sans</option><option value="mono">Mono</option>
    </bk-listbox>`);
    el.renderOption = (o, label) => html`<span class="face" data-font=${o.value}>${label}</span>`;
    await el.updateComplete;
    const rows = options(el);
    expect(rows.map((r) => r.querySelector(".label .face")?.getAttribute("data-font"))).toEqual(["serif", "sans", "mono"]);
    expect(rows[0].querySelector(".label")!.textContent!.trim()).toBe("Serif");
    expect(rows[0].getAttribute("role")).toBe("option");
    expect(rows[0].getAttribute("aria-selected")).toBe("true");
    expect(rows[0].querySelector(".description")!.textContent).toBe("Classic");
    expect(rows[0].querySelector(".check")).not.toBeNull();
    el.focus();
    await el.updateComplete;
    await press(el, "m");
    expect(active(el)).toBe("Mono");
    expect(list(el).getAttribute("aria-activedescendant")).toBe(options(el)[2].id);
    await press(el, "{Enter}");
    expect(el.value).toBe("mono");
    expect(options(el)[2].getAttribute("aria-selected")).toBe("true");
  });

  it("renderOption draws the rows of a long list too, and not the select-all row", async () => {
    const el = await mount<BkListbox>(`<bk-listbox label="Many" multiple select-all></bk-listbox>`);
    el.options = Array.from({ length: 500 }, (_, i) => ({ value: `f${i}`, label: `Font ${i}` }));
    el.renderOption = (_option, label) => html`<b class="face">${label}</b>`;
    await el.updateComplete;
    await frames(2);
    const rows = options(el);
    expect(rows.length).toBeLessThan(100);
    expect(rows[0].querySelector(".face")).toBeNull(); // "Select all"
    expect(rows[1].querySelector(".face")!.textContent).toBe("Font 0");
    expect(rows[1].getAttribute("aria-posinset")).toBe("1");
  });
});

describe("bk-listbox data-value", () => {
  afterEach(() => (document.body.innerHTML = ""));

  it("puts each option value on its row, not on the select-all row", async () => {
    const el = await mount<BkListbox>(`<bk-listbox label="Fruit" multiple select-all><option value="a">Apple</option><option value="b">Banana</option></bk-listbox>`);
    await el.updateComplete;
    const values = options(el).map((o) => o.dataset.value);
    expect(values).toEqual([undefined, "a", "b"]);
  });
});
