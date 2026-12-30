import { afterEach, describe, expect, it } from "vitest";
import { userEvent } from "vitest/browser";
import { html } from "lit";
// The icons that the tests name as an app would: the whole set.
import "../icons/core.js";
import "./bk-select.js";
import "../icons/flags/de.js";
import "../icons/flags/fr.js";
import "../icons/flags/pl.js";
import type { BkSelect, HighlightDetail } from "./bk-select.js";
import { frames } from "../test-utils.js";

// Anchored placement is under test here; the sheet below --bk-sheet-below has its own test.
document.documentElement.style.setProperty("--bk-sheet-below", "0px");
const settle = () => new Promise((r) => setTimeout(r, 0));
async function mount(markup: string): Promise<BkSelect> {
  const host = document.createElement("div");
  host.innerHTML = markup;
  document.body.append(host);
  await settle();
  const el = host.querySelector("bk-select")!;
  await el.updateComplete;
  return el;
}
const $ = (el: BkSelect, sel: string) => el.shadowRoot!.querySelector<HTMLElement>(sel)!;
const options = (el: BkSelect) => [...el.shadowRoot!.querySelectorAll<HTMLElement>("[role=option]")];

afterEach(() => {
  document.body.innerHTML = "";
});

describe("bk-select (shared listbox rows)", () => {
  it("fit: the box is as wide as its longest option, also in a narrow table cell; the name stays the chosen label", async () => {
    const el = await mount(`<bk-select fit size="sm" aria-label="Show"><option value="a">All</option><option value="v">Only values after the cut</option></bk-select>`);
    const cell = document.createElement("table");
    cell.innerHTML = "<tr><td style='width: 1px'></td></tr>";
    document.body.append(cell);
    cell.querySelector("td")!.append(el);
    await el.updateComplete;
    const long = [...el.shadowRoot!.querySelectorAll<HTMLElement>(".sizer")].find((s) => s.textContent!.includes("Only values"))!;
    const text = el.shadowRoot!.querySelector(".shown")!.getBoundingClientRect();
    expect(text.width).toBeGreaterThanOrEqual(long.getBoundingClientRect().width - 1);
    expect(long.getAttribute("aria-hidden")).toBe("true");
    // the chevron never covers the text (an auto table cell sizes fit-content to the min-content width)
    expect(text.right).toBeLessThanOrEqual($(el, ".chevron").getBoundingClientRect().left + 0.5);
    el.value = "v";
    await el.updateComplete;
    const shown = el.shadowRoot!.querySelector<HTMLElement>(".shown .value-text")!;
    expect(shown.scrollWidth).toBeLessThanOrEqual(shown.clientWidth);
  });

  it("shows data-icon and data-hint in the list, only the label in the box", async () => {
    const el = await mount(`<bk-select label="Role" value="b">
      <option value="a" data-icon="visibility" data-description="Can open and read">Viewer</option>
      <option value="b" data-description="Can change content">Editor</option></bk-select>`);
    expect(el.allOptions[0]).toMatchObject({ icon: "visibility", description: "Can open and read" });
    expect(options(el)[0].querySelector(".description")!.textContent).toBe("Can open and read");
    expect($(el, "#value").textContent!.trim()).toBe("Editor");
  });

  it("groups options under labelled role=group blocks", async () => {
    const el = await mount(`<bk-select label="Model"><optgroup label="Assistant"><option>Large</option></optgroup><option>Local</option></bk-select>`);
    const group = options(el)[0].closest("[role=group]")!;
    expect(el.shadowRoot!.getElementById(group.getAttribute("aria-labelledby")!)!.textContent).toBe("Assistant");
    expect(options(el)[1].closest("[role=group]")).toBeNull();
  });

  it("the popup is an overlay surface; clicking a disabled option keeps it open", async () => {
    const el = await mount(`<bk-select label="Fruit"><option>Apple</option><option disabled>Cherry</option></bk-select>`);
    await userEvent.click($(el, "[role=combobox]"));
    await el.updateComplete;
    const list = $(el, "[role=listbox]");
    expect(list.matches(":popover-open")).toBe(true);
    expect(getComputedStyle(list).boxShadow).not.toBe("none");
    options(el)[1].click();
    await el.updateComplete;
    expect(list.matches(":popover-open")).toBe(true);
    expect(el.value).toBe("Apple");
    await userEvent.keyboard("{Escape}");
    await el.updateComplete;
    expect(list.matches(":popover-open")).toBe(false);
  });

  it("the pointer moves the highlight; a click picks and closes", async () => {
    const el = await mount(`<bk-select label="Fruit"><option>Apple</option><option>Banana</option></bk-select>`);
    const changes: string[] = [];
    el.addEventListener("change", () => changes.push(el.value));
    el.showPicker();
    await el.updateComplete;
    await userEvent.hover(options(el)[1]);
    await el.updateComplete;
    expect(options(el)[1].classList.contains("active")).toBe(true);
    await userEvent.click(options(el)[1]);
    await el.updateComplete;
    expect(changes).toEqual(["Banana"]);
    expect($(el, "[role=combobox]").getAttribute("aria-expanded")).toBe("false");
  });
});

