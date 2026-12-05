import { afterEach, describe, expect, it } from "vitest";
import { registerShortcuts, setShortcutPlatform } from "../shortcuts.js";
import "./bk-kbd.js";
import "./bk-menu-item.js";
import type { BkKbd } from "./bk-kbd.js";

const settle = () => new Promise((r) => setTimeout(r, 0));
async function mount<T extends HTMLElement>(markup: string): Promise<T> {
  const host = document.createElement("div");
  host.innerHTML = markup;
  document.body.append(host);
  await settle();
  await Promise.all([...host.querySelectorAll("*")].map((el) => (el as unknown as { updateComplete?: Promise<unknown> }).updateComplete));
  return host.firstElementChild as T;
}
const caps = (el: Element) => [...el.shadowRoot!.querySelectorAll("kbd")].map((k) => k.textContent);

afterEach(() => {
  document.body.innerHTML = "";
  setShortcutPlatform("auto");
});

describe("bk-kbd", () => {
  it("renders platform keycaps with a spoken text, and follows platform changes", async () => {
    setShortcutPlatform("other");
    const el = await mount<BkKbd>(`<bk-kbd keys="Mod+Shift+P"></bk-kbd>`);
    expect(caps(el)).toEqual(["Ctrl", "Shift", "P"]);
    expect(el.shadowRoot!.querySelector(".caps")!.getAttribute("aria-hidden")).toBe("true");
    expect(el.shadowRoot!.querySelector(".sr-only")!.textContent).toBe("Ctrl Shift P");
    setShortcutPlatform("apple");
    await el.updateComplete;
    expect(caps(el)).toEqual(["⇧", "⌘", "P"]);
    expect(el.shadowRoot!.querySelector(".sr-only")!.textContent).toBe("Shift Command P");
  });

  it("uses the closest lang for key names", async () => {
    setShortcutPlatform("other");
    const wrap = await mount<HTMLElement>(`<div lang="de"><bk-kbd keys="Mod+Enter"></bk-kbd></div>`);
    expect(caps(wrap.querySelector("bk-kbd")!)).toEqual(["Strg", "Eingabe"]);
  });

  it("shows a registered shortcut by id, or slotted text", async () => {
    setShortcutPlatform("other");
    const stop = registerShortcuts([{ id: "kbd-test", keys: "Alt+N", label: "New" }]);
    const el = await mount<BkKbd>(`<bk-kbd shortcut="kbd-test"></bk-kbd>`);
    expect(caps(el)).toEqual(["Alt", "N"]);
    stop();
    await el.updateComplete;
    // A shortcut that is not registered (any more) shows nothing and takes no space.
    expect(caps(el)).toEqual([]);
    expect([el.matches(":state(empty)"), getComputedStyle(el).display]).toEqual([true, "none"]);
    const again = registerShortcuts([{ id: "kbd-test", keys: "Alt+N", label: "New" }]);
    await el.updateComplete;
    expect([caps(el), el.matches(":state(empty)")]).toEqual([["Alt", "N"], false]);
    again();
    const lit = await mount<BkKbd>(`<bk-kbd>Esc</bk-kbd>`);
    expect(lit.shadowRoot!.querySelector("kbd slot")).not.toBeNull();
  });
});

describe("bk-menu-item shortcut", () => {
  it("renders key combos as bk-kbd with aria-keyshortcuts, other text as is", async () => {
    setShortcutPlatform("other");
    const item = await mount<HTMLElement>(`<bk-menu-item shortcut="Mod+E">Edit</bk-menu-item>`);
    const row = item.shadowRoot!.querySelector("[role=menuitem]")!;
    const kbd = item.shadowRoot!.querySelector<BkKbd>("bk-kbd")!;
    await kbd.updateComplete;
    expect(caps(kbd)).toEqual(["Ctrl", "E"]);
    expect(kbd.getAttribute("aria-hidden")).toBe("true");
    expect(row.getAttribute("aria-keyshortcuts")).toBe("Control+E");
    const plain = await mount<HTMLElement>(`<bk-menu-item shortcut="⌘E">Edit</bk-menu-item>`);
    expect(plain.shadowRoot!.querySelector("bk-kbd")).toBeNull();
    expect(plain.shadowRoot!.querySelector(".shortcut")!.textContent).toBe("⌘E");
    expect(plain.shadowRoot!.querySelector("[role=menuitem]")!.hasAttribute("aria-keyshortcuts")).toBe(false);
  });
});

describe("bk-kbd translation", () => {
  it("is not translated by a page translator", async () => {
    const kbd = await mount<BkKbd>(`<bk-kbd keys="Mod+K"></bk-kbd>`);
    expect(kbd.shadowRoot!.querySelector(".caps")!.getAttribute("translate")).toBe("no");
    const plain = await mount<BkKbd>(`<bk-kbd>Esc</bk-kbd>`);
    expect(plain.shadowRoot!.querySelector("kbd")!.getAttribute("translate")).toBe("no");
  });
});
