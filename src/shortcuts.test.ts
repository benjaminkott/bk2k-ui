import { afterEach, describe, expect, it } from "vitest";
import "./components/bk-input-text.js";
import "./components/bk-input-slider.js";
import "./components/bk-split.js";
import "./components/bk-tabs.js";
import "./components/bk-radio-group.js";
import {
  ariaKeyShortcuts, describeKeys, formatKeys, formatKeysText, getShortcuts, isEditableEvent, isKeyCombo, isKeys, matchesKeys, onShortcut,
  registerShortcuts, setShortcutPlatform, shortcutHint,
} from "./shortcuts.js";

const cleanups: (() => void)[] = [];
afterEach(() => {
  cleanups.splice(0).forEach((fn) => fn());
  setShortcutPlatform("auto");
  document.body.innerHTML = "";
});

function press(target: EventTarget, init: KeyboardEventInit) {
  const e = new KeyboardEvent("keydown", { bubbles: true, composed: true, cancelable: true, ...init });
  target.dispatchEvent(e);
  return e;
}

describe("shortcuts: display", () => {
  it("formats Mod per platform and translates key names", () => {
    expect(formatKeys("Mod+Shift+P", { apple: true })).toEqual(["⇧", "⌘", "P"]);
    expect(formatKeys("Mod+Shift+P", { apple: false, locale: "en" })).toEqual(["Ctrl", "Shift", "P"]);
    expect(formatKeys("Mod+Shift+P", { apple: false, locale: "de" })).toEqual(["Strg", "Umschalt", "P"]);
    expect(formatKeys("Alt+Up", { apple: true })).toEqual(["⌥", "↑"]);
    expect(formatKeys("Shift+Enter", { apple: true })).toEqual(["⇧", "↩"]);
    expect(formatKeysText("Mod+K", { apple: true })).toBe("⌘K");
    expect(formatKeysText("Mod+K", { apple: false, locale: "en" })).toBe("Ctrl+K");
    expect(describeKeys("Mod+Shift+P", { apple: true, locale: "en" })).toBe("Shift Command P");
  });

  it("resolves ids, builds hints and aria-keyshortcuts", () => {
    setShortcutPlatform("other");
    cleanups.push(registerShortcuts([{ id: "t-search", keys: "Mod+K", label: "Search" }]));
    expect(getShortcuts().some((s) => s.id === "t-search")).toBe(true);
    expect(formatKeys("t-search", { locale: "en" })).toEqual(["Ctrl", "K"]);
    expect(shortcutHint("Search", "t-search", { locale: "en" })).toBe("Search (Ctrl+K)");
    expect(ariaKeyShortcuts("Mod+Shift+K")).toBe("Control+Shift+K");
    setShortcutPlatform("apple");
    expect(ariaKeyShortcuts("Mod+K")).toBe("Meta+K");
    expect(isKeyCombo("Mod+E")).toBe(true);
    expect(isKeyCombo("⌘E")).toBe(false);
    expect(isKeyCombo("F2")).toBe(false);
    expect(isKeys("Mod+E")).toBe(true);
    expect(isKeys("Delete")).toBe(true);
    expect(isKeys("F2")).toBe(true);
    expect(isKeys("⌫")).toBe(false);
    expect(isKeys("E")).toBe(false);
  });
});

describe("shortcuts: matching", () => {
  it("matches the physical key, ignoring the layout's character", () => {
    setShortcutPlatform("other");
    // German keyboard: Ctrl+Shift+1 types "!" but is still Digit1.
    expect(matchesKeys(new KeyboardEvent("keydown", { code: "Digit1", key: "!", ctrlKey: true, shiftKey: true }), "Mod+Shift+1")).toBe(true);
    expect(matchesKeys(new KeyboardEvent("keydown", { code: "KeyK", key: "k", ctrlKey: true }), "Mod+K")).toBe(true);
    expect(matchesKeys(new KeyboardEvent("keydown", { code: "KeyK", key: "k", ctrlKey: true, shiftKey: true }), "Mod+K")).toBe(false);
    expect(matchesKeys(new KeyboardEvent("keydown", { code: "KeyK", key: "k", metaKey: true }), "Mod+K")).toBe(false);
    // "/" is Shift+7 on German keyboards: the typed character counts.
    expect(matchesKeys(new KeyboardEvent("keydown", { code: "Digit7", key: "/", ctrlKey: true, shiftKey: true }), "Mod+/")).toBe(true);
    // No code (virtual keyboard): the key value counts.
    expect(matchesKeys(new KeyboardEvent("keydown", { key: "k", ctrlKey: true }), "Mod+K")).toBe(true);
    setShortcutPlatform("apple");
    expect(matchesKeys(new KeyboardEvent("keydown", { code: "KeyK", key: "k", metaKey: true }), "Mod+K")).toBe(true);
  });

  it("runs the newest handler first; false passes to older ones", () => {
    setShortcutPlatform("other");
    cleanups.push(registerShortcuts([{ id: "t-go", keys: "Mod+G", label: "Go" }]));
    const calls: string[] = [];
    cleanups.push(onShortcut("t-go", () => void calls.push("old")));
    const stopNew = onShortcut("t-go", () => {
      calls.push("new");
      return false;
    });
    const e = press(document.body, { code: "KeyG", key: "g", ctrlKey: true });
    expect(calls).toEqual(["new", "old"]);
    expect(e.defaultPrevented).toBe(true);
    stopNew();
    press(document.body, { code: "KeyG", key: "g", ctrlKey: true });
    expect(calls).toEqual(["new", "old", "old"]);
  });

  it("skips repeats, composition, editable fields and data-own-keys unless global", () => {
    setShortcutPlatform("other");
    cleanups.push(registerShortcuts([
      { id: "t-local", keys: "Mod+J", label: "Local" },
      { id: "t-global", keys: "Mod+S", label: "Save", global: true },
    ]));
    const calls: string[] = [];
    cleanups.push(onShortcut("t-local", () => void calls.push("local")));
    cleanups.push(onShortcut("t-global", () => void calls.push("global")));
    document.body.innerHTML = `<input id="i"><div data-own-keys><button id="b">x</button></div><input type="checkbox" id="c">`;
    const j = { code: "KeyJ", key: "j", ctrlKey: true };
    const s = { code: "KeyS", key: "s", ctrlKey: true };
    press(document.body, { ...j, repeat: true });
    press(document.body, { ...j, isComposing: true });
    press(document.getElementById("i")!, j);
    press(document.getElementById("b")!, j);
    expect(calls).toEqual([]);
    press(document.getElementById("c")!, j); // a checkbox is not a text field
    press(document.getElementById("i")!, s);
    press(document.getElementById("b")!, s);
    expect(calls).toEqual(["local", "global", "global"]);
  });

  it("fields shortcuts run while typing but not inside data-own-keys", () => {
    setShortcutPlatform("other");
    cleanups.push(registerShortcuts([{ id: "t-fields", keys: "Mod+L", label: "Clear", fields: true }]));
    const calls: string[] = [];
    cleanups.push(onShortcut("t-fields", () => void calls.push("fields")));
    document.body.innerHTML = `<textarea id="t"></textarea><div data-own-keys><textarea id="term"></textarea></div>`;
    const l = { code: "KeyL", key: "l", ctrlKey: true };
    press(document.getElementById("t")!, l);
    expect(calls).toEqual(["fields"]);
    const e = press(document.getElementById("term")!, l);
    expect(calls).toEqual(["fields"]);
    expect(e.defaultPrevented).toBe(false);
  });

  it("an unhandled press is left alone", () => {
    setShortcutPlatform("other");
    cleanups.push(registerShortcuts([{ id: "t-none", keys: "Mod+Y", label: "None" }]));
    cleanups.push(onShortcut("t-other", () => {}));
    const e = press(document.body, { code: "KeyY", key: "y", ctrlKey: true });
    expect(e.defaultPrevented).toBe(false);
  });
});