const many = Array.from({ length: 15 }, (_, i) => `<option value="o${i}">Option ${i}</option>`).join("");

describe("bk-select (shared choice field)", () => {
  it("PageDown and PageUp jump 10 enabled options; Home and End go to the ends", async () => {
    const el = await mount(`<bk-select label="Many">${many}</bk-select>`);
    const box = $(el, "[role=combobox]");
    box.focus();
    await userEvent.keyboard("{Enter}");
    await el.updateComplete;
    const active = () => box.getAttribute("aria-activedescendant")!.split("-opt-")[1];
    expect(active()).toBe("0");
    await userEvent.keyboard("{PageDown}");
    await el.updateComplete;
    expect(active()).toBe("10");
    await userEvent.keyboard("{PageDown}");
    await el.updateComplete;
    expect(active()).toBe("14");
    await userEvent.keyboard("{PageUp}");
    await el.updateComplete;
    expect(active()).toBe("4");
    await userEvent.keyboard("{Home}");
    await el.updateComplete;
    expect(active()).toBe("0");
  });

  it("renderOption draws the label part of the rows; the box shows the label text and typing matches it", async () => {
    const el = await mount(`<bk-select label="Font" value="serif"><option value="serif">Serif</option><option value="mono">Mono</option></bk-select>`);
    el.renderOption = (o, label) => html`<i class="face" data-value=${o.value}>${label}</i>`;
    const box = $(el, "[role=combobox]");
    box.focus();
    await userEvent.keyboard("m");
    await el.updateComplete;
    expect(options(el).map((o) => o.querySelector(".label .face")?.getAttribute("data-value"))).toEqual(["serif", "mono"]);
    expect(box.getAttribute("aria-activedescendant")).toBe(options(el)[1].id);
    await userEvent.keyboard("{Enter}");
    await el.updateComplete;
    expect(el.value).toBe("mono");
    expect(box.textContent).toContain("Mono");
    expect(box.querySelector(".face")).toBeNull();
  });

  it("renderValue draws the chosen option in the closed box; without it the box shows the label text", async () => {
    const el = await mount(`<bk-select label="Font" value="serif"><option value="serif">Serif</option><option value="mono">Mono</option></bk-select>`);
    el.renderValue = (o) => html`<i class="face" data-value=${o.value}>${o.label}</i>`;
    await el.updateComplete;
    const box = $(el, "[role=combobox]");
    expect(box.querySelector(".face")?.getAttribute("data-value")).toBe("serif");
    el.value = "mono";
    await el.updateComplete;
    expect(box.querySelector(".face")?.textContent).toBe("Mono");
    // The text of the template is the value in the name of the box.
    expect($(el, "#value").textContent!.trim()).toBe("Mono");
    el.renderValue = undefined;
    await el.updateComplete;
    expect(box.querySelector(".face")).toBeNull();
    expect(box.textContent).toContain("Mono");
  });

  it("open shows the state of the list; the app opens and closes it; toggle fires after each change", async () => {
    const el = await mount(`<bk-select label="Fruit"><option>Apple</option><option>Banana</option></bk-select>`);
    const states: string[] = [];
    let bubbled = 0;
    el.addEventListener("toggle", (e) => states.push(`${(e as ToggleEvent).oldState}>${(e as ToggleEvent).newState}`));
    document.body.addEventListener("toggle", () => bubbled++);
    expect(el.open).toBe(false);
    el.open = true;
    await el.updateComplete;
    await settle();
    expect($(el, "[role=listbox]").matches(":popover-open")).toBe(true);
    expect(el.hasAttribute("open")).toBe(true);
    expect(states).toEqual(["closed>open"]);
    el.open = false;
    await el.updateComplete;
    await settle();
    expect($(el, "[role=listbox]").matches(":popover-open")).toBe(false);
    expect(states).toEqual(["closed>open", "open>closed"]);
    // The user opens it: `open` follows.
    $(el, "[role=combobox]").click();
    await el.updateComplete;
    expect(el.open).toBe(true);
    await userEvent.keyboard("{Escape}");
    await el.updateComplete;
    expect(el.open).toBe(false);
    expect(el.hasAttribute("open")).toBe(false);
    expect(bubbled).toBe(0);
  });

  it("closes the list when focus moves elsewhere", async () => {
    const el = await mount(`<bk-select label="Fruit"><option>Apple</option><option>Banana</option></bk-select><button>after</button>`);
    el.focus();
    el.showPicker();
    await el.updateComplete;
    expect($(el, "[role=listbox]").matches(":popover-open")).toBe(true);
    document.querySelector("button")!.focus();
    await el.updateComplete;
    expect($(el, "[role=combobox]").getAttribute("aria-expanded")).toBe("false");
    expect($(el, "[role=listbox]").matches(":popover-open")).toBe(false);
  });

  it("a selected option wins over the placeholder, like a native select", async () => {
    const el = await mount(`<bk-select label="Fruit" placeholder="Pick…"><option>Apple</option><option selected>Banana</option></bk-select>`);
    expect(el.value).toBe("Banana");
    expect(el.defaultValue).toBe("Banana");
  });
});

