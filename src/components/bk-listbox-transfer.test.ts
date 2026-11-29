import { afterEach, describe, expect, it } from "vitest";
import { userEvent } from "vitest/browser";
import "./bk-listbox-transfer.js";
import type { BkListbox } from "./bk-listbox.js";
import type { BkListboxTransfer } from "./bk-listbox-transfer.js";

const settle = () => new Promise((r) => setTimeout(r, 0));
async function mount(markup: string): Promise<BkListboxTransfer> {
  const host = document.createElement("div");
  host.innerHTML = markup;
  document.body.append(host);
  await settle();
  const el = host.querySelector("bk-listbox-transfer")!;
  await el.updateComplete;
  await settle();
  return el;
}
const lists = (el: BkListboxTransfer) => [...el.shadowRoot!.querySelectorAll<BkListbox>("bk-listbox")];
const labels = (list: BkListbox) => [...list.shadowRoot!.querySelectorAll("[role=option] .label")].map((l) => l.textContent);
const button = (el: BkListboxTransfer, name: string) => el.shadowRoot!.querySelector<HTMLElement>(`bk-button[label="${name}"]`)!;
async function sync(el: BkListboxTransfer) {
  await el.updateComplete;
  await Promise.all(lists(el).map((l) => l.updateComplete));
  await settle();
  await el.updateComplete;
  await Promise.all(lists(el).map((l) => l.updateComplete));
}
/** Selects rows by clicking, one by one with Ctrl (Space in a multiple list toggles; a click does too). */
async function select(el: BkListboxTransfer, pane: 0 | 1, ...names: string[]) {
  const list = lists(el)[pane];
  for (const n of names) {
    [...list.shadowRoot!.querySelectorAll<HTMLElement>("[role=option]")].find((o) => o.querySelector(".label")!.textContent === n)!.click();
    await list.updateComplete;
  }
  await sync(el);
}

const options = `<option value="read" selected>Read</option><option value="write">Write</option><option value="export">Export</option><option value="billing">Billing</option><option value="gone" disabled>Gone</option>`;

afterEach(() => {
  document.body.innerHTML = "";
});

