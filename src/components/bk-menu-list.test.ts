import { afterEach, describe, expect, it } from "vitest";
import { userEvent } from "vitest/browser";
import { deepActiveElement } from "../internal/anchor.js";
// The icons that the tests name as an app would: the whole set.
import "../icons/core.js";
import "./bk-menu-list.js";
import type { BkMenuList, MenuSelectDetail } from "./bk-menu-list.js";
import type { BkMenuItem } from "./bk-menu-item.js";

const settle = () => new Promise((r) => setTimeout(r, 0));
async function mount(markup: string): Promise<BkMenuList> {
  const host = document.createElement("div");
  host.innerHTML = markup;
  document.body.append(host);
  await settle();
  await Promise.all([...host.querySelectorAll("*")].map((el) => (el as unknown as { updateComplete?: Promise<unknown> }).updateComplete));
  await settle();
  return host.querySelector("bk-menu-list")!;
}

const markup = `<button id="before">before</button><bk-menu-list label="Actions">
  <bk-menu-label>File</bk-menu-label>
  <bk-menu-item value="rename" icon="edit">Rename</bk-menu-item>
  <bk-menu-item value="copy" disabled>Copy</bk-menu-item>
  <bk-menu-item value="duplicate">Duplicate</bk-menu-item>
  <bk-menu-divider></bk-menu-divider>
  <bk-menu-item value="delete" tone="danger">Delete</bk-menu-item>
</bk-menu-list><button id="after">after</button>`;

const item = (l: BkMenuList, v: string) => l.querySelector<BkMenuItem>(`bk-menu-item[value="${v}"]`)!;
const focusedItem = () => (deepActiveElement()?.getRootNode() as ShadowRoot | undefined)?.host?.getAttribute?.("value") ?? null;

afterEach(() => {
  document.body.innerHTML = "";
});