describe("bk-select multiple", () => {
  it("the closed field shows the icon of each chosen option before its label", async () => {
    const el = await mount(`<bk-select label="Language" multiple>
      <option value="de" data-icon="flag-de" selected>German</option>
      <option value="fr" data-icon="flag-fr">French</option>
      <option value="ja" selected>Japanese</option>
      <option value="pl" data-icon="flag-pl" selected>Polish</option></bk-select>`);
    const value = $(el, "#value");
    expect(value.textContent!.trim()).toBe("German, Japanese, Polish");
    const icons = [...value.querySelectorAll("bk-icon")];
    expect(icons.map((i) => i.getAttribute("name"))).toEqual(["flag-de", "flag-pl"]);
    // Each icon stands directly before the label of its option.
    const textAfter = (node: Node): string => {
      let next = node.nextSibling;
      while (next && next.nodeType !== Node.TEXT_NODE) next = next.nextSibling;
      return next?.textContent ?? "";
    };
    expect(icons.map(textAfter)).toEqual(["German", "Polish"]);
    // The icons are decoration: the name of the field has the labels only.
    expect(icons.every((i) => i.label === "")).toBe(true);
  });

  it("the closed field without icons is the plain list of the labels", async () => {
    const el = await mount(`<bk-select label="Language" multiple><option value="de" selected>German</option><option value="pl" selected>Polish</option></bk-select>`);
    expect($(el, "#value").querySelector("bk-icon")).toBeNull();
    expect($(el, "#value").textContent!.trim()).toBe("German, Polish");
  });

  const fruits = `<option value="a">Apple</option><option value="b">Banana</option><option value="c" disabled>Cherry</option><option value="d">Date</option>`;

  it("starts empty; Enter and Space toggle options and the list stays open", async () => {
    const el = await mount(`<bk-select label="Fruit" multiple placeholder="Pick fruit">${fruits}</bk-select>`);
    const changes: string[][] = [];
    el.addEventListener("change", () => changes.push(el.values));
    expect(el.values).toEqual([]);
    expect($(el, "#value").textContent!.trim()).toBe("Pick fruit");
    const box = $(el, "[role=combobox]");
    box.focus();
    await userEvent.keyboard("{ArrowDown}");
    await el.updateComplete;
    expect($(el, "[role=listbox]").getAttribute("aria-multiselectable")).toBe("true");
    await userEvent.keyboard("{Enter}{ArrowDown}{ArrowDown} ");
    await el.updateComplete;
    expect(el.values).toEqual(["a", "d"]);
    expect(box.getAttribute("aria-expanded")).toBe("true");
    expect(options(el).map((o) => o.getAttribute("aria-selected"))).toEqual(["true", "false", "false", "true"]);
    expect($(el, "#value").textContent!.trim()).toBe("Apple, Date");
    await userEvent.keyboard("{Enter}");
    await el.updateComplete;
    expect(el.values).toEqual(["a"]);
    expect(changes).toEqual([["a"], ["a", "d"], ["a"]]);
    await userEvent.keyboard("{Tab}");
    await el.updateComplete;
    expect(box.getAttribute("aria-expanded")).toBe("false");
    expect(el.values).toEqual(["a"]); // Tab closes without a pick
  });

  it("a click toggles and keeps the list open; typing while closed opens the list at the match", async () => {
    const el = await mount(`<bk-select label="Fruit" multiple>${fruits}</bk-select>`);
    await userEvent.click($(el, "[role=combobox]"));
    await el.updateComplete;
    await userEvent.click(options(el)[1]);
    await userEvent.click(options(el)[0]);
    await el.updateComplete;
    expect(el.values).toEqual(["b", "a"]);
    expect($(el, "[role=listbox]").matches(":popover-open")).toBe(true);
    await userEvent.keyboard("{Escape}");
    await el.updateComplete;
    await userEvent.keyboard("d");
    await el.updateComplete;
    const box = $(el, "[role=combobox]");
    expect(box.getAttribute("aria-expanded")).toBe("true");
    expect(el.shadowRoot!.getElementById(box.getAttribute("aria-activedescendant")!)!.textContent).toContain("Date");
    expect(el.values).toEqual(["b", "a"]);
  });

  it("single: typing while closed opens the list at the match and fires no change (APG)", async () => {
    const el = await mount(`<bk-select label="Fruit">${fruits}</bk-select>`);
    const changes: string[] = [];
    el.addEventListener("change", () => changes.push(el.value));
    const before = el.value;
    $(el, "[role=combobox]").focus();
    await userEvent.keyboard("d");
    await el.updateComplete;
    const box = $(el, "[role=combobox]");
    expect(box.getAttribute("aria-expanded")).toBe("true");
    expect(el.shadowRoot!.getElementById(box.getAttribute("aria-activedescendant")!)!.textContent).toContain("Date");
    expect(el.value).toBe(before);
    expect(changes).toEqual([]);
    await userEvent.keyboard("{Enter}");
    await el.updateComplete;
    expect(el.value).toBe("d");
    expect(changes).toEqual(["d"]);
  });

  it("submits one form entry per value; selected options are the default; reset restores them", async () => {
    const form = document.createElement("form");
    form.innerHTML = `<bk-select name="f" label="Fruit" multiple><option value="a" selected>Apple</option><option value="b" selected>Banana</option><option value="d">Date</option></bk-select>`;
    document.body.append(form);
    await settle();
    const el = form.querySelector("bk-select")!;
    await el.updateComplete;
    expect(new FormData(form).getAll("f")).toEqual(["a", "b"]);
    el.values = ["d"];
    await el.updateComplete;
    expect(new FormData(form).getAll("f")).toEqual(["d"]);
    form.reset();
    await el.updateComplete;
    expect(el.values).toEqual(["a", "b"]);
  });

  it("required needs at least one value", async () => {
    const el = await mount(`<bk-select label="Fruit" multiple required>${fruits}</bk-select>`);
    expect(el.checkValidity()).toBe(false);
    el.values = ["b"];
    await el.updateComplete;
    expect(el.checkValidity()).toBe(true);
  });
});

