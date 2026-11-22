import { afterEach, describe, expect, it } from "vitest";
import { userEvent } from "vitest/browser";
import { deepActiveElement } from "../internal/anchor.js";
import "./bk-context-menu.js";
import "./bk-menu-item.js";
import "./bk-menu-divider.js";
import type { BkContextMenu, MenuSelectDetail } from "./bk-context-menu.js";
import { frames } from "../test-utils.js";

const settle = () => new Promise((r) => setTimeout(r, 0));
async function mount(markup = MARKUP): Promise<BkContextMenu> {
  const host = document.createElement("div");
  host.innerHTML = markup;
  document.body.append(host);
  await settle();
  await Promise.all([...host.querySelectorAll("*")].map((el) => (el as unknown as { updateComplete?: Promise<unknown> }).updateComplete));
  await settle();
  return host.querySelector("bk-context-menu")!;
}

const MARKUP = `<bk-context-menu>
  <ul slot="target">
    <li id="a" tabindex="0">Report.pdf</li>
    <li id="b" tabindex="0">Notes.txt</li>
  </ul>
  <bk-menu-item value="open">Open</bk-menu-item>
  <bk-menu-item value="rename" disabled>Rename</bk-menu-item>
  <bk-menu-divider></bk-menu-divider>
  <bk-menu-item value="delete" tone="danger">Delete</bk-menu-item>
</bk-context-menu>`;

const panel = (m: BkContextMenu) => m.shadowRoot!.querySelector<HTMLElement>("[popover]")!;
const isOpen = (m: BkContextMenu) => panel(m).matches(":popover-open");
const focusedItem = () => (deepActiveElement()?.getRootNode() as ShadowRoot | undefined)?.host?.getAttribute?.("value") ?? null;
const frame = async (m: BkContextMenu) => {
  await m.updateComplete;
  await frames(2);
};
function rightClick(el: Element, x: number, y: number) {
  return el.dispatchEvent(new MouseEvent("contextmenu", { bubbles: true, composed: true, cancelable: true, clientX: x, clientY: y, button: 2 }));
}

afterEach(() => {
  document.body.innerHTML = "";
});

describe("bk-context-menu", () => {
  it("a contextmenu event opens the menu at the pointer and keeps the browser menu away", async () => {
    const m = await mount();
    const a = m.querySelector("#a")!;
    const r = a.getBoundingClientRect();
    const x = Math.round(r.left + 20);
    const y = Math.round(r.top + 5);
    expect(rightClick(a, x, y)).toBe(false); // default prevented
    await frame(m);
    expect(isOpen(m)).toBe(true);
    expect(m.contextTarget).toBe(a);
    expect(panel(m).getAttribute("role")).toBe("menu");
    expect(panel(m).getAttribute("aria-label")).toBe("Context menu");
    const p = panel(m).getBoundingClientRect();
    expect(Math.abs(p.left - x)).toBeLessThanOrEqual(1);
    expect(Math.abs(p.top - y)).toBeLessThanOrEqual(4); // the enter motion slides in from --bk-space-1
    // From the pointer the menu has focus; ↓ goes to the first item.
    expect(deepActiveElement()).toBe(panel(m));
    await userEvent.keyboard("{ArrowDown}");
    expect(focusedItem()).toBe("open");
  });

  it("a real right-click opens it", async () => {
    const m = await mount();
    await userEvent.click(m.querySelector("#b")!, { button: "right" });
    await frame(m);
    expect(isOpen(m)).toBe(true);
    expect(m.contextTarget).toBe(m.querySelector("#b"));
  });

  it("Shift+F10 on a focused element opens it below the element with the first item focused; Esc returns focus", async () => {
    const m = await mount();
    const b = m.querySelector<HTMLElement>("#b")!;
    b.focus();
    await userEvent.keyboard("{Shift>}{F10}{/Shift}");
    await frame(m);
    expect(isOpen(m)).toBe(true);
    expect(m.contextTarget).toBe(b);
    expect(focusedItem()).toBe("open");
    const p = panel(m).getBoundingClientRect();
    expect(p.top).toBeGreaterThanOrEqual(b.getBoundingClientRect().bottom);
    // Disabled items are skipped, the list wraps.
    await userEvent.keyboard("{ArrowDown}");
    expect(focusedItem()).toBe("delete");
    await userEvent.keyboard("{ArrowDown}");
    expect(focusedItem()).toBe("open");
    await userEvent.keyboard("{Escape}");
    await frame(m);
    expect(isOpen(m)).toBe(false);
    expect(document.activeElement).toBe(b);
  });

  it("the ContextMenu key opens it too", async () => {
    const m = await mount();
    m.querySelector<HTMLElement>("#a")!.focus();
    await userEvent.keyboard("{ContextMenu}");
    await frame(m);
    expect(isOpen(m)).toBe(true);
  });

  it("choosing an item fires select and closes the menu", async () => {
    const m = await mount();
    const a = m.querySelector<HTMLElement>("#a")!;
    a.focus();
    const seen: string[] = [];
    document.addEventListener("select", (e) => seen.push((e as CustomEvent<MenuSelectDetail>).detail.value), { once: true });
    await userEvent.keyboard("{Shift>}{F10}{/Shift}");
    await frame(m);
    await userEvent.keyboard("{Enter}");
    await frame(m);
    expect(seen).toEqual(["open"]);
    expect(isOpen(m)).toBe(false);
    expect(document.activeElement).toBe(a);
  });

  it("a right-click elsewhere while open moves the menu", async () => {
    const m = await mount();
    const a = m.querySelector("#a")!;
    const b = m.querySelector("#b")!;
    rightClick(a, 30, Math.round(a.getBoundingClientRect().top + 2));
    await frame(m);
    const y = Math.round(b.getBoundingClientRect().top + 4);
    rightClick(b, 60, y);
    await frame(m);
    await frame(m);
    expect(isOpen(m)).toBe(true);
    expect(m.contextTarget).toBe(b);
    expect(Math.abs(panel(m).getBoundingClientRect().left - 60)).toBeLessThanOrEqual(1);
  });

  it("disabled leaves the browser menu", async () => {
    const m = await mount();
    m.disabled = true;
    await m.updateComplete;
    expect(rightClick(m.querySelector("#a")!, 10, 10)).toBe(true);
    await frame(m);
    expect(isOpen(m)).toBe(false);
  });

  it("the innermost context menu wins", async () => {
    const outer = await mount(`<bk-context-menu id="outer">
      <div slot="target"><bk-context-menu id="inner"><p slot="target" id="p">x</p><bk-menu-item>Inner</bk-menu-item></bk-context-menu></div>
      <bk-menu-item>Outer</bk-menu-item>
    </bk-context-menu>`);
    const inner = outer.querySelector<BkContextMenu>("#inner")!;
    await inner.updateComplete;
    rightClick(outer.querySelector("#p")!, 10, 10);
    await frame(outer);
    expect(isOpen(inner)).toBe(true);
    expect(isOpen(outer)).toBe(false);
    expect(outer.items.map((i) => i.text)).toEqual(["Outer"]);
  });

  it("items in the target area are not menu items", async () => {
    const m = await mount(`<bk-context-menu><div slot="target"><bk-menu-item>Not mine</bk-menu-item></div><bk-menu-item>Mine</bk-menu-item></bk-context-menu>`);
    expect(m.items.map((i) => i.text)).toEqual(["Mine"]);
  });
});