describe("bk-menu-list", () => {
  it("a current item shows the selected background and says so", async () => {
    const l = await mount(`<bk-menu-list label="Folders"><bk-menu-item value="a">a</bk-menu-item><bk-menu-item value="b" current>b</bk-menu-item></bk-menu-list>`);
    const inner = (v: string) => item(l, v).shadowRoot!.querySelector<HTMLElement>(".item")!;
    expect(inner("b").getAttribute("aria-current")).toBe("true");
    expect(inner("a").hasAttribute("aria-current")).toBe(false);
    expect(getComputedStyle(inner("b")).backgroundColor).not.toBe(getComputedStyle(inner("a")).backgroundColor);
    item(l, "b").current = false;
    await item(l, "b").updateComplete;
    expect(inner("b").hasAttribute("aria-current")).toBe(false);
  });

  it("is a menu inline: role, name, items, no surface", async () => {
    const l = await mount(markup);
    expect(l.items.map((i) => i.value)).toEqual(["rename", "copy", "duplicate", "delete"]);
    const ax = (l as unknown as { internals: ElementInternals }).internals;
    expect(ax.role).toBe("menu");
    expect(ax.ariaLabel).toBe("Actions");
    const s = getComputedStyle(l);
    expect(s.backgroundColor).toBe("rgba(0, 0, 0, 0)");
    expect(s.boxShadow).toBe("none");
    expect(s.paddingTop).toBe("0px");
  });

  it("one item is the Tab stop; arrows wrap and skip disabled; Home/End; Tab leaves", async () => {
    const l = await mount(markup);
    document.getElementById("before")!.focus();
    await userEvent.keyboard("{Tab}");
    expect(focusedItem()).toBe("rename");
    await userEvent.keyboard("{ArrowDown}");
    expect(focusedItem()).toBe("duplicate");
    await userEvent.keyboard("{ArrowDown}{ArrowDown}");
    expect(focusedItem()).toBe("rename");
    await userEvent.keyboard("{ArrowUp}");
    expect(focusedItem()).toBe("delete");
    await userEvent.keyboard("{Home}");
    expect(focusedItem()).toBe("rename");
    await userEvent.keyboard("{End}");
    expect(focusedItem()).toBe("delete");
    await l.updateComplete;
    await userEvent.keyboard("{Tab}");
    expect(deepActiveElement()?.id).toBe("after");
    await userEvent.keyboard("{Shift>}{Tab}{/Shift}"); // back to the last focused item (roving tabindex)
    expect(focusedItem()).toBe("delete");
  });

  it("typeahead jumps to the next match", async () => {
    await mount(markup);
    document.getElementById("before")!.focus();
    await userEvent.keyboard("{Tab}");
    await userEvent.keyboard("d");
    expect(focusedItem()).toBe("duplicate");
    await userEvent.keyboard("d");
    expect(focusedItem()).toBe("delete");
  });

  it("Enter and click fire click on the item and a cancelable select on the list", async () => {
    const l = await mount(markup);
    const events: string[] = [];
    item(l, "duplicate").addEventListener("click", () => events.push("click"));
    document.body.addEventListener("select", (e) => events.push(`select:${(e as CustomEvent<MenuSelectDetail>).detail.value}`), { once: true });
    item(l, "duplicate").focus();
    await userEvent.keyboard("{Enter}");
    expect(events).toEqual(["click", "select:duplicate"]);
    let detail: MenuSelectDetail | undefined;
    l.addEventListener("select", (e) => (detail = (e as CustomEvent<MenuSelectDetail>).detail), { once: true });
    await userEvent.click(item(l, "delete"));
    expect(detail?.item).toBe(item(l, "delete"));
  });

  it("disabled items can't be chosen", async () => {
    const l = await mount(markup);
    let selects = 0;
    l.addEventListener("select", () => selects++);
    item(l, "copy").click();
    expect(selects).toBe(0);
  });

  it("a long path in the description breaks instead of being cut off", async () => {
    const path = "/home/alex/projects/a_long_folder_name_without_a_place_to_break";
    const l = await mount(`<div style="width: 200px"><bk-menu-list label="x">
      <bk-menu-item value="a" description="${path}">A</bk-menu-item>
      <bk-menu-item value="b">B<span slot="description">${path}</span><span slot="end">1 h 30 min</span></bk-menu-item></bk-menu-list></div>`);
    for (const value of ["a", "b"]) {
      const line = l.querySelector(`[value="${value}"]`)!.shadowRoot!.querySelector<HTMLElement>(".description")!;
      expect(line.scrollWidth, value).toBeLessThanOrEqual(line.clientWidth);
    }
  });

  it("an item with a disabled-reason says why, stays in the keyboard order and can't be chosen", async () => {
    const l = await mount(`<bk-menu-list label="x">
      <bk-menu-item value="a">A</bk-menu-item>
      <bk-menu-item value="b" href="#gone" description="Second line" removable disabled-reason="Not on this device yet.">B</bk-menu-item>
      <bk-menu-item value="c" disabled>C</bk-menu-item></bk-menu-list>`);
    const got: string[] = [];
    for (const type of ["select", "remove"]) l.addEventListener(type, () => got.push(type));
    const b = item(l, "b");
    const row = () => b.shadowRoot!.querySelector<HTMLElement>(".item")!;
    const line = () => b.shadowRoot!.querySelector<HTMLElement>(".description")!;
    expect(row().getAttribute("aria-disabled")).toBe("true");
    // Off means no link either.
    expect(row().localName).toBe("div");
    expect(line().textContent!.trim()).toBe("Not on this device yet.");
    expect(line().checkVisibility()).toBe(true);
    // The reason keeps its contrast, the label is quiet.
    expect(getComputedStyle(row()).opacity).toBe("1");
    expect(getComputedStyle(line()).opacity).toBe("1");
    expect(Number(getComputedStyle(b.shadowRoot!.querySelector(".label")!).opacity)).toBeLessThan(1);
    item(l, "a").focus();
    await userEvent.keyboard("{ArrowDown}");
    expect(focusedItem()).toBe("b");
    await userEvent.keyboard("{Enter}{Delete}");
    b.click();
    expect(got).toEqual([]);
    await userEvent.keyboard("{ArrowDown}");
    expect(focusedItem()).toBe("a");
    b.disabledReason = undefined;
    await b.updateComplete;
    expect(row().localName).toBe("a");
    expect(b.descriptionText).toBe("Second line");
    expect(getComputedStyle(b.shadowRoot!.querySelector(".label")!).opacity).toBe("1");
  });

  it("an empty disabled-reason leaves the item on", async () => {
    const l = await mount(`<bk-menu-list label="x"><bk-menu-item value="a" disabled-reason="">A</bk-menu-item></bk-menu-list>`);
    let selects = 0;
    l.addEventListener("select", () => selects++);
    item(l, "a").click();
    expect(selects).toBe(1);
    expect(getComputedStyle(item(l, "a").shadowRoot!.querySelector(".label")!).opacity).toBe("1");
  });

  it("checkbox and radio items toggle their state", async () => {
    const l = await mount(`<bk-menu-list>
      <bk-menu-item type="checkbox" value="grid">Grid</bk-menu-item>
      <bk-menu-item type="radio" name="sort" value="name" checked>Name</bk-menu-item>
      <bk-menu-item type="radio" name="sort" value="date">Date</bk-menu-item></bk-menu-list>`);
    item(l, "grid").focus();
    await userEvent.keyboard(" ");
    item(l, "date").click();
    await l.updateComplete;
    expect(item(l, "grid").checked).toBe(true);
    expect(item(l, "name").checked).toBe(false);
    expect(item(l, "date").checked).toBe(true);
  });

  it("--bk-row-pad sets the row padding; keyboard focus shows a ring, mouse focus none", async () => {
    const l = await mount(`<bk-menu-list style="--bk-row-pad: 7px"><bk-menu-item>One</bk-menu-item><bk-menu-item>Two</bk-menu-item></bk-menu-list>`);
    const row = (i: number) => l.querySelectorAll("bk-menu-item")[i].shadowRoot!.querySelector<HTMLElement>(".item")!;
    expect(getComputedStyle(row(0)).paddingTop).toBe("7px");
    await userEvent.click(row(0));
    expect(getComputedStyle(row(0)).outlineStyle).toBe("none");
    await userEvent.keyboard("{ArrowDown}");
    expect(getComputedStyle(row(1)).outlineStyle).not.toBe("none");
  });

  it("falls back to the translated name", async () => {
    const wrap = document.createElement("div");
    wrap.lang = "de";
    wrap.innerHTML = `<bk-menu-list><bk-menu-item>Edit</bk-menu-item></bk-menu-list>`;
    document.body.append(wrap);
    const l = wrap.querySelector("bk-menu-list")!;
    await l.updateComplete;
    expect((l as unknown as { internals: ElementInternals }).internals.ariaLabel).toBe("Menü");
  });
});

