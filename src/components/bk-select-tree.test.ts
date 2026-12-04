import { afterEach, describe, expect, it } from "vitest";
import { userEvent } from "vitest/browser";
import "./bk-select-tree.js";
import type { BkSelectTree } from "./bk-select-tree.js";
const internals = (el: Element) => (el as unknown as { internals: ElementInternals }).internals;

const settle = () => new Promise((r) => setTimeout(r, 0));
async function mount(markup: string): Promise<BkSelectTree> {
  const host = document.createElement("div");
  host.innerHTML = markup;
  document.body.append(host);
  await settle();
  const el = host.querySelector("bk-select-tree")!;
  await el.updateComplete;
  return el;
}
const $ = (el: BkSelectTree, sel: string) => el.shadowRoot!.querySelector<HTMLElement>(sel)!;
const trigger = (el: BkSelectTree) => $(el, ".trigger");
const items = (el: BkSelectTree) => [...el.shadowRoot!.querySelectorAll<HTMLElement & { label: string; selected: boolean; mixed: boolean; expanded: boolean }>("bk-tree-item")];
const item = (el: BkSelectTree, value: string) => items(el).find((i) => (i as unknown as { value: string }).value === value)!;
async function settleAll(el: BkSelectTree) {
  await el.updateComplete;
  await Promise.all(items(el).map((i) => (i as unknown as { updateComplete: Promise<unknown> }).updateComplete));
  await settle();
}
async function openIt(el: BkSelectTree) {
  trigger(el).focus();
  await userEvent.keyboard("{Enter}");
  await settleAll(el);
}

const data = `
  <bk-tree-item value="clothing" label="Clothing">
    <bk-tree-item value="shirts" label="Shirts"></bk-tree-item>
    <bk-tree-item value="shoes" label="Shoes">
      <bk-tree-item value="sneakers" label="Sneakers"></bk-tree-item>
      <bk-tree-item value="boots" label="Boots"></bk-tree-item>
    </bk-tree-item>
  </bk-tree-item>
  <bk-tree-item value="gifts" label="Gift cards"></bk-tree-item>`;

afterEach(() => {
  document.body.innerHTML = "";
});

describe("bk-select-tree", () => {
  it("is a combobox with a tree popup and reads its children as data", async () => {
    const el = await mount(`<bk-select-tree label="Category" placeholder="Choose">${data}</bk-select-tree>`);
    const t = trigger(el);
    expect(t.getAttribute("role")).toBe("combobox");
    expect(t.getAttribute("aria-haspopup")).toBe("tree");
    expect(t.getAttribute("aria-expanded")).toBe("false");
    expect(internals($(el, "bk-tree")).role).toBe("tree");
    expect(items(el).map((i) => i.label)).toEqual(["Clothing", "Shirts", "Shoes", "Sneakers", "Boots", "Gift cards"]);
  });

  it("opens with Enter, moves focus into the tree, and Escape returns it to the trigger", async () => {
    const el = await mount(`<bk-select-tree label="Category">${data}</bk-select-tree>`);
    await openIt(el);
    expect(trigger(el).getAttribute("aria-expanded")).toBe("true");
    expect($(el, "[popover]").matches(":popover-open")).toBe(true);
    expect(el.shadowRoot!.activeElement?.localName).toBe("bk-tree-item");
    await userEvent.keyboard("{Escape}");
    await settleAll(el);
    expect(trigger(el).getAttribute("aria-expanded")).toBe("false");
    expect(el.shadowRoot!.activeElement).toBe(trigger(el));
  });

  it("uses the tree keys: Down moves, Right opens a branch, Enter picks and closes (single)", async () => {
    const el = await mount(`<bk-select-tree name="c" label="Category">${data}</bk-select-tree>`);
    let changes = 0;
    el.addEventListener("change", () => changes++);
    await openIt(el);
    await userEvent.keyboard("{ArrowRight}");
    await userEvent.keyboard("{ArrowDown}");
    await userEvent.keyboard("{ArrowDown}");
    await userEvent.keyboard("{ArrowRight}");
    await userEvent.keyboard("{ArrowDown}");
    await userEvent.keyboard(" ");
    await settleAll(el);
    expect(el.value).toBe("sneakers");
    expect(changes).toBe(1);
    expect($(el, ".value-text").textContent).toBe("Sneakers");
    expect(trigger(el).getAttribute("aria-expanded")).toBe("false");
  });

  it("can pick a branch in single mode, and opens the branches above the value", async () => {
    const el = await mount(`<bk-select-tree label="Category" value="boots">${data}</bk-select-tree>`);
    await openIt(el);
    expect(item(el, "shoes").expanded).toBe(true);
    expect(item(el, "boots").selected).toBe(true);
    item(el, "shoes").shadowRoot!.querySelector<HTMLElement>(".row")!.click();
    await settleAll(el);
    expect(el.value).toBe("shoes");
  });

  it("multiple: checking a branch checks its leaves, a part shows mixed, the value is the leaves", async () => {
    const el = await mount(`<form><bk-select-tree name="c" label="Categories" multiple>${data}</bk-select-tree></form>`);
    await openIt(el);
    item(el, "sneakers").shadowRoot!.querySelector<HTMLElement>(".row")!.click();
    await settleAll(el);
    expect(el.values).toEqual(["sneakers"]);
    expect(item(el, "shoes").mixed).toBe(true);
    expect(item(el, "clothing").mixed).toBe(true);
    expect(internals(item(el, "shoes")).ariaChecked).toBe("mixed");
    item(el, "shoes").shadowRoot!.querySelector<HTMLElement>(".row")!.click();
    await settleAll(el);
    expect(el.values).toEqual(["sneakers", "boots"]);
    expect(item(el, "shoes").selected).toBe(true);
    // The box names the branch when all its leaves are chosen.
    expect($(el, ".value-text").textContent).toBe("Shoes");
    expect(new FormData(el.form!).getAll("c")).toEqual(["sneakers", "boots"]);
    // The popup stays open in multiple mode.
    expect(trigger(el).getAttribute("aria-expanded")).toBe("true");
    item(el, "shoes").shadowRoot!.querySelector<HTMLElement>(".row")!.click();
    await settleAll(el);
    expect(el.values).toEqual([]);
  });

  it("search filters the rows by label, keeps the parents and opens the branches", async () => {
    const el = await mount(`<bk-select-tree label="Category" search>${data}</bk-select-tree>`);
    await openIt(el);
    expect(el.shadowRoot!.activeElement?.classList.contains("search")).toBe(true);
    await userEvent.keyboard("boo");
    await settleAll(el);
    expect(items(el).map((i) => i.label)).toEqual(["Clothing", "Shoes", "Boots"]);
    expect(item(el, "shoes").expanded).toBe(true);
    await userEvent.keyboard("zzz");
    await settleAll(el);
    expect(items(el).length).toBe(0);
    expect($(el, ".empty").textContent).toContain("No options found");
  });

  it("is required until a value is chosen, resets and clears", async () => {
    const el = await mount(`<form><bk-select-tree name="c" label="Category" required clearable value="gifts">${data}</bk-select-tree></form>`);
    expect(el.checkValidity()).toBe(true);
    el.value = "";
    await el.updateComplete;
    expect(el.checkValidity()).toBe(false);
    el.form!.reset();
    await el.updateComplete;
    expect(el.value).toBe("gifts");
  });

  it("does not open when disabled", async () => {
    const el = await mount(`<bk-select-tree label="Category" disabled>${data}</bk-select-tree>`);
    el.showPicker();
    await el.updateComplete;
    expect(trigger(el).getAttribute("aria-expanded")).toBe("false");
  });
});
