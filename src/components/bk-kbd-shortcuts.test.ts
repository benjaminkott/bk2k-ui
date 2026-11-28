import { afterEach, describe, expect, it } from "vitest";
import { registerShortcuts, setShortcutPlatform } from "../shortcuts.js";
import "./bk-dialog.js";
import "./bk-kbd-shortcuts.js";
import type { BkDialog } from "./bk-dialog.js";
import type { BkKbdShortcuts } from "./bk-kbd-shortcuts.js";

const settle = () => new Promise((r) => setTimeout(r, 0));
async function mount<T extends HTMLElement>(markup: string): Promise<T> {
  const host = document.createElement("div");
  host.innerHTML = markup;
  document.body.append(host);
  await settle();
  await Promise.all([...host.querySelectorAll("*")].map((el) => (el as unknown as { updateComplete?: Promise<unknown> }).updateComplete));
  return host.firstElementChild as T;
}

let stop: (() => void) | undefined;
afterEach(() => {
  stop?.();
  document.body.innerHTML = "";
  setShortcutPlatform("auto");
});

describe("bk-kbd-shortcuts", () => {
  it("lists registered shortcuts grouped, live, without hidden ones", async () => {
    setShortcutPlatform("other");
    stop = registerShortcuts([
      { id: "s-a", group: "General", label: "Search", keys: "Mod+K" },
      { id: "s-b", group: "Editing", label: "Save", keys: "Mod+S" },
      { id: "s-c", group: "General", label: "Secret", keys: "Mod+Q", hidden: true },
    ]);
    const el = await mount<BkKbdShortcuts>(`<bk-kbd-shortcuts></bk-kbd-shortcuts>`);
    const headings = [...el.shadowRoot!.querySelectorAll("h3")].map((h) => h.textContent);
    expect(headings).toEqual(expect.arrayContaining(["General", "Editing"]));
    const labels = [...el.shadowRoot!.querySelectorAll("dt")].map((d) => d.textContent);
    expect(labels).toContain("Search");
    expect(labels).not.toContain("Secret");
    const more = registerShortcuts([{ id: "s-d", group: "Editing", label: "Undo", keys: "Mod+Z" }]);
    await el.updateComplete;
    expect([...el.shadowRoot!.querySelectorAll("dt")].map((d) => d.textContent)).toContain("Undo");
    more();
  });

  it("renders inline content that a <bk-dialog> can host", async () => {
    const wrap = await mount<HTMLElement>(`<bk-dialog heading="Tastenkürzel"><bk-kbd-shortcuts></bk-kbd-shortcuts></bk-dialog>`);
    const el = wrap.querySelector<BkKbdShortcuts>("bk-kbd-shortcuts")!;
    el.shortcuts = [{ id: "x", label: "Fett", keys: "Mod+B" }];
    await el.updateComplete;
    expect([...el.shadowRoot!.querySelectorAll("dt")].map((d) => d.textContent)).toEqual(["Fett"]);
    expect("show" in el).toBe(false);
    const dialog = wrap as BkDialog;
    let closed = 0;
    dialog.addEventListener("close", () => closed++);
    dialog.show();
    await dialog.updateComplete;
    expect(dialog.shadowRoot!.querySelector("dialog")!.open).toBe(true);
    dialog.close();
    await dialog.updateComplete;
    expect(closed).toBe(1);
  });
});