describe("bk-menu-list: submenu", () => {
  it("works inline: Arrow keys open and close, the nested items are not items of the list", async () => {
    const l = await mount(`<bk-menu-list label="Actions"><bk-menu-item value="a">A</bk-menu-item>
      <bk-menu-item value="b">B<bk-menu-list slot="submenu" label="B"><bk-menu-item value="b1">B1</bk-menu-item></bk-menu-list></bk-menu-item></bk-menu-list>`);
    expect(l.items.map((i) => i.value)).toEqual(["a", "b"]);
    item(l, "a").focus();
    await userEvent.keyboard("{ArrowDown}");
    expect(focusedItem()).toBe("b");
    await userEvent.keyboard("{ArrowRight}");
    await settle();
    expect(focusedItem()).toBe("b1");
    await userEvent.keyboard("{ArrowLeft}");
    await settle();
    expect(focusedItem()).toBe("b");
    expect(item(l, "b").submenuOpen).toBe(false);
  });
});

describe("bk-menu-item removable", () => {
  const history = `<bk-menu-list label="Recent searches">
    <bk-menu-item value="one" removable>one</bk-menu-item>
    <bk-menu-item value="two" removable>two</bk-menu-item>
    <bk-menu-item value="three" removable>three</bk-menu-item>
  </bk-menu-list>`;
  const row = (i: BkMenuItem) => i.shadowRoot!.querySelector<HTMLElement>(".item")!;

  it("a click on the remove button fires remove and does not choose the item", async () => {
    const l = await mount(history);
    const removed: string[] = [];
    let selected = 0;
    l.addEventListener("remove", (e) => removed.push((e as CustomEvent<{ value: string }>).detail.value));
    l.addEventListener("select", () => selected++);
    const button = item(l, "two").shadowRoot!.querySelector<HTMLElement>("[part=remove]")!;
    expect(button.getAttribute("aria-hidden")).toBe("true");
    expect(button.title).toBe("Remove two");
    await userEvent.click(button);
    expect([removed, selected]).toEqual([["two"], 0]);
  });

  it("Delete fires remove, the focus moves to the next item, and the row names the key", async () => {
    const l = await mount(history);
    l.addEventListener("remove", (e) => (e as CustomEvent<{ item: BkMenuItem }>).detail.item.remove());
    expect(row(item(l, "two")).getAttribute("aria-keyshortcuts")).toBe("Delete");
    expect(row(item(l, "two")).getAttribute("aria-description")).toBe("Press Delete to remove");
    item(l, "two").focus();
    await userEvent.keyboard("{Delete}");
    expect(l.querySelector('[value="two"]')).toBeNull();
    expect(focusedItem()).toBe("three");
    await userEvent.keyboard("{Delete}");
    expect(focusedItem()).toBe("one");
  });

  it("a disabled or plain item has no remove button and ignores Delete", async () => {
    const l = await mount(`<bk-menu-list label="x"><bk-menu-item value="a" removable disabled>a</bk-menu-item><bk-menu-item value="b">b</bk-menu-item></bk-menu-list>`);
    let removed = 0;
    l.addEventListener("remove", () => removed++);
    expect(item(l, "a").shadowRoot!.querySelector("[part=remove]")).toBeNull();
    expect(item(l, "b").shadowRoot!.querySelector("[part=remove]")).toBeNull();
    item(l, "b").focus();
    await userEvent.keyboard("{Delete}");
    expect(removed).toBe(0);
  });

  it("a link item with target=_blank shows the external icon and says that it opens a new tab", async () => {
    const l = await mount(`<bk-menu-list label="Links"><bk-menu-item value="docs" href="https://example.com" target="_blank">Docs</bk-menu-item><bk-menu-item value="home" href="#home">Home</bk-menu-item></bk-menu-list>`);
    const a = item(l, "docs").shadowRoot!.querySelector("a")!;
    expect(a.querySelector<HTMLElement>("[part=new-tab]")!.getAttribute("name")).toBe("external");
    expect(a.querySelector(".sr-only")!.textContent).toBe("(opens in a new tab)");
    expect(a.rel).toBe("noopener noreferrer");
    expect(item(l, "home").shadowRoot!.querySelector("[part=new-tab]")).toBeNull();
  });
});


it("updates the Tab stop when entries become disabled or hidden, including after reconnecting", async () => {
  const l = await mount(markup);
  const first = item(l, "rename");
  const next = item(l, "duplicate");
  const last = item(l, "delete");
  const flush = async () => {
    await settle();
    await l.updateComplete;
    await Promise.all(l.items.map(i => i.updateComplete));
  };
  first.disabled = true;
  await flush();
  expect(next.tabStop).toBe(true);
  document.getElementById("before")!.focus();
  await userEvent.keyboard("{Tab}");
  expect(focusedItem()).toBe("duplicate");
  next.hidden = true;
  await flush();
  expect(last.tabStop).toBe(true);
  const parent = l.parentElement!;
  l.remove();
  parent.append(l);
  last.disabled = true;
  await flush();
  expect(l.items.every(i => !i.tabStop)).toBe(true);
  first.disabled = false;
  await flush();
  expect(first.tabStop).toBe(true);
});
