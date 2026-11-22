import { afterEach, describe, expect, it } from "vitest";
import "./bk-command-palette.js";
import type { BkCommandPalette, CommandItem, CommandSelectDetail } from "./bk-command-palette.js";

const items: CommandItem[] = [
  { id: "new-project", label: "New project", group: "Actions", keywords: ["create"] },
  { id: "new-page", label: "New page", group: "Actions" },
  { id: "settings", label: "Settings", group: "Go to", href: "#settings" },
  { id: "inbox", label: "Inbox", group: "Go to" },
];

async function mount(attrs = ""): Promise<BkCommandPalette> {
  const el = document.createElement("bk-command-palette");
  el.items = items;
  for (const [k, v] of attrs.split(/\s+/).filter(Boolean).map((a) => a.split("="))) el.setAttribute(k, v ?? "");
  document.body.append(el);
  await el.updateComplete;
  return el;
}
const menu = (el: BkCommandPalette) => el.menu!;
const dialog = (el: BkCommandPalette) => el.shadowRoot!.querySelector("bk-dialog")!.shadowRoot!.querySelector("dialog")!;
const input = (el: BkCommandPalette) => menu(el).shadowRoot!.querySelector("input")!;
async function key(el: BkCommandPalette, k: string) {
  input(el).dispatchEvent(new KeyboardEvent("keydown", { key: k, bubbles: true, composed: true, cancelable: true }));
  await el.updateComplete;
}

afterEach(() => {
  document.body.innerHTML = "";
  localStorage.clear();
});

describe("bk-command-palette", () => {
  it("opens with the attribute as a named modal around a command menu and focuses the combobox", async () => {
    const el = await mount("open");
    expect(dialog(el).open).toBe(true);
    expect(dialog(el).matches(":modal")).toBe(true);
    expect(dialog(el).getAttribute("aria-label")).toBe("Command palette");
    expect(menu(el).shadowRoot!.activeElement).toBe(input(el));
    expect(el.visibleItems.map((i) => i.id)).toEqual(items.map((i) => i.id));
  });

  it("closes after a select that is not cancelled; lifecycle events don't bubble", async () => {
    const el = await mount("open");
    let cancel = true;
    let bubbled = 0;
    document.body.addEventListener("close", () => bubbled++);
    el.addEventListener("select", (e) => {
      expect((e as CustomEvent<CommandSelectDetail>).detail.item.id).toBe("new-project");
      if (cancel) e.preventDefault();
    });
    await key(el, "Enter");
    await el.updateComplete;
    expect(el.open).toBe(true);
    cancel = false;
    const closed = new Promise((r) => el.addEventListener("close", r, { once: true }));
    await key(el, "Enter");
    await closed;
    expect(el.open).toBe(false);
    expect(dialog(el).open).toBe(false);
    expect(bubbled).toBe(0);
  });

  it("closes on Escape (dialog cancel) and clears the query", async () => {
    const el = await mount("open");
    menu(el).query = "new";
    dialog(el).dispatchEvent(new Event("cancel", { cancelable: true }));
    await el.updateComplete;
    expect(el.open).toBe(false);
    expect(menu(el).query).toBe("");
  });

  it("toggles with the Mod+K shortcut", async () => {
    const el = await mount();
    const mac = /mac/i.test(navigator.platform);
    const press = () => window.dispatchEvent(new KeyboardEvent("keydown", { key: "k", code: "KeyK", ctrlKey: !mac, metaKey: mac, bubbles: true, cancelable: true }));
    press();
    await el.updateComplete;
    expect(el.open).toBe(true);
    el.close();
    await el.updateComplete;
    el.shortcut = "";
    await el.updateComplete;
    press();
    await el.updateComplete;
    expect(el.open).toBe(false);
  });

  it("adds the Esc hint in German", async () => {
    document.documentElement.lang = "de";
    try {
      const el = await mount("open");
      expect(input(el).placeholder).toBe("Suchen oder Befehl ausführen …");
      expect(el.shadowRoot!.querySelector("[slot=hints]")!.textContent).toContain("zum Schließen");
    } finally {
      document.documentElement.lang = "";
    }
  });
});
