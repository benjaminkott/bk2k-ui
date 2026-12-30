import { afterEach, describe, expect, it, vi } from "vitest";
import { userEvent } from "vitest/browser";
import { html } from "lit";
import "./bk-combobox.js";
import "../icons/core.js";
import { matchRanges, type BkCombobox, type ComboboxOption, type HighlightDetail } from "./bk-combobox.js";
import { frames } from "../test-utils.js";

const settle = () => new Promise((r) => setTimeout(r, 0));
async function mount(markup: string): Promise<BkCombobox> {
  const host = document.createElement("div");
  host.innerHTML = markup;
  document.body.append(host);
  await settle();
  const el = host.querySelector("bk-combobox")!;
  await el.updateComplete;
  return el;
}
const $ = (el: BkCombobox, sel: string) => el.shadowRoot!.querySelector<HTMLElement>(sel)!;
const input = (el: BkCombobox) => $(el, "input") as HTMLInputElement;
const options = (el: BkCombobox) => [...el.shadowRoot!.querySelectorAll<HTMLElement>("[role=option]")];
const labels = (el: BkCombobox) => options(el).map((o) => o.querySelector(".label")!.textContent!.trim());
const popupOpen = (el: BkCombobox) => $(el, "[popover]").matches(":popover-open");
const active = (el: BkCombobox) => {
  const id = input(el).getAttribute("aria-activedescendant");
  return id ? el.shadowRoot!.getElementById(id)!.querySelector(".label")!.textContent!.trim() : null;
};
const tags = (el: BkCombobox) => [...el.shadowRoot!.querySelectorAll("bk-chip")].map((c) => c.textContent!.trim());
async function type(el: BkCombobox, keys: string) {
  await userEvent.keyboard(keys);
  await el.updateComplete;
}

const fruits = `<option value="apple">Apple</option><option value="banana">Banana</option>
  <option value="cherry" disabled>Cherry</option><option value="creme">Crème brûlée</option>`;

afterEach(() => {
  document.body.innerHTML = "";
});

describe("matchRanges", () => {
  it("ignores case and diacritics and maps back to the original text", () => {
    expect(matchRanges("Crème brûlée", "creme")).toEqual([[0, 5]]);
    expect(matchRanges("Zürich", "ZUR")).toEqual([[0, 3]]);
    expect(matchRanges("Ada Lindholm", "lind ada")).toEqual([[0, 3], [4, 8]]);
    expect(matchRanges("Apple", "x")).toBeNull();
    expect(matchRanges("Apple", " ")).toEqual([]);
  });
});