describe("bk-select (shared text box)", () => {
  const fruits = `<option value="a">Apple</option><option value="b">Banana</option><option value="c">Cherry</option>`;

  it("clearable: the clear button sits next to the trigger, keeps the focus there and empties the value", async () => {
    const el = await mount(`<bk-select label="Fruit" placeholder="Pick…" clearable value="b">${fruits}</bk-select>`);
    const trigger = $(el, "[role=combobox]");
    const btn = $(el, ".clear");
    expect(btn.getAttribute("aria-label")).toBe("Clear");
    expect(btn.tabIndex).toBe(-1);
    expect(trigger.contains(btn)).toBe(false);
    trigger.focus();
    const events: string[] = [];
    el.addEventListener("input", () => events.push("input"));
    el.addEventListener("change", () => events.push("change"));
    await userEvent.click(btn);
    await el.updateComplete;
    expect(el.value).toBe("");
    expect(events).toEqual(["input", "change"]);
    expect(el.shadowRoot!.activeElement).toBe(trigger);
    expect(trigger.getAttribute("aria-expanded")).toBe("false");
    expect(el.shadowRoot!.querySelector(".clear")).toBeNull();
  });

  it("clearable with multiple empties all values; disabled shows no clear button", async () => {
    const el = await mount(`<bk-select label="Fruit" multiple clearable><option value="a" selected>Apple</option><option value="b" selected>Banana</option></bk-select>`);
    await userEvent.click($(el, ".clear"));
    await el.updateComplete;
    expect(el.values).toEqual([]);
    const off = await mount(`<bk-select label="Fruit" clearable disabled value="a">${fruits}</bk-select>`);
    expect(off.shadowRoot!.querySelector(".clear")).toBeNull();
  });

  it("prefix and suffix show next to the value and describe the trigger; a click on them opens the list", async () => {
    const el = await mount(`<bk-select label="Price" prefix="€" suffix="net" value="b" hint="Per month">${fruits}</bk-select>`);
    const trigger = $(el, "[role=combobox]");
    expect($(el, "[part=prefix]").textContent).toBe("€");
    expect($(el, "[part=suffix]").textContent).toBe("net");
    expect($(el, "[part=prefix]").getAttribute("aria-hidden")).toBe("true");
    expect(trigger.getAttribute("aria-describedby")).toBe("prefix suffix hint");
    // The trigger covers the prefix: a click at its place opens the list.
    await userEvent.click($(el, "[part=prefix]"), { force: true });
    await el.updateComplete;
    expect(trigger.getAttribute("aria-expanded")).toBe("true");
    expect(el.shadowRoot!.activeElement).toBe(trigger);
  });

  it("start and end slots render inside the box", async () => {
    const el = await mount(`<bk-select label="Fruit" value="a">${fruits}<span slot="start" id="s">S</span><span slot="end" id="e">E</span></bk-select>`);
    const slots = [...el.shadowRoot!.querySelectorAll<HTMLSlotElement>(".box slot[name]")].map((s) => [s.name, s.assignedElements().map((n) => n.id)]);
    expect(slots).toEqual([["start", ["s"]], ["end", ["e"]]]);
  });
});