describe("bk-listbox-transfer", () => {
  it("splits the options into two multi-select lists by `selected`, with counts in the labels", async () => {
    const el = await mount(`<bk-listbox-transfer label="Permissions">${options}</bk-listbox-transfer>`);
    const [available, chosen] = lists(el);
    expect(labels(available)).toEqual(["Write", "Export", "Billing", "Gone"]);
    expect(labels(chosen)).toEqual(["Read"]);
    expect(available.getAttribute("label")).toBe("Available (4)");
    expect(chosen.getAttribute("label")).toBe("Chosen (1)");
    expect(available.multiple).toBe(true);
    expect(el.shadowRoot!.querySelector("[role=group]")).not.toBeNull();
    expect(el.values).toEqual(["read"]);
  });

  it("moves the selected rows with the buttons, and the form value follows", async () => {
    const el = await mount(`<form><bk-listbox-transfer name="perm" label="Permissions">${options}</bk-listbox-transfer></form>`);
    let changes = 0;
    el.addEventListener("change", () => changes++);
    expect(button(el, "Add selected").hasAttribute("disabled")).toBe(true);
    await select(el, 0, "Write", "Billing");
    expect(button(el, "Add selected").hasAttribute("disabled")).toBe(false);
    (button(el, "Add selected")).click();
    await sync(el);
    expect(el.values).toEqual(["read", "write", "billing"]);
    expect(labels(lists(el)[1])).toEqual(["Read", "Write", "Billing"]);
    expect(changes).toBe(1);
    expect(new FormData(el.form!).getAll("perm")).toEqual(["read", "write", "billing"]);
    await select(el, 1, "Read");
    button(el, "Remove selected").click();
    await sync(el);
    expect(el.values).toEqual(["write", "billing"]);
    expect(labels(lists(el)[0])).toContain("Read");
  });

  it("moves all enabled options and back, and leaves disabled ones", async () => {
    const el = await mount(`<bk-listbox-transfer label="Permissions">${options}</bk-listbox-transfer>`);
    button(el, "Add all").click();
    await sync(el);
    expect(el.values).toEqual(["read", "write", "export", "billing"]);
    expect(labels(lists(el)[0])).toEqual(["Gone"]);
    button(el, "Remove all").click();
    await sync(el);
    expect(el.values).toEqual([]);
  });

  it("moves a row with Enter and with a double click, and announces it", async () => {
    const el = await mount(`<bk-listbox-transfer label="Permissions">${options}</bk-listbox-transfer>`);
    lists(el)[0].focus();
    await sync(el);
    await userEvent.keyboard("{Enter}");
    await sync(el);
    expect(el.values).toEqual(["read", "write"]);
    expect(el.shadowRoot!.querySelector("[role=status]")!.textContent).toBe("Write moved to Chosen");
    const row = [...lists(el)[0].shadowRoot!.querySelectorAll<HTMLElement>("[role=option]")].find((o) => o.textContent!.includes("Billing"))!;
    row.dispatchEvent(new MouseEvent("dblclick", { bubbles: true, composed: true }));
    await sync(el);
    expect(el.values).toEqual(["read", "write", "billing"]);
  });

  it("filters each list and acts only on what shows", async () => {
    const el = await mount(`<bk-listbox-transfer label="Permissions" filter>${options}</bk-listbox-transfer>`);
    const field = el.shadowRoot!.querySelector<HTMLElement & { value: string }>("bk-input-text")!;
    field.value = "ex";
    field.dispatchEvent(new Event("input", { bubbles: true, composed: true }));
    await sync(el);
    expect(labels(lists(el)[0])).toEqual(["Export"]);
    button(el, "Add all").click();
    await sync(el);
    expect(el.values).toEqual(["read", "export"]);
  });

  it("keeps the option order without `reorder`, and the user's order with it", async () => {
    const plain = await mount(`<bk-listbox-transfer label="A">${options}</bk-listbox-transfer>`);
    await select(plain, 0, "Billing", "Write");
    button(plain, "Add selected").click();
    await sync(plain);
    expect(plain.values).toEqual(["read", "write", "billing"]);
    const ordered = await mount(`<bk-listbox-transfer label="B" reorder>${options}</bk-listbox-transfer>`);
    await select(ordered, 0, "Billing");
    button(ordered, "Add selected").click();
    await sync(ordered);
    await select(ordered, 0, "Write");
    button(ordered, "Add selected").click();
    await sync(ordered);
    expect(ordered.values).toEqual(["read", "billing", "write"]);
  });

  it("reorders the selected chosen rows with the buttons and Alt + arrows, and announces the place", async () => {
    const el = await mount(`<form><bk-listbox-transfer name="p" label="Columns" reorder>
      <option value="a" selected>Alpha</option><option value="b" selected>Beta</option><option value="c" selected>Gamma</option></bk-listbox-transfer></form>`);
    let changes = 0;
    el.addEventListener("change", () => changes++);
    await select(el, 1, "Gamma");
    button(el, "Move up").click();
    await sync(el);
    expect(el.values).toEqual(["a", "c", "b"]);
    expect(labels(lists(el)[1])).toEqual(["Alpha", "Gamma", "Beta"]);
    expect(el.shadowRoot!.querySelector("[role=status]")!.textContent).toBe("Gamma moved to position 2 of 3");
    expect(changes).toBe(1);
    lists(el)[1].focus();
    await userEvent.keyboard("{Alt>}{ArrowUp}{/Alt}");
    await sync(el);
    expect(el.values).toEqual(["c", "a", "b"]);
    expect(new FormData(el.form!).getAll("p")).toEqual(["c", "a", "b"]);
    button(el, "Move down").click();
    await sync(el);
    expect(el.values).toEqual(["a", "c", "b"]);
  });

  it("is required until something is chosen, and resets", async () => {
    const el = await mount(`<form><bk-listbox-transfer name="p" label="P" required>${options.replace(" selected", "")}</bk-listbox-transfer></form>`);
    expect(el.checkValidity()).toBe(false);
    await select(el, 0, "Write");
    button(el, "Add selected").click();
    await sync(el);
    expect(el.checkValidity()).toBe(true);
    el.form!.reset();
    await sync(el);
    expect(el.values).toEqual([]);
  });

  it("does not move anything when disabled, and does not leak inner events", async () => {
    const el = await mount(`<bk-listbox-transfer label="P" disabled filter>${options}</bk-listbox-transfer>`);
    expect(button(el, "Add all").hasAttribute("disabled")).toBe(true);
    let leaked = 0;
    const on = () => leaked++;
    el.addEventListener("input", on);
    const field = el.shadowRoot!.querySelector<HTMLElement>("bk-input-text")!;
    field.dispatchEvent(new Event("input", { bubbles: true, composed: true }));
    expect(leaked).toBe(0);
  });
});