describe("bk-combobox", () => {
  it("a long list of option children and a value right after render once, without a second update in the first", async () => {
    const warn = vi.spyOn(console, "warn");
    const el = await mount(`<bk-combobox aria-label="Code"></bk-combobox>`);
    el.innerHTML = Array.from({ length: 145 }, (_, i) => `<option value="${i}" data-description="Code ${i}">Item ${i}</option>`).join("");
    el.value = "114";
    await el.updateComplete;
    await frames(2);
    await el.updateComplete;
    expect(warn.mock.calls.filter((c) => String(c[0]).includes("scheduled an update"))).toEqual([]);
    expect(el.value).toBe("114");
  });

  it("is an APG combobox: input with role combobox pointing at a listbox popup", async () => {
    const el = await mount(`<bk-combobox label="Fruit">${fruits}</bk-combobox>`);
    const i = input(el);
    expect(i.getAttribute("role")).toBe("combobox");
    expect(i.getAttribute("aria-autocomplete")).toBe("list");
    expect(i.getAttribute("aria-expanded")).toBe("false");
    expect(el.shadowRoot!.getElementById(i.getAttribute("aria-controls")!)!.getAttribute("role")).toBe("listbox");
    expect(i.labels![0].textContent).toContain("Fruit");
  });

  it("keyboard: Down opens and moves, Up moves back, Enter picks and closes, disabled options are skipped", async () => {
    const el = await mount(`<bk-combobox label="Fruit">${fruits}</bk-combobox>`);
    input(el).focus();
    await type(el, "{ArrowDown}");
    expect(popupOpen(el)).toBe(true);
    expect(input(el).getAttribute("aria-expanded")).toBe("true");
    expect(active(el)).toBe("Apple");
    await type(el, "{ArrowDown}{ArrowDown}");
    expect(active(el)).toBe("Crème brûlée");
    await type(el, "{ArrowUp}");
    expect(active(el)).toBe("Banana");
    await type(el, "{Enter}");
    expect(el.value).toBe("banana");
    expect(input(el).value).toBe("Banana");
    expect(popupOpen(el)).toBe(false);
  });

  it("keyboard: Alt+Down opens without a highlight, Up on a closed list highlights the last option, Esc closes then clears", async () => {
    const el = await mount(`<bk-combobox label="Fruit" value="apple">${fruits}</bk-combobox>`);
    input(el).focus();
    await type(el, "{Alt>}{ArrowDown}{/Alt}");
    expect(popupOpen(el)).toBe(true);
    expect(active(el)).toBe("Apple"); // the chosen option
    await type(el, "{Escape}");
    expect(popupOpen(el)).toBe(false);
    expect(el.value).toBe("apple");
    await type(el, "{ArrowUp}");
    expect(active(el)).toBe("Crème brûlée");
    await type(el, "{Alt>}{ArrowUp}{/Alt}");
    expect(popupOpen(el)).toBe(false);
    await type(el, "{Escape}");
    expect(el.value).toBe("");
    expect(input(el).value).toBe("");
  });

  it("PageDown and PageUp jump 10 options; from no highlight they start at the first or last option", async () => {
    const many = Array.from({ length: 15 }, (_, i) => `<option value="o${i}">Option ${i}</option>`).join("");
    const el = await mount(`<bk-combobox label="Many">${many}</bk-combobox>`);
    input(el).focus();
    await type(el, "{Alt>}{ArrowDown}{/Alt}");
    expect(active(el)).toBeNull();
    await type(el, "{PageDown}");
    expect(active(el)).toBe("Option 9");
    await type(el, "{PageDown}");
    expect(active(el)).toBe("Option 14");
    await type(el, "{Escape}{Alt>}{ArrowDown}{/Alt}{PageUp}");
    expect(active(el)).toBe("Option 5");
  });

  it("Escape on an open list is consumed: a surrounding handler sees defaultPrevented", async () => {
    const el = await mount(`<bk-combobox label="Fruit">${fruits}</bk-combobox>`);
    const seen: string[] = [];
    const log = (e: KeyboardEvent) => { if (e.key === "Escape") seen.push(String(e.defaultPrevented)); };
    document.body.addEventListener("keydown", log);
    try {
      input(el).focus();
      await type(el, "{ArrowDown}{Escape}");
      expect(seen).toEqual(["true"]);
      expect(popupOpen(el)).toBe(false);
    } finally {
      document.body.removeEventListener("keydown", log);
    }
  });

  it("renderOption gets the label with the match marked; the filter and the field keep the label text", async () => {
    const el = await mount(`<bk-combobox label="Fruit">${fruits}</bk-combobox>`);
    el.renderOption = (o, label) => html`<span class="face" data-value=${o.value}>${label}</span>`;
    input(el).focus();
    await type(el, "cre");
    expect(labels(el)).toEqual(["Crème brûlée"]);
    const face = options(el)[0].querySelector(".label .face")!;
    expect(face.getAttribute("data-value")).toBe("creme");
    expect(face.querySelector("mark")!.textContent).toBe("Crè");
    expect(input(el).getAttribute("aria-activedescendant")).toBe(options(el)[0].id);
    await type(el, "{Enter}");
    expect(el.value).toBe("creme");
    expect(input(el).value).toBe("Crème brûlée");
  });

  it("typing filters case and diacritic insensitive, marks the match and highlights the first option", async () => {
    const el = await mount(`<bk-combobox label="Fruit">${fruits}</bk-combobox>`);
    input(el).focus();
    await type(el, "CREME");
    expect(popupOpen(el)).toBe(true);
    expect(labels(el)).toEqual(["Crème brûlée"]);
    expect(options(el)[0].querySelector("mark")!.textContent).toBe("Crème");
    expect(active(el)).toBe("Crème brûlée");
    expect(el.query).toBe("CREME");
    await type(el, "{Enter}");
    expect(el.value).toBe("creme");
  });

  it("Home and End stay in the text field", async () => {
    const el = await mount(`<bk-combobox label="Fruit">${fruits}</bk-combobox>`);
    input(el).focus();
    await type(el, "ban{Home}");
    expect(input(el).selectionStart).toBe(0);
    expect(active(el)).toBe("Banana");
    await type(el, "{End}");
    expect(input(el).selectionStart).toBe(3);
  });

  it("shows the empty row and announces it when nothing matches", async () => {
    const el = await mount(`<bk-combobox label="Fruit">${fruits}</bk-combobox>`);
    input(el).focus();
    await type(el, "xyz");
    expect(options(el)).toHaveLength(0);
    expect($(el, ".message-row").textContent).toContain("No results");
    expect($(el, "[role=status]").textContent).toContain("No results");
  });

  it("blur discards text that matches no option and takes text that matches one", async () => {
    const el = await mount(`<bk-combobox label="Fruit" value="apple">${fruits}</bk-combobox><button>after</button>`);
    input(el).focus();
    input(el).select();
    await type(el, "xyz{Tab}");
    expect(el.value).toBe("apple");
    expect(input(el).value).toBe("Apple");
    input(el).focus();
    input(el).select();
    await type(el, "banana{Tab}");
    expect(el.value).toBe("banana");
  });

  it("allow-custom: free text becomes the value on Enter", async () => {
    const el = await mount(`<bk-combobox label="Fruit" allow-custom>${fruits}</bk-combobox>`);
    const changes: string[] = [];
    el.addEventListener("change", () => changes.push(el.value));
    input(el).focus();
    await type(el, "Mango");
    expect(active(el)).toBeNull(); // no automatic highlight: Enter takes the text
    await type(el, "{Enter}");
    expect(el.value).toBe("Mango");
    expect(changes).toEqual(["Mango"]);
  });

  it("allow-custom: an Add row commits the typed text; add-label and German", async () => {
    const el = await mount(`<bk-combobox label="Fruit" allow-custom>${fruits}</bk-combobox>`);
    input(el).focus();
    await type(el, "Ap");
    expect(labels(el)).toEqual(["Apple", "Add “Ap”"]);
    expect(options(el)[1].querySelector("bk-icon.icon")!.getAttribute("name")).toBe("add");
    await type(el, "ple");
    expect(labels(el)).toEqual(["Apple"]); // exact match: no Add row
    await type(el, "{Backspace}{Backspace}{Backspace}");
    await userEvent.click(options(el)[1]);
    await el.updateComplete;
    expect(el.value).toBe("Ap");
    expect(input(el).value).toBe("Ap");
    expect(popupOpen(el)).toBe(false);

    el.addLabel = "Use {query}";
    el.setAttribute("lang", "de");
    await type(el, "{Backspace}x");
    expect(labels(el)).toEqual(["Use Ax"]);
    el.addLabel = "";
    await el.updateComplete;
    expect(labels(el)).toEqual(["„Ax“ hinzufügen"]);
    await type(el, "{ArrowDown}{Enter}");
    expect(el.value).toBe("Ax");
  });

  it("fires input (bubbling, composed) and change (bubbling) only when the value changes, not per keystroke", async () => {
    const el = await mount(`<bk-combobox label="Fruit">${fruits}</bk-combobox>`);
    const events: string[] = [];
    for (const t of ["input", "change"]) document.addEventListener(t, (e) => e.target === el && events.push(`${t}:${e.bubbles}:${e.composed}`));
    input(el).focus();
    await type(el, "app");
    expect(events).toEqual([]);
    await type(el, "{Enter}");
    expect(events).toEqual(["input:true:true", "change:true:false"]);
  });

  it("a click on an option picks it", async () => {
    const el = await mount(`<bk-combobox label="Fruit">${fruits}</bk-combobox>`);
    await userEvent.click(input(el));
    await el.updateComplete;
    expect(popupOpen(el)).toBe(true);
    await userEvent.click(options(el)[1]);
    await el.updateComplete;
    expect(el.value).toBe("banana");
    expect(popupOpen(el)).toBe(false);
    expect(el.shadowRoot!.activeElement).toBe(input(el));
  });

  it("clearable: the clear button empties the value", async () => {
    const el = await mount(`<bk-combobox label="Fruit" clearable value="apple">${fruits}</bk-combobox>`);
    const btn = $(el, ".clear");
    expect(btn.getAttribute("aria-label")).toBe("Clear");
    await userEvent.click(btn);
    await el.updateComplete;
    expect(el.value).toBe("");
    expect(el.shadowRoot!.querySelector(".clear")).toBeNull();
  });

  it("clearable is the shared text box clear: part clear-button, not in the tab order, keeps the focus in the field", async () => {
    const el = await mount(`<bk-combobox label="Fruit" clearable clear-label="Reset fruit" value="apple">${fruits}</bk-combobox>`);
    const btn = $(el, "[part=clear-button]");
    expect(btn.getAttribute("aria-label")).toBe("Reset fruit");
    expect(btn.tabIndex).toBe(-1);
    input(el).focus();
    const events: string[] = [];
    el.addEventListener("input", () => events.push("input"));
    el.addEventListener("change", () => events.push("change"));
    await userEvent.click(btn);
    await el.updateComplete;
    expect(el.value).toBe("");
    expect(input(el).value).toBe("");
    expect(events).toEqual(["input", "change"]);
    expect(el.shadowRoot!.activeElement).toBe(input(el));
  });

  it("clearable: typed text alone shows the button; clearing it fires no events", async () => {
    const el = await mount(`<bk-combobox label="Fruit" clearable>${fruits}</bk-combobox>`);
    expect(el.shadowRoot!.querySelector(".clear")).toBeNull();
    await userEvent.click(input(el));
    await userEvent.keyboard("ap");
    await el.updateComplete;
    const events: string[] = [];
    el.addEventListener("input", () => events.push("input"));
    el.addEventListener("change", () => events.push("change"));
    await userEvent.click($(el, ".clear"));
    await el.updateComplete;
    expect(input(el).value).toBe("");
    expect(el.query).toBe("");
    expect(events).toEqual([]);
  });

  it("clearable with multiple removes all tags; readonly and disabled show no clear button", async () => {
    const el = await mount(`<bk-combobox label="Fruit" multiple clearable>${fruits}</bk-combobox>`);
    el.values = ["apple", "banana"];
    await el.updateComplete;
    await userEvent.click($(el, ".clear"));
    await el.updateComplete;
    expect(el.values).toEqual([]);
    expect(el.shadowRoot!.querySelectorAll("bk-chip").length).toBe(0);
    const ro = await mount(`<bk-combobox label="Fruit" clearable readonly value="apple">${fruits}</bk-combobox>`);
    expect(ro.shadowRoot!.querySelector(".clear")).toBeNull();
    const off = await mount(`<bk-combobox label="Fruit" clearable disabled value="apple">${fruits}</bk-combobox>`);
    expect(off.shadowRoot!.querySelector(".clear")).toBeNull();
  });

  it("prefix and suffix: the prefix comes before the tags, both describe the input", async () => {
    const el = await mount(`<bk-combobox label="Fruit" multiple prefix="#" suffix="kg">${fruits}</bk-combobox>`);
    el.values = ["apple"];
    await el.updateComplete;
    const prefix = $(el, "[part=prefix]");
    const chip = el.shadowRoot!.querySelector("bk-chip")!;
    expect(prefix.compareDocumentPosition(chip) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
    expect(chip.compareDocumentPosition($(el, "[part=suffix]")) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
    expect(input(el).getAttribute("aria-describedby")).toBe("prefix suffix tags-text");
  });

  it("async search: loading row while it runs, results replace the options, outdated calls are aborted", async () => {
    const el = await mount(`<bk-combobox label="Country" debounce="0"></bk-combobox>`);
    const calls: string[] = [];
    let aborted = 0;
    const all: ComboboxOption[] = [{ value: "de", label: "Germany" }, { value: "dk", label: "Denmark" }, { value: "fr", label: "France" }];
    // The search answers only when the test says so: no timing races under load.
    const pending: (() => void)[] = [];
    el.search = (q, signal) => {
      calls.push(q);
      signal.addEventListener("abort", () => aborted++);
      return new Promise((r) => pending.push(() => r(all.filter((o) => o.label.toLowerCase().includes(q.toLowerCase())))));
    };
    input(el).focus();
    await type(el, "{ArrowDown}");
    await vi.waitFor(() => expect(el.loading).toBe(true));
    await el.updateComplete;
    expect($(el, "[role=listbox]").getAttribute("aria-busy")).toBe("true");
    // The spinner row shows after --bk-loading-delay.
    await vi.waitFor(() => expect($(el, ".message-row")?.textContent).toContain("Loading…"));
    await type(el, "g");
    await type(el, "e");
    await vi.waitFor(() => expect(calls.at(-1)).toBe("ge"));
    pending.splice(0).forEach((answer) => answer());
    await vi.waitFor(() => expect(el.loading).toBe(false));
    await el.updateComplete;
    expect(calls.at(-1)).toBe("ge");
    expect(aborted).toBeGreaterThan(0);
    expect(labels(el)).toEqual(["Germany"]);
    await type(el, "{Enter}");
    expect(el.value).toBe("de");
    expect(input(el).value).toBe("Germany");
  });

  it("async search: no results shows the empty row", async () => {
    const el = await mount(`<bk-combobox label="Country" debounce="0"></bk-combobox>`);
    el.search = async () => [];
    input(el).focus();
    await type(el, "zz");
    await vi.waitFor(() => expect($(el, ".message-row").textContent).toContain("No results"));
  });

  it("required: valueMissing until a value is picked; form data and reset", async () => {
    const host = document.createElement("form");
    host.innerHTML = `<bk-combobox name="fruit" label="Fruit" required>${fruits}</bk-combobox>`;
    document.body.append(host);
    await settle();
    const el = host.querySelector("bk-combobox")!;
    await el.updateComplete;
    expect(el.checkValidity()).toBe(false);
    expect(el.validity.valueMissing).toBe(true);
    input(el).focus();
    await type(el, "ban{Enter}");
    expect(el.checkValidity()).toBe(true);
    expect(new FormData(host).get("fruit")).toBe("banana");
    host.reset();
    await el.updateComplete;
    expect(el.value).toBe("");
    expect(input(el).value).toBe("");
  });
});

describe("bk-combobox multiple", () => {
  it("a pasted list gives one tag for each part; without allow-custom only the parts that name an option", async () => {
    const paste = async (el: BkCombobox, text: string) => {
      const data = new DataTransfer();
      data.setData("text", text);
      const e = new ClipboardEvent("paste", { clipboardData: data, bubbles: true, cancelable: true });
      input(el).dispatchEvent(e);
      await el.updateComplete;
      return e;
    };
    const free = await mount(`<bk-combobox label="To" multiple allow-custom>${fruits}</bk-combobox>`);
    let changes = 0;
    free.addEventListener("change", () => changes++);
    expect((await paste(free, "mina@example.com; Apple,\nmina@example.com, alex@example.com")).defaultPrevented).toBe(true);
    expect(free.values).toEqual(["mina@example.com", "apple", "alex@example.com"]);
    expect(input(free).value).toBe("");
    expect(changes).toBe(1);
    // One word without a separator is pasted as text, as in any field.
    expect((await paste(free, "jonas@example.com")).defaultPrevented).toBe(false);
    document.body.innerHTML = "";
    const strict = await mount(`<bk-combobox label="Fruit" multiple max="1">${fruits}</bk-combobox>`);
    await paste(strict, "Plum, Banana, Apple");
    expect(strict.values).toEqual(["banana"]);
  });

  it("an option with data-avatar shows the picture of a person, or the initials of its label", async () => {
    const el = await mount(`<bk-combobox label="To"><option value="mina@example.com" data-avatar="" data-description="mina@example.com">Mina Okafor</option>
      <option value="team">Team</option></bk-combobox>`);
    input(el).focus();
    await type(el, "{ArrowDown}");
    const [person, plain] = options(el);
    const avatar = person.querySelector("bk-avatar")!;
    expect(avatar.getAttribute("name")).toBe("Mina Okafor");
    expect(plain.querySelector("bk-avatar")).toBeNull();
  });

  it("the status dot of an option stays a small round dot (the loading and empty rows do not style it)", async () => {
    const el = await mount(`<bk-combobox label="To"><option value="a" data-avatar="" data-status="accent">Alex Rivera</option></bk-combobox>`);
    input(el).focus();
    await type(el, "{ArrowDown}");
    const dot = options(el)[0].querySelector<HTMLElement>(".status")!.getBoundingClientRect();
    expect(dot.width).toBeGreaterThan(0);
    expect(dot.height).toBe(dot.width);
    expect(dot.height).toBeLessThan(16);
  });

  it("type=search without multiple has no check column, so the meta text ends at the edge of the row", async () => {
    const opts = `<option value="a" data-meta="64 models">Alex Rivera</option>`;
    const search = await mount(`<bk-combobox label="Search" type="search">${opts}</bk-combobox>`);
    input(search).focus();
    await type(search, "{ArrowDown}");
    expect(options(search)[0].querySelector(".check")).toBeNull();
    const row = options(search)[0].getBoundingClientRect();
    const meta = options(search)[0].querySelector(".meta")!.getBoundingClientRect();
    const pad = parseFloat(getComputedStyle(options(search)[0]).paddingInlineEnd);
    expect(row.right - meta.right).toBeCloseTo(pad, 0);
    document.body.innerHTML = "";
    for (const markup of [`<bk-combobox label="Pick">${opts}</bk-combobox>`, `<bk-combobox label="Pick" type="search" multiple>${opts}</bk-combobox>`]) {
      const el = await mount(markup);
      input(el).focus();
      await type(el, "{ArrowDown}");
      expect(options(el)[0].querySelector("[part=check]")).not.toBeNull();
      document.body.innerHTML = "";
    }
  });

  it("chosen values are tags; the list stays open and marks them selected", async () => {
    const el = await mount(`<bk-combobox label="Fruit" multiple>${fruits}</bk-combobox>`);
    input(el).focus();
    await type(el, "{ArrowDown}{Enter}");
    expect(el.values).toEqual(["apple"]);
    expect(popupOpen(el)).toBe(true);
    expect($(el, "[role=listbox]").getAttribute("aria-multiselectable")).toBe("true");
    expect(options(el)[0].getAttribute("aria-selected")).toBe("true");
    await type(el, "ban{Enter}");
    expect(el.values).toEqual(["apple", "banana"]);
    expect(input(el).value).toBe("");
    expect(tags(el)).toEqual(["Apple", "Banana"]);
    // Enter on a chosen option removes it again.
    await type(el, "{ArrowUp}{ArrowUp}{ArrowUp}{Enter}");
    expect(el.values).toEqual(["banana"]);
  });

  it("click on an option toggles it; the tag's remove button removes it", async () => {
    const el = await mount(`<bk-combobox label="Fruit" multiple>${fruits}</bk-combobox>`);
    const changes: string[][] = [];
    el.addEventListener("change", () => changes.push(el.values));
    await userEvent.click(input(el));
    await el.updateComplete;
    await userEvent.click(options(el)[0]);
    await userEvent.click(options(el)[1]);
    await el.updateComplete;
    expect(el.values).toEqual(["apple", "banana"]);
    const chip = el.shadowRoot!.querySelector("bk-chip")!;
    let outside = 0;
    document.addEventListener("remove", () => outside++);
    await userEvent.click(chip.shadowRoot!.querySelector<HTMLElement>(".remove")!);
    await el.updateComplete;
    expect(el.values).toEqual(["banana"]);
    expect(outside).toBe(0);
    expect(changes).toEqual([["apple"], ["apple", "banana"], ["banana"]]);
  });

  it("Backspace in the empty field removes the last tag", async () => {
    const el = await mount(`<bk-combobox label="Fruit" multiple>${fruits}</bk-combobox>`);
    el.values = ["apple", "banana"];
    await el.updateComplete;
    input(el).focus();
    await type(el, "x{Backspace}");
    expect(el.values).toEqual(["apple", "banana"]);
    await type(el, "{Backspace}");
    expect(el.values).toEqual(["apple"]);
  });

  it("max disables the options not chosen", async () => {
    const el = await mount(`<bk-combobox label="Fruit" multiple max="1">${fruits}</bk-combobox>`);
    input(el).focus();
    await type(el, "{ArrowDown}{Enter}");
    expect(options(el)[1].getAttribute("aria-disabled")).toBe("true");
    await type(el, "{ArrowDown}");
    expect(active(el)).toBe("Apple"); // nothing else to move to
    options(el)[1].click(); // aria-disabled: a click does nothing
    await el.updateComplete;
    expect(el.values).toEqual(["apple"]);
  });

  it("allow-custom + multiple is a tag input: Enter and comma add the typed text", async () => {
    const el = await mount(`<bk-combobox label="Keywords" multiple allow-custom><option>design</option></bk-combobox>`);
    input(el).focus();
    await type(el, "forms{Enter}tokens,DESIGN,forms{Enter}");
    expect(el.values).toEqual(["forms", "tokens", "design"]);
    expect(input(el).value).toBe("");
  });

  it("allow-custom + multiple: the Add row adds the typed text as a tag", async () => {
    const el = await mount(`<bk-combobox label="Keywords" multiple allow-custom><option>design</option></bk-combobox>`);
    input(el).focus();
    await type(el, "tok");
    expect(labels(el)).toEqual(["Add “tok”"]);
    await type(el, "{ArrowDown}{Enter}");
    expect(el.values).toEqual(["tok"]);
    expect(tags(el)).toEqual(["tok"]);
    expect(input(el).value).toBe("");
    // An exact match (any case) needs no Add row; a chosen value neither.
    await type(el, "DESIGN");
    expect(labels(el)).toEqual(["design"]);
  });

  it("submits one form entry per value and resets to the initial values", async () => {
    const form = document.createElement("form");
    form.innerHTML = `<bk-combobox name="f" label="Fruit" multiple><option value="apple" selected>Apple</option><option value="banana">Banana</option></bk-combobox>`;
    document.body.append(form);
    await settle();
    const el = form.querySelector("bk-combobox")!;
    await el.updateComplete;
    expect(tags(el)).toEqual(["Apple"]);
    el.values = ["apple", "banana"];
    await el.updateComplete;
    expect(new FormData(form).getAll("f")).toEqual(["apple", "banana"]);
    form.reset();
    await el.updateComplete;
    expect(el.values).toEqual(["apple"]);
    expect(new FormData(form).getAll("f")).toEqual(["apple"]);
  });

  it("required with multiple needs at least one value", async () => {
    const el = await mount(`<bk-combobox label="Fruit" multiple required>${fruits}</bk-combobox>`);
    expect(el.checkValidity()).toBe(false);
    el.values = ["apple"];
    await el.updateComplete;
    expect(el.checkValidity()).toBe(true);
  });
});

describe("bk-combobox: locale and long lists", () => {
  it("matches by the rules of the locale (Intl.Collator, base sensitivity)", () => {
    expect(matchRanges("Zürich", "zurich", "en")).toEqual([[0, 6]]);
    // German search rules: "ue" finds "ü".
    expect(matchRanges("Zürich", "zuerich", "de")).toEqual([[0, 6]]);
    // The plain letter and the umlaut find it in German too (the collator alone would not find "zurich").
    expect(matchRanges("Zürich", "zurich", "de")).toEqual([[0, 6]]);
    expect(matchRanges("Zürich", "zürich", "de")).toEqual([[0, 6]]);
    expect(matchRanges("Zürich", "zurich", "de-CH")).toEqual([[0, 6]]);
    expect(matchRanges("Straße", "strasse", "de")).toEqual([[0, 6]]);
    // In Swedish å is a letter of its own: "a" does not find it.
    expect(matchRanges("Åre", "are", "sv")).toBeNull();
    expect(matchRanges("Åre", "are", "en")).toEqual([[0, 3]]);
  });

  it("filters in the locale of the element", async () => {
    const cb = await mount(`<div lang="sv"><bk-combobox label="Ort"><option>Åre</option><option>Arvika</option></bk-combobox></div>`);
    input(cb).focus();
    await type(cb, "ar");
    expect(labels(cb)).toEqual(["Arvika"]);
  });

  it("10 000 options: filters, renders a window and keeps the active option in the DOM", async () => {
    const el = await mount(`<bk-combobox label="Item"></bk-combobox>`);
    el.options = Array.from({ length: 10_000 }, (_, i) => ({ value: `v${i}`, label: `Item ${i + 1}` }));
    await el.updateComplete;
    input(el).focus();
    await type(el, "{ArrowUp}");
    await frames(2);
    await el.updateComplete;
    expect(popupOpen(el)).toBe(true);
    expect(options(el).length).toBeLessThan(80);
    expect(active(el)).toBe("Item 10000");
    await type(el, "item 99");
    expect(active(el)).toBe("Item 99");
    // "item" and "99" anywhere: 99, 199 … 990–999 … 9999.
    expect(options(el)[0].getAttribute("aria-setsize")).toBe("280");
  });

  it("loading with options in the list shows a skeleton row at the end", async () => {
    const el = await mount(`<bk-combobox label="Fruit">${fruits}</bk-combobox>`);
    input(el).focus();
    await type(el, "{ArrowDown}");
    el.loading = true;
    await el.updateComplete;
    expect(el.shadowRoot!.querySelector("[role=listbox] .loading-row")).not.toBeNull();
    expect($(el, "[role=listbox]").getAttribute("aria-busy")).toBe("true");
    expect(el.shadowRoot!.querySelector(".message-row")).toBeNull();
  });
});

describe("bk-combobox open", () => {
  it("open shows the state of the list; the app opens and closes it; toggle fires after each change", async () => {
    const el = await mount(`<bk-combobox label="City"><option value="ber">Berlin</option><option value="zrh">Zürich</option></bk-combobox>`);
    const states: string[] = [];
    el.addEventListener("toggle", (e) => states.push((e as ToggleEvent).newState));
    expect(el.open).toBe(false);
    el.open = true;
    await el.updateComplete;
    await settle();
    expect($(el, "[popover]").matches(":popover-open")).toBe(true);
    expect(el.hasAttribute("open")).toBe(true);
    el.open = false;
    await el.updateComplete;
    await settle();
    expect($(el, "[popover]").matches(":popover-open")).toBe(false);
    expect(el.hasAttribute("open")).toBe(false);
    expect(states).toEqual(["open", "closed"]);
    // The user opens it with the keys: `open` follows.
    input(el).focus();
    await userEvent.keyboard("{ArrowDown}");
    await el.updateComplete;
    expect(el.open).toBe(true);
  });

  it("stays closed when the list has nothing to show", async () => {
    const el = await mount(`<bk-combobox label="City"></bk-combobox>`);
    el.open = true;
    await el.updateComplete;
    expect(el.open).toBe(false);
    expect(el.hasAttribute("open")).toBe(false);
  });
});

describe("bk-combobox data-value", () => {
  afterEach(() => (document.body.innerHTML = ""));

  it("puts each option value on its row", async () => {
    const el = await mount(`<bk-combobox label="Country"><option value="de">Germany</option><option value="fr">France</option></bk-combobox>`);
    el.showPicker();
    await el.updateComplete;
    expect(options(el).map((o) => o.dataset.value)).toEqual(["de", "fr"]);
  });
});

describe("bk-combobox type=search", () => {
  it("has the look of a search field: a magnifier, no chevron, a clear button while it has text; the role stays combobox", async () => {
    const el = await mount(`<bk-combobox label="Search" type="search">${fruits}</bk-combobox>`);
    expect($(el, "[part=chevron]")).toBeNull();
    expect($(el, "bk-icon.lead")!.getAttribute("name")).toBe("search");
    expect(input(el).getAttribute("role")).toBe("combobox");
    expect(input(el).getAttribute("enterkeyhint")).toBe("search");
    expect($(el, "[part=clear-button]")).toBeNull();
    input(el).focus();
    await type(el, "ap");
    expect(labels(el)).toEqual(["Apple"]);
    const clear = $(el, "[part=clear-button]");
    expect(clear).not.toBeNull();
    clear.click();
    await el.updateComplete;
    expect(input(el).value).toBe("");
  });

  it("an own icon wins, icon=\"\" shows none; the default type keeps the chevron and adds no attribute", async () => {
    const own = await mount(`<bk-combobox label="Search" type="search" icon="person">${fruits}</bk-combobox>`);
    expect($(own, "bk-icon.lead")!.getAttribute("name")).toBe("person");
    const none = await mount(`<bk-combobox label="Search" type="search" icon="">${fruits}</bk-combobox>`);
    expect(none.shadowRoot!.querySelector("bk-icon.lead")).toBeNull();
    const plain = await mount(`<bk-combobox label="Fruit">${fruits}</bk-combobox>`);
    expect(plain.type).toBe("text");
    expect(plain.hasAttribute("type")).toBe(false);
    expect($(plain, "[part=chevron]")).not.toBeNull();
  });
});


describe("bk-combobox search", () => {
  /** A search that answers only when the test calls `answer()`: no timing races under load. */
  function controlledSearch(all: ComboboxOption[]) {
    const pending: { q: string; signal: AbortSignal; answer: () => void }[] = [];
    const search = (q: string, signal: AbortSignal) =>
      new Promise<ComboboxOption[]>((r) => pending.push({ q, signal, answer: () => r(all.filter((o) => o.label.toLowerCase().includes(q.toLowerCase()))) }));
    return { search, pending };
  }

  it("autoselect with allow-custom highlights the first result of the search", async () => {
    const el = await mount(`<bk-combobox label="To" multiple allow-custom autoselect></bk-combobox>`);
    const { search, pending } = controlledSearch([{ value: "mina@example.com", label: "Mina Okafor" }]);
    el.search = search;
    input(el).focus();
    await type(el, "mi");
    await vi.waitFor(() => expect(pending.length).toBeGreaterThan(0));
    pending.splice(0).forEach((p) => p.answer());
    await vi.waitFor(() => expect(el.loading).toBe(false));
    await el.updateComplete;
    expect(active(el)).toBe("Mina Okafor");
    await type(el, "{Enter}");
    expect(el.values).toEqual(["mina@example.com"]);
  });

  it("options and option children give the label of the current value; they do not show as results", async () => {
    const el = await mount(`<bk-combobox label="Article" value="103266"></bk-combobox>`);
    const { search, pending } = controlledSearch([{ value: "7", label: "Shelf" }]);
    el.search = search;
    el.options = [{ value: "103266", label: "Organizer Box" }];
    await el.updateComplete;
    expect(input(el).value).toBe("Organizer Box");
    const kids = await mount(`<bk-combobox label="Article" value="103266"><option value="103266">Organizer Box</option></bk-combobox>`);
    kids.search = search;
    await kids.updateComplete;
    expect(input(kids).value).toBe("Organizer Box");
    // The list shows only the results of the search.
    input(el).focus();
    await type(el, "{ArrowDown}");
    await vi.waitFor(() => expect(pending.length).toBeGreaterThan(0));
    pending.splice(0).forEach((p) => p.answer());
    await vi.waitFor(() => expect(el.loading).toBe(false));
    await el.updateComplete;
    expect(labels(el)).toEqual(["Shelf"]);
    // Blur without a change keeps the value.
    input(el).blur();
    await el.updateComplete;
    expect(el.value).toBe("103266");
    expect(input(el).value).toBe("Organizer Box");
  });

  it("text that the user clears stays empty when the results of the empty query arrive", async () => {
    const el = await mount(`<bk-combobox label="Item" debounce="0"></bk-combobox>`);
    const { search, pending } = controlledSearch([{ value: "h", label: "holder" }, { value: "x", label: "hook" }]);
    el.search = search;
    const answer = async () => {
      await vi.waitFor(() => expect(pending.some((p) => !p.signal.aborted)).toBe(true));
      pending.splice(0).forEach((p) => p.answer());
      await vi.waitFor(() => expect(el.loading).toBe(false));
      await el.updateComplete;
    };
    input(el).focus();
    await type(el, "hol");
    await answer();
    await type(el, "{Enter}");
    expect(el.value).toBe("h");
    expect(input(el).value).toBe("holder");
    // The user deletes the text: the empty query starts a search, and its results keep the text empty.
    input(el).select();
    await type(el, "{Backspace}");
    expect(input(el).value).toBe("");
    await answer();
    expect(popupOpen(el)).toBe(true);
    expect(input(el).value).toBe("");
    await type(el, "ho");
    expect(input(el).value).toBe("ho");
    await answer();
    expect(input(el).value).toBe("ho");
    // An empty text on blur empties the value, as before.
    await type(el, "{Backspace}{Backspace}");
    await answer();
    expect(input(el).value).toBe("");
    input(el).blur();
    await el.updateComplete;
    expect(el.value).toBe("");
    expect(input(el).value).toBe("");
  });

  it("is busy from the keystroke until the search for the newest query ends; no empty row before that", async () => {
    const el = await mount(`<bk-combobox label="Item" debounce="100"></bk-combobox>`);
    el.style.setProperty("--bk-loading-delay", "300ms");
    el.style.setProperty("--bk-loading-min", "0ms");
    const { search, pending } = controlledSearch([{ value: "h", label: "holder" }]);
    // Like an app that also sets `loading` for its own requests: it ends the loading of each call, also an aborted one.
    el.search = async (q, signal) => {
      el.loading = true;
      try {
        return await search(q, signal);
      } finally {
        el.loading = false;
      }
    };
    const seen: string[] = [];
    const observer = new MutationObserver(() => {
      if ([...el.shadowRoot!.querySelectorAll(".message-row")].some((s) => s.textContent!.includes("No results"))) seen.push(el.query);
    });
    observer.observe(el.shadowRoot!, { childList: true, subtree: true, characterData: true });
    input(el).focus();
    await type(el, "z");
    // The state is there at once; the spinner waits for --bk-loading-delay.
    expect($(el, "[role=listbox]").getAttribute("aria-busy")).toBe("true");
    expect(el.shadowRoot!.querySelector(".message-row")).toBeNull();
    await vi.waitFor(() => expect(pending.length).toBe(1));
    await vi.waitFor(() => expect($(el, ".message-row")?.textContent).toContain("Loading…"));
    // A second keystroke while the first search runs: the first search ends late, and the list stays busy.
    await type(el, "z");
    expect(pending[0].signal.aborted).toBe(true);
    pending[0].answer();
    await settle();
    await el.updateComplete;
    expect($(el, "[role=listbox]").getAttribute("aria-busy")).toBe("true");
    await vi.waitFor(() => expect(pending.length).toBe(2));
    expect(seen).toEqual([]);
    pending[1].answer();
    await vi.waitFor(() => expect($(el, "[role=listbox]").hasAttribute("aria-busy")).toBe(false));
    await el.updateComplete;
    expect($(el, ".message-row").textContent).toContain("No results");
    expect(seen.every((q) => q === "zz")).toBe(true);
    observer.disconnect();
  });
});

describe("bk-combobox: an entry of addresses", () => {
  const people = `<option value="mina@example.com" data-avatar="" data-description="mina@example.com">Mina Okafor</option>
    <option value="alex@example.com" data-avatar="" data-description="alex@example.com">Alex Rivera</option>`;
  const valid = (v: string) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v);
  const paste = async (el: BkCombobox, text: string) => {
    const data = new DataTransfer();
    data.setData("text", text);
    const e = new ClipboardEvent("paste", { clipboardData: data, bubbles: true, cancelable: true });
    input(el).dispatchEvent(e);
    await el.updateComplete;
    return e;
  };
  /** A combobox whose app refuses text that is not an address, as an app does with `add`. */
  async function addresses(attrs = "") {
    const el = await mount(`<bk-combobox label="To" multiple allow-custom ${attrs}>${people}</bk-combobox>`);
    const added: string[] = [];
    el.addEventListener("add", (e) => {
      const { value } = (e as CustomEvent<{ value: string }>).detail;
      added.push(value);
      if (!valid(value)) e.preventDefault();
    });
    return { el, added };
  }

  it("add fires before free text becomes a tag; a cancelled add keeps the text in the field and the values", async () => {
    const { el, added } = await addresses();
    let changes = 0;
    el.addEventListener("change", () => changes++);
    input(el).focus();
    await type(el, "jonas@example.com{Enter}");
    expect(el.values).toEqual(["jonas@example.com"]);
    await type(el, "jonas{Enter}");
    expect(added).toEqual(["jonas@example.com", "jonas"]);
    expect(el.values).toEqual(["jonas@example.com"]);
    expect(input(el).value).toBe("jonas");
    expect(changes).toBe(1);
    // The Add row also asks; refused, the text and the row stay.
    await type(el, "{ArrowDown}");
    expect(active(el)).toBe("Add “jonas”");
    await type(el, "{Enter}");
    expect(added).toEqual(["jonas@example.com", "jonas", "jonas"]);
    expect(input(el).value).toBe("jonas");
    expect(labels(el)).toEqual(["Add “jonas”"]);
  });

  it("autoselect: typing highlights the first suggestion, Enter and Tab pick it; the Add row and unmatched text still add", async () => {
    const { el, added } = await addresses("autoselect");
    input(el).focus();
    await type(el, "mi");
    expect(active(el)).toBe("Mina Okafor");
    await type(el, "{Enter}");
    expect(el.values).toEqual(["mina@example.com"]);
    expect(input(el).value).toBe("");
    await type(el, "al");
    expect(active(el)).toBe("Alex Rivera");
    await type(el, "{Tab}");
    expect(el.values).toEqual(["mina@example.com", "alex@example.com"]);
    // No suggestion matches: nothing is highlighted, and Enter adds the text.
    input(el).focus();
    await type(el, "kim@example.com");
    expect(active(el)).toBeNull();
    await type(el, "{Enter}");
    expect(el.values).toEqual(["mina@example.com", "alex@example.com", "kim@example.com"]);
    expect(added).toEqual(["kim@example.com"]);
  });

  it("without autoselect, typing highlights nothing", async () => {
    const { el } = await addresses();
    input(el).focus();
    await type(el, "mi");
    expect(active(el)).toBeNull();
  });

  it("the event bubbles, is composed and gives the text; an option needs no add", async () => {
    const { el, added } = await addresses();
    const seen: Event[] = [];
    document.body.addEventListener("add", (e) => seen.push(e));
    input(el).focus();
    await type(el, "Mina Okafor{Enter}alex@example.com{Enter}");
    expect(el.values).toEqual(["mina@example.com", "alex@example.com"]);
    expect(tags(el)).toEqual(["Mina Okafor", "Alex Rivera"]);
    expect(added).toEqual([]); // a label or the value of an option picks the option
    await type(el, "kim@example.com{Enter}");
    expect(seen.map((e) => [e.bubbles, e.composed, e.cancelable])).toEqual([[true, true, true]]);
  });

  it("blur keeps refused text in the field and adds valid text", async () => {
    const { el, added } = await addresses();
    const after = document.createElement("button");
    document.body.append(after);
    input(el).focus();
    await type(el, "jonas");
    after.focus();
    await el.updateComplete;
    expect(added).toEqual(["jonas"]);
    expect(input(el).value).toBe("jonas");
    expect(el.values).toEqual([]);
    input(el).focus();
    await type(el, "@example.com");
    after.focus();
    await el.updateComplete;
    expect(el.values).toEqual(["jonas@example.com"]);
    expect(input(el).value).toBe("");
  });

  it("single value: a refused text stays and the value does not change, also on blur", async () => {
    const el = await mount(`<bk-combobox label="Reply to" allow-custom value="mina@example.com">${people}</bk-combobox>`);
    el.addEventListener("add", (e) => { if (!valid((e as CustomEvent).detail.value)) e.preventDefault(); });
    const after = document.createElement("button");
    document.body.append(after);
    input(el).focus();
    input(el).select();
    await type(el, "kim{Enter}");
    expect(el.value).toBe("mina@example.com");
    expect(input(el).value).toBe("kim");
    after.focus();
    await el.updateComplete;
    expect(input(el).value).toBe("kim");
    input(el).focus();
    await type(el, "@example.com{Enter}");
    expect(el.value).toBe("kim@example.com");
  });

  it("separators: a typed space or comma ends an address; a paste splits at white space; refused parts stay", async () => {
    const { el, added } = await addresses(`separators=", ;"`);
    input(el).focus();
    await type(el, "a@example.com b@example.com,c@example.com;");
    expect(el.values).toEqual(["a@example.com", "b@example.com", "c@example.com"]);
    expect(input(el).value).toBe("");
    const e = await paste(el, "d@example.com\tnope  e@example.com\nwrong");
    expect(e.defaultPrevented).toBe(true);
    expect(el.values).toEqual(["a@example.com", "b@example.com", "c@example.com", "d@example.com", "e@example.com"]);
    expect(input(el).value).toBe("nope, wrong");
    expect(added.slice(-4)).toEqual(["d@example.com", "nope", "e@example.com", "wrong"]);
    // Enter asks again for each part of the text.
    await type(el, "{End}{Enter}");
    expect(added.slice(-2)).toEqual(["nope", "wrong"]);
    expect(input(el).value).toBe("nope, wrong");
  });

  it("separators: without the attribute a space is text and a semicolon only splits a paste", async () => {
    const el = await mount(`<bk-combobox label="Keywords" multiple allow-custom></bk-combobox>`);
    input(el).focus();
    await type(el, "dark mode;x{Enter}");
    expect(el.values).toEqual(["dark mode;x"]);
    await paste(el, "a;b");
    expect(el.values).toEqual(["dark mode;x", "a", "b"]);
  });

  it("Tab picks the active option and moves the focus on", async () => {
    const el = await mount(`<bk-combobox label="Fruit">${fruits}</bk-combobox><button>After</button>`);
    input(el).focus();
    await type(el, "ban");
    expect(active(el)).toBe("Banana");
    await type(el, "{Tab}");
    expect(el.value).toBe("banana");
    expect(input(el).value).toBe("Banana");
    expect(document.activeElement?.textContent).toBe("After");
    expect(popupOpen(el)).toBe(false);
  });

  it("Tab with no active option or Shift+Tab picks nothing", async () => {
    const el = await mount(`<button>Before</button><bk-combobox label="Fruit">${fruits}</bk-combobox>`);
    input(el).focus();
    await type(el, "{Alt>}{ArrowDown}{/Alt}");
    expect(popupOpen(el)).toBe(true);
    expect(active(el)).toBe(null);
    await type(el, "{Tab}");
    expect(el.value).toBe("");
    input(el).focus();
    await type(el, "{ArrowDown}{Shift>}{Tab}{/Shift}");
    expect(el.value).toBe("");
    expect(document.activeElement?.textContent).toBe("Before");
  });

  it("multiple: Tab adds the active option, and never removes a chosen one", async () => {
    const el = await mount(`<bk-combobox label="To" multiple>${people}</bk-combobox><button>After</button>`);
    input(el).focus();
    await type(el, "ale");
    expect(active(el)).toBe("Alex Rivera");
    await type(el, "{Tab}");
    expect(el.values).toEqual(["alex@example.com"]);
    expect(document.activeElement?.textContent).toBe("After");
    // Tab on a chosen option only leaves.
    input(el).focus();
    await type(el, "{ArrowDown}{ArrowDown}");
    expect(active(el)).toBe("Alex Rivera");
    await type(el, "{Tab}");
    expect(el.values).toEqual(["alex@example.com"]);
  });

  it("Escape with the list open closes only the list, not a surrounding bk-dialog; the next Escape closes the dialog", async () => {
    await import("./bk-dialog.js");
    const host = document.createElement("div");
    host.innerHTML = `<bk-dialog heading="Share"><bk-combobox label="To" multiple allow-custom>${people}</bk-combobox></bk-dialog>`;
    document.body.append(host);
    const dialog = host.querySelector("bk-dialog")!;
    const el = host.querySelector("bk-combobox")!;
    await dialog.updateComplete;
    dialog.show();
    await dialog.updateComplete;
    await el.updateComplete;
    input(el).focus();
    await type(el, "{ArrowDown}");
    expect(popupOpen(el)).toBe(true);
    await type(el, "{Escape}");
    await dialog.updateComplete;
    expect(popupOpen(el)).toBe(false);
    expect(dialog.open).toBe(true);
    await type(el, "{Escape}");
    await dialog.updateComplete;
    expect(dialog.open).toBe(false);
  });

  it("people as suggestions: a picture, the name with the match marked, the address as description", async () => {
    const el = await mount(`<bk-combobox label="To" multiple allow-custom>${people}</bk-combobox>`);
    input(el).focus();
    await type(el, "rive");
    const [row] = options(el);
    expect(options(el)).toHaveLength(2); // Alex Rivera and the Add row
    expect(row.querySelector("bk-avatar")!.getAttribute("name")).toBe("Alex Rivera");
    expect(row.querySelector("mark")!.textContent).toBe("Rive");
    expect(row.querySelector("[part~=description]")!.textContent!.trim()).toBe("alex@example.com");
    await type(el, "{ArrowDown}{Enter}");
    expect(el.values).toEqual(["alex@example.com"]);
    expect(tags(el)).toEqual(["Alex Rivera"]);
  });
});

describe("bk-combobox layout=grid", () => {
  const names = ["Star", "Heart", "Web", "Folder", "Code", "Terminal", "Keyboard", "Desktop", "Calendar"];
  const icons = names.map((n, i) => `<option value="${n.toLowerCase()}" data-icon="${["star", "favorite", "language", "folder", "code", "terminal", "keyboard", "desktop-windows", "calendar"][i]}" ${n === "Terminal" ? "disabled" : ""}>${n}</option>`).join("");
  /** Four tiles in each row. */
  const grid = async (attrs = "") => {
    const el = await mount(`<bk-combobox label="Icon" layout="grid" ${attrs} style="--bk-combobox-grid-width: 420px; --bk-combobox-tile-width: 90px">${icons}</bk-combobox>`);
    input(el).focus();
    return el;
  };
  const rowsOf = (el: BkCombobox) => new Set(options(el).map((o) => o.getBoundingClientRect().top)).size;

  it("shows tiles in rows and the icon of the choice in the box", async () => {
    const el = await grid(`value="heart"`);
    expect($(el, ".box .lead").getAttribute("name")).toBe("favorite");
    await type(el, "{Alt>}{ArrowDown}{/Alt}");
    expect([popupOpen(el), rowsOf(el)]).toEqual([true, 3]);
    const tile = options(el)[0];
    expect(tile.querySelector(".icon")!.getBoundingClientRect().bottom).toBeLessThanOrEqual(tile.querySelector(".label")!.getBoundingClientRect().top);
    expect(getComputedStyle(options(el)[1]).backgroundColor).not.toBe(getComputedStyle(tile).backgroundColor);
  });

  it("the arrow keys move in both directions and skip a disabled tile", async () => {
    const el = await grid();
    await type(el, "{ArrowDown}");
    expect(active(el)).toBe("Star");
    await type(el, "{ArrowRight}");
    expect(active(el)).toBe("Heart");
    await type(el, "{ArrowDown}");
    expect(active(el)).not.toBe("Terminal"); // below Heart, but disabled
    await type(el, "{ArrowUp}{ArrowLeft}");
    expect(["Star", "Heart"]).toContain(active(el));
    await type(el, "{ArrowDown}{Enter}");
    expect(el.value).toBe("code");
    expect(popupOpen(el)).toBe(false);
  });

  it("right to left the arrow keys follow the writing direction", async () => {
    const el = await grid(`dir="rtl"`);
    await type(el, "{ArrowDown}{ArrowLeft}");
    expect(active(el)).toBe("Heart");
    await type(el, "{ArrowRight}");
    expect(active(el)).toBe("Star");
  });

  it("typing filters the tiles, and the arrow keys move the caret while no tile is active", async () => {
    const el = await grid(`allow-custom`);
    await type(el, "de{ArrowLeft}x");
    expect(input(el).value).toBe("dxe");
    await type(el, "{Backspace}");
    expect(labels(el).slice(0, 3)).toEqual(["Folder", "Code", "Desktop"]); // then the row that adds the text
  });

  it("renders all options of a long list", async () => {
    const el = await grid();
    el.innerHTML = "";
    el.options = Array.from({ length: 150 }, (_, i) => ({ value: `${i}`, label: `Icon ${i}`, icon: "star" }));
    await type(el, "{ArrowDown}");
    expect(options(el).length).toBe(150);
  });
});

describe("bk-combobox highlight", () => {
  function listen(el: BkCombobox) {
    const log: string[] = [];
    el.addEventListener("highlight", (e) => log.push(`highlight ${(e as CustomEvent<HighlightDetail>).detail.value}`));
    for (const event of ["input", "change"]) el.addEventListener(event, () => log.push(event));
    el.addEventListener("toggle", (e) => log.push((e as ToggleEvent).newState));
    return async () => { await el.updateComplete; await frames(2); return log.splice(0); };
  }

  it("typing highlights the first match; no match, Escape and a choice end it", async () => {
    const el = await mount(`<bk-combobox label="Fruit">${fruits}</bk-combobox>`);
    const take = listen(el);
    input(el).focus();
    await type(el, "b");
    expect(await take()).toEqual(["highlight banana", "open"]);
    await type(el, "x"); // the empty row
    expect(await take()).toEqual(["highlight undefined"]);
    await type(el, "{Backspace}{Escape}");
    expect(await take()).toEqual(["highlight banana", "highlight undefined", "closed"]);
    await type(el, "{ArrowDown}{ArrowDown}{Enter}");
    expect((await take()).slice(-4)).toEqual(["highlight undefined", "input", "change", "closed"]);
    expect(el.value).toBe("creme");
  });

  it("the Add row of allow-custom gives no value", async () => {
    const el = await mount(`<bk-combobox label="Fruit" allow-custom>${fruits}</bk-combobox>`);
    const take = listen(el);
    input(el).focus();
    await type(el, "app");
    await type(el, "{ArrowDown}");
    expect(await take()).toEqual(["open", "highlight apple"]);
    await type(el, "{ArrowDown}");
    expect(active(el)).toContain("app");
    expect(await take()).toEqual(["highlight undefined"]);
  });

  it("leaving the field ends it", async () => {
    const el = await mount(`<bk-combobox label="Fruit">${fruits}</bk-combobox>`);
    const take = listen(el);
    input(el).focus();
    await type(el, "{ArrowDown}");
    expect(await take()).toEqual(["highlight apple", "open"]);
    el.blur();
    expect(await take()).toEqual(["highlight undefined", "closed"]);
  });
});