describe("bk-select: an option with an empty value", () => {
  it("is chosen by the empty value, like a native select", async () => {
    const el = await mount(`<bk-select label="Model"><option value="">Default</option><option value="large">Large</option></bk-select>`);
    expect(el.value).toBe("");
    expect($(el, ".value-text").textContent).toBe("Default");
    el.showPicker();
    await el.updateComplete;
    expect(options(el).map((o) => o.getAttribute("aria-selected"))).toEqual(["true", "false"]);
    options(el)[1].click();
    await el.updateComplete;
    expect(el.value).toBe("large");
    el.value = "";
    await el.updateComplete;
    expect($(el, ".value-text").textContent).toBe("Default");
    expect(el.selectedIndex).toBe(0);
  });
});

describe("bk-select collapse", () => {
  it("folds to icon and chevron in a narrow container and keeps the value as name and tooltip", async () => {
    const wrap = document.createElement("div");
    wrap.style.cssText = "container-type: inline-size; width: 900px";
    wrap.innerHTML = `<bk-select aria-label="Sort by" value="name" size="sm" icon="sort" collapse><option value="name">Name</option><option value="size">Size</option></bk-select>`;
    document.body.append(wrap);
    const el = wrap.querySelector("bk-select") as BkSelect;
    await el.updateComplete;
    await settle();
    const text = el.shadowRoot!.querySelector(".value-text")!;
    const trigger = el.shadowRoot!.querySelector(".trigger")!;
    expect(getComputedStyle(text).position).not.toBe("absolute");
    const wide = el.getBoundingClientRect().width;
    wrap.style.width = "500px";
    await settle();
    expect(getComputedStyle(text).position).toBe("absolute"); // visually hidden, still read
    expect(text.textContent).toBe("Name");
    expect(el.getBoundingClientRect().width).toBeLessThan(wide);
    expect(trigger.getAttribute("title")).toBe("Name");
    wrap.remove();
  });
});