describe("shortcuts: isEditableEvent", () => {
  it("finds the element in focus inside a shadow root: text fields, selects, ranges and the roles that use keys", async () => {
    document.body.innerHTML = `<bk-input-text id="text" label="Name"></bk-input-text><bk-input-slider id="slider" label="Zoom"></bk-input-slider>
      <div role="listbox" tabindex="0" id="list"></div><button id="button">Play</button><input type="checkbox" id="box"><textarea id="area"></textarea>`;
    const text = document.getElementById("text") as HTMLElement & { updateComplete: Promise<unknown> };
    const slider = document.getElementById("slider") as HTMLElement & { updateComplete: Promise<unknown> };
    await text.updateComplete;
    await slider.updateComplete;
    const result = (el: Element) => {
      let seen: boolean | undefined;
      const listen = (e: Event) => { seen = isEditableEvent(e); };
      document.addEventListener("keydown", listen);
      el.dispatchEvent(new KeyboardEvent("keydown", { key: " ", bubbles: true, composed: true }));
      document.removeEventListener("keydown", listen);
      return seen;
    };
    const input = text.shadowRoot!.querySelector("input")!;
    const thumb = slider.shadowRoot!.querySelector("[role=slider]")!;
    expect(result(input)).toBe(true);
    expect(result(thumb)).toBe(true);
    expect(result(document.getElementById("list")!)).toBe(true);
    expect(result(document.getElementById("area")!)).toBe(true);
    expect(result(document.getElementById("button")!)).toBe(false);
    expect(result(document.getElementById("box")!)).toBe(false);
  });

  it("a divider of bk-split, a tab and a bk-radio count for the navigation keys only", async () => {
    document.body.innerHTML = `<bk-split><div>A</div><div>B</div></bk-split>
      <bk-tabs><bk-tabs-item value="a">A</bk-tabs-item><bk-tabs-item value="b">B</bk-tabs-item></bk-tabs>
      <bk-radio-group label="Size"><bk-radio value="s">S</bk-radio><bk-radio value="m">M</bk-radio></bk-radio-group>
      <div role="separator" id="line"></div>`;
    const split = document.querySelector("bk-split") as HTMLElement & { updateComplete: Promise<unknown> };
    const tabs = document.querySelector("bk-tabs") as HTMLElement & { updateComplete: Promise<unknown> };
    await split.updateComplete;
    await tabs.updateComplete;
    for (const item of document.querySelectorAll<HTMLElement & { updateComplete: Promise<unknown> }>("bk-tabs-item, bk-radio")) await item.updateComplete;
    const result = (el: Element, key: string) => {
      let seen: boolean | undefined;
      const listen = (e: Event) => { seen = isEditableEvent(e); };
      document.addEventListener("keydown", listen);
      el.dispatchEvent(new KeyboardEvent("keydown", { key, bubbles: true, composed: true }));
      document.removeEventListener("keydown", listen);
      return seen;
    };
    const divider = split.shadowRoot!.querySelector("[role=separator]")!;
    const tab = document.querySelector("bk-tabs-item")!.shadowRoot!.querySelector("[role=tab]")!;
    const radio = document.querySelector("bk-radio")!;
    for (const el of [divider, tab, radio]) {
      expect(result(el, "ArrowLeft")).toBe(true);
      expect(result(el, " ")).toBe(true);
      expect(result(el, "/")).toBe(false);
    }
    // A separator that cannot take the focus is only a line.
    expect(result(document.getElementById("line")!, "ArrowLeft")).toBe(false);
  });
});