describe("bk-select: long lists, select all, load more", () => {
  const many = (n: number) => Array.from({ length: n }, (_, i) => ({ value: `v${i}`, label: `Item ${i + 1}` }));
  const trigger = (el: BkSelect) => $(el, "[role=combobox]");
  const activeRow = (el: BkSelect) => {
    const id = trigger(el).getAttribute("aria-activedescendant");
    return id ? el.shadowRoot!.getElementById(id) : null;
  };

  it("10 000 options: a window renders, End reaches the last option", async () => {
    const el = await mount(`<bk-select label="Item"></bk-select>`);
    el.options = many(10_000);
    el.value = "v5000";
    await el.updateComplete;
    trigger(el).focus();
    el.showPicker();
    await el.updateComplete;
    await frames(2);
    await el.updateComplete;
    expect(options(el).length).toBeLessThan(80);
    expect(activeRow(el)!.querySelector(".label")!.textContent).toBe("Item 5001");
    await userEvent.keyboard("{End}");
    await el.updateComplete;
    await frames(2);
    await el.updateComplete;
    expect(activeRow(el)!.getAttribute("aria-posinset")).toBe("10000");
    await userEvent.keyboard("{Enter}");
    await el.updateComplete;
    expect(el.value).toBe("v9999");
  });

  it("select-all with multiple: tri-state row on top", async () => {
    const el = await mount(`<bk-select label="Roles" multiple select-all>
      <option value="a">Alpha</option><option value="b">Bravo</option><option value="c" disabled>Charlie</option></bk-select>`);
    el.showPicker();
    await el.updateComplete;
    const all = () => options(el)[0];
    expect(all().getAttribute("aria-checked")).toBe("false");
    all().click();
    await el.updateComplete;
    expect(el.values).toEqual(["a", "b"]);
    expect(all().getAttribute("aria-checked")).toBe("true");
    options(el)[1].click();
    await el.updateComplete;
    expect(all().getAttribute("aria-checked")).toBe("mixed");
    expect(all().querySelector(".check")!.getAttribute("name")).toBe("remove");
  });

  it("fires loadmore when the end of the open list shows; loading adds a skeleton row", async () => {
    const el = await mount(`<bk-select label="Item"></bk-select>`);
    const counts: number[] = [];
    el.addEventListener("loadmore", (e) => counts.push((e as CustomEvent<{ count: number }>).detail.count));
    el.options = many(40);
    await el.updateComplete;
    await frames(2);
    expect(counts).toEqual([]);
    el.showPicker();
    await el.updateComplete;
    const popup = $(el, "[popover]");
    popup.scrollTop = popup.scrollHeight;
    await frames(3);
    expect(counts).toEqual([40]);
    el.loading = true;
    await el.updateComplete;
    expect(popup.querySelector(".loading-row")).not.toBeNull();
  });
});

describe("bk-select as a bottom sheet", () => {
  it("sheet=always opens the list at the bottom edge, full width; sheet=never keeps it anchored", async () => {
    const el = await mount(`<bk-select label="Role" sheet="always"><option value="a">Admin</option><option value="b">Editor</option></bk-select>`);
    el.showPicker();
    await el.updateComplete;
    const popup = $(el, "[popover]");
    expect(popup.hasAttribute("data-sheet")).toBe(true);
    await new Promise((r) => setTimeout(r, 400)); // the slide-in
    const r = popup.getBoundingClientRect();
    expect(Math.round(r.right - r.left)).toBe(document.documentElement.clientWidth);
    expect(Math.round(r.bottom)).toBe(window.innerHeight);
    const anchored = await mount(`<bk-select label="Role" sheet="never"><option value="a">Admin</option></bk-select>`);
    anchored.showPicker();
    await anchored.updateComplete;
    expect($(anchored, "[popover]").hasAttribute("data-sheet")).toBe(false);
  });
});


describe("bk-select unknown value", () => {
  it("a value that no option has reads as empty, like a native select: value, form value and box", async () => {
    const host = document.createElement("form");
    host.innerHTML = `<bk-select name="fruit" placeholder="Pick"><option value="a">Apple</option><option value="b">Banana</option></bk-select>`;
    document.body.append(host);
    const el = host.querySelector("bk-select")!;
    await el.updateComplete;
    el.value = "b";
    await el.updateComplete;
    expect(new FormData(host).get("fruit")).toBe("b");
    el.value = "zzz";
    await el.updateComplete;
    expect(el.value).toBe("");
    expect(el.selectedIndex).toBe(-1);
    expect(new FormData(host).get("fruit")).toBeNull();
    expect($(el, "[part=value]").textContent!.trim()).toBe("Pick");
  });

  it("a value set before its options load is chosen when the option comes", async () => {
    const el = await mount(`<bk-select name="fruit" placeholder="Pick"></bk-select>`);
    el.value = "b";
    await el.updateComplete;
    expect(el.value).toBe("");
    el.options = [{ value: "a", label: "Apple" }, { value: "b", label: "Banana" }];
    await el.updateComplete;
    expect(el.value).toBe("b");
    expect($(el, "[part=value]").textContent!.trim()).toBe("Banana");
  });
});

describe("bk-select field gaps", () => {
  afterEach(() => (document.body.innerHTML = ""));

  it("puts each option value on its row in data-value", async () => {
    const el = await mount(`<bk-select label="Country"><option value="de">Germany</option><optgroup label="West"><option value="fr">France</option></optgroup></bk-select>`);
    el.showPicker();
    await el.updateComplete;
    expect(options(el).map((o) => o.dataset.value)).toEqual(["de", "fr"]);
    const other = await mount(`<bk-select label="Code"></bk-select>`);
    other.options = [{ value: "x", label: "Ex" }];
    other.showPicker();
    await other.updateComplete;
    expect(options(other).map((o) => o.dataset.value)).toEqual(["x"]);
  });

  it("puts rich hint content in the description of the control", async () => {
    const { page } = await import("vitest/browser");
    const { settled } = await import("../testing.js");
    await mount(`<bk-select label="Box"><option value="a">A</option><span slot="hint">Use <code>storage-boxes</code></span></bk-select>`);
    await settled();
    await expect.element(page.getByRole("combobox", { name: /^Box/ })).toHaveAccessibleDescription("Use storage-boxes");
  });

  it("label-position start puts the label before the box, centred on it", async () => {
    const { settled } = await import("../testing.js");
    const el = await mount(`<bk-select label="Box" label-position="start"><option value="a">A</option></bk-select>`);
    await settled();
    const range = document.createRange();
    range.selectNodeContents($(el, "label"));
    const text = range.getBoundingClientRect();
    const box = $(el, "[part=box]").getBoundingClientRect();
    expect(text.right).toBeLessThanOrEqual(box.left);
    expect(Math.abs((text.top + text.bottom) / 2 - (box.top + box.bottom) / 2)).toBeLessThanOrEqual(1);
  });
});

describe("bk-select highlight", () => {
  /** Logs `highlight` with its value and the other events by name; `value` is the value of the field at that time. */
  function listen(el: BkSelect) {
    const log: string[] = [];
    el.addEventListener("highlight", (e) => log.push(`highlight ${(e as CustomEvent<HighlightDetail>).detail.value} (${el.value})`));
    for (const type of ["input", "change"]) el.addEventListener(type, () => log.push(type));
    el.addEventListener("toggle", (e) => log.push((e as ToggleEvent).newState));
    return { log, take: async () => { await el.updateComplete; await frames(2); return log.splice(0); } };
  }
  const fonts = `<option value="a">Alpha</option><option value="b">Beta</option><option value="x" disabled>Off</option><option value="c">Gamma</option>`;
  const press = (keys: string) => userEvent.keyboard(keys);

  it("a listener can change the field at once: no update in an update", async () => {
    const el = await mount(`<bk-select label="Font" value="b">${fonts}</bk-select>`);
    const warnings: string[] = [];
    const warn = console.warn;
    console.warn = (...args: unknown[]) => { warnings.push(args.join(" ")); };
    try {
      el.addEventListener("highlight", (e) => { el.label = `Font ${(e as CustomEvent<HighlightDetail>).detail.value}`; });
      el.focus();
      await press("{ArrowDown}");
      await el.updateComplete;
      await press("{ArrowDown}");
      await frames(2);
      expect(el.label).toBe("Font c");
      expect(warnings.filter((w) => w.includes("change-in-update") || w.includes("scheduled an update"))).toEqual([]);
    } finally {
      console.warn = warn;
    }
  });

  it("arrow keys and typing: fires for another option, not for the chosen one on open; Escape ends it once, before toggle", async () => {
    const el = await mount(`<bk-select label="Font" value="b">${fonts}</bk-select>`);
    const { take } = listen(el);
    el.focus();
    await press("{ArrowDown}");
    expect(await take()).toEqual(["open"]);
    await press("{ArrowDown}");
    expect(await take()).toEqual(["highlight c (b)"]);
    await press("{ArrowDown}"); // the end of the list
    el.requestUpdate();
    expect(await take()).toEqual([]);
    await press("{ArrowUp}"); // back on the chosen option: the preview follows
    expect(await take()).toEqual(["highlight b (b)"]);
    await press("a");
    expect(await take()).toEqual(["highlight a (b)"]);
    await press("{Escape}");
    expect(await take()).toEqual(["highlight undefined (b)", "closed"]);
    await press("{ArrowDown}{Escape}");
    expect(await take()).not.toContain("highlight undefined (b)");
  });

  it("the pointer moves it; a choice ends it before input and change, with the new value", async () => {
    const el = await mount(`<bk-select label="Font" value="b">${fonts}</bk-select>`);
    const { take } = listen(el);
    await userEvent.click($(el, "[role=combobox]"));
    await take();
    await userEvent.hover(options(el)[3]);
    expect(await take()).toEqual(["highlight c (b)"]);
    await userEvent.click(options(el)[3]);
    expect(await take()).toEqual(["highlight undefined (c)", "input", "change", "closed"]);
    // The same option again: no change, but the highlight of the other option still ends.
    await press("{ArrowDown}");
    await take();
    await press("{Home}");
    await press("{End}");
    await press("{Enter}");
    expect(await take()).toEqual(["highlight a (c)", "highlight c (c)", "highlight undefined (c)", "closed"]);
  });

  it("a light dismiss, a removed element and Tab end it too", async () => {
    const el = await mount(`<bk-select label="Font" value="a">${fonts}</bk-select>`);
    const { take } = listen(el);
    el.focus();
    await press("{ArrowDown}{ArrowDown}");
    expect((await take()).sort()).toEqual(["highlight b (a)", "open"]);
    $(el, "[popover]").hidePopover(); // as the browser does it on a click outside
    expect(await take()).toEqual(["highlight undefined (a)", "closed"]);
    await press("{ArrowDown}{ArrowDown}{Tab}");
    expect((await take()).slice(-4)).toEqual(["highlight undefined (b)", "input", "change", "closed"]);
    el.focus();
    await press("{ArrowDown}{ArrowDown}");
    expect(await take()).toContain("highlight c (b)");
    el.remove();
    expect(await take()).toContain("highlight undefined (b)");
  });

  it("nothing chosen: the option that the list opens on fires; it bubbles, is composed and not cancelable", async () => {
    const el = await mount(`<bk-select label="Font" placeholder="Choose…">${fonts}</bk-select>`);
    const seen: Event[] = [];
    el.parentElement!.addEventListener("highlight", (e) => seen.push(e));
    el.open = true;
    await el.updateComplete;
    expect((seen[0] as CustomEvent<HighlightDetail>).detail).toEqual({ value: "a" });
    expect([seen.length, seen[0].composed, seen[0].cancelable]).toEqual([1, true, false]);
  });

  it("multiple with select-all: the row of all gives no value, and a choice keeps the highlight", async () => {
    const el = await mount(`<bk-select label="Fonts" multiple select-all>${fonts}</bk-select>`);
    const { take } = listen(el);
    el.focus();
    await press("{ArrowDown}");
    expect(await take()).toEqual(["open"]); // on "Select all"
    await press("{ArrowDown}");
    expect(await take()).toEqual(["highlight a ()"]);
    await press("{Enter}");
    expect(await take()).toEqual(["input", "change"]);
    await press("{Home}");
    expect(await take()).toEqual(["highlight undefined (a)"]);
  });

  it("a virtual list gives the value of an option far down; options that change under the highlight fire the new value", async () => {
    const el = await mount(`<bk-select label="Item"></bk-select>`);
    const many = (prefix: string) => Array.from({ length: 1000 }, (_, i) => ({ value: `${prefix}${i}`, label: `Item ${i}` }));
    el.options = many("v");
    el.value = "v0";
    await el.updateComplete;
    const { take } = listen(el);
    el.focus();
    await press("{ArrowDown}{End}");
    expect((await take()).sort()).toEqual(["highlight v999 (v0)", "open"]);
    expect(options(el).length).toBeLessThan(100);
    el.options = [{ value: "v0", label: "Item 0" }, ...many("w").slice(1)];
    expect(await take()).toEqual(["highlight w999 (v0)"]);
  });
});
