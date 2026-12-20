import { afterEach, describe, expect, it, vi } from "vitest";
import { userEvent } from "vitest/browser";
import { onShortcut, registerShortcuts, setShortcutPlatform } from "../shortcuts.js";
import { settled } from "../testing.js";
import "./bk-dialog.js";
import "./bk-input-shortcut.js";
import type { BkInputShortcut } from "./bk-input-shortcut.js";

async function mount(markup: string): Promise<BkInputShortcut> {
  const host = document.createElement("div");
  host.innerHTML = markup;
  document.body.append(host);
  await settled(host);
  return host.querySelector("bk-input-shortcut")!;
}
const $ = <T extends HTMLElement = HTMLElement>(el: BkInputShortcut, sel: string) => el.shadowRoot!.querySelector<T>(sel);
const input = (el: BkInputShortcut) => $<HTMLInputElement>(el, "input")!;
const caps = (el: BkInputShortcut) => [...el.shadowRoot!.querySelectorAll("bk-kbd")].flatMap((k) => {
  const all = [...k.shadowRoot!.querySelectorAll("kbd")];
  return k.keys ? all.map((c) => c.textContent) : [k.textContent];
});
/** A key press as the browser sends it. Returns the event, so a test sees whether the field took it. */
async function press(el: BkInputShortcut, init: KeyboardEventInit, type = "keydown") {
  const e = new KeyboardEvent(type, { bubbles: true, composed: true, cancelable: true, ...init });
  input(el).dispatchEvent(e);
  await settled(el);
  return e;
}
const ctrlShiftM = { key: "M", code: "KeyM", ctrlKey: true, shiftKey: true };

afterEach(() => {
  document.body.innerHTML = "";
  setShortcutPlatform("auto");
});

describe("bk-input-shortcut", () => {
  it("records the keys, shows them as keycaps and gives the value to the form", async () => {
    setShortcutPlatform("other");
    const el = await mount(`<form><bk-input-shortcut name="keys" label="Shortcut"></bk-input-shortcut></form>`);
    const events: string[] = [];
    for (const type of ["input", "change"]) el.addEventListener(type, () => events.push(`${type}:${el.value}`));
    await press(el, ctrlShiftM);
    expect(el.value).toBe("Ctrl+Shift+M");
    expect(caps(el)).toEqual(["Ctrl", "Shift", "M"]);
    expect(events).toEqual(["input:Ctrl+Shift+M", "change:Ctrl+Shift+M"]);
    expect(new FormData(el.form!).get("keys")).toBe("Ctrl+Shift+M");
    // The same keys again change nothing.
    await press(el, ctrlShiftM);
    expect(events.length).toBe(2);
  });

  it("works with a real keyboard, and the native input has the name and the keys in words", async () => {
    setShortcutPlatform("other");
    const el = await mount(`<bk-input-shortcut label="Shortcut" hint="Press them together"></bk-input-shortcut>`);
    el.focus();
    await userEvent.keyboard("{Control>}{Alt>}k{/Alt}{/Control}");
    await settled(el);
    expect(el.value).toBe("Ctrl+Alt+K");
    expect(input(el).labels![0].textContent).toContain("Shortcut");
    expect(input(el).value).toBe("Ctrl Alt K");
    expect(input(el).getAttribute("aria-describedby")).toContain("hint");
  });

  it("shows the modifiers while the user holds them, translated, and drops them on keyup and blur", async () => {
    setShortcutPlatform("other");
    const el = await mount(`<div lang="de"><bk-input-shortcut label="Kürzel"></bk-input-shortcut></div>`);
    await press(el, { key: "Control", code: "ControlLeft", ctrlKey: true });
    await press(el, { key: "Shift", code: "ShiftLeft", ctrlKey: true, shiftKey: true });
    expect(caps(el)).toEqual(["Strg", "Umschalt"]);
    expect(el.value).toBe("");
    await press(el, { key: "Shift", code: "ShiftLeft", ctrlKey: true }, "keyup");
    expect(caps(el)).toEqual(["Strg"]);
    input(el).dispatchEvent(new FocusEvent("blur"));
    await settled(el);
    expect(caps(el)).toEqual([]);
  });

  it("does not take Tab, Shift+Tab and Escape, and Escape closes a dialog around it", async () => {
    const el = await mount(`<bk-dialog heading="Key"><bk-input-shortcut label="Shortcut" single-key></bk-input-shortcut></bk-dialog>`);
    for (const init of [{ key: "Tab" }, { key: "Tab", shiftKey: true }, { key: "Escape" }]) {
      expect((await press(el, { code: init.key, ...init })).defaultPrevented).toBe(false);
    }
    expect(el.value).toBe("");
    // With a modifier that is not the way out, they are keys like the others.
    expect((await press(el, { key: "Tab", code: "Tab", ctrlKey: true })).defaultPrevented).toBe(true);
    expect(el.value).toBe("Ctrl+Tab");
    const dialog = el.closest("bk-dialog")!;
    dialog.show();
    await settled(dialog);
    el.focus();
    await userEvent.keyboard("{Escape}");
    await settled(dialog);
    expect(dialog.open).toBe(false);
  });

  it("needs a modifier: a refused key tells why, and Shift is enough for a key without text", async () => {
    setShortcutPlatform("other");
    const el = await mount(`<bk-input-shortcut label="Shortcut" value="Ctrl+K"></bk-input-shortcut>`);
    for (const init of [{ key: "m", code: "KeyM" }, { key: "M", code: "KeyM", shiftKey: true }, { key: "F5", code: "F5" }]) {
      await press(el, init);
      expect(el.value).toBe("Ctrl+K");
      expect($(el, "#error")!.textContent).toBe("Hold Ctrl, Alt, or Win while you press the key.");
    }
    await press(el, { key: "F5", code: "F5", shiftKey: true });
    expect(el.value).toBe("Shift+F5");
    expect($(el, "#error")).toBeNull();
    await press(el, { key: "MediaPlayPause", code: "MediaPlayPause", ctrlKey: true });
    expect(el.value).toBe("Shift+F5");
    expect($(el, "#error")!.textContent).toContain("cannot contain this key");
  });

  it("single-key accepts one key, also Backspace and Enter, and the clear button is in the tab order", async () => {
    const el = await mount(`<form><bk-input-shortcut label="Shortcut" single-key clearable></bk-input-shortcut></form>`);
    const submit = vi.fn((e: Event) => e.preventDefault());
    el.form!.addEventListener("submit", submit);
    for (const [init, keys] of [[{ key: "m", code: "KeyM" }, "M"], [{ key: " ", code: "Space" }, "Space"], [{ key: "F5", code: "F5" }, "F5"],
      [{ key: "ArrowUp", code: "ArrowUp" }, "ArrowUp"], [{ key: "Enter", code: "Enter" }, "Enter"], [{ key: "Backspace", code: "Backspace" }, "Backspace"]] as const) {
      await press(el, init);
      expect(el.value).toBe(keys);
    }
    expect(submit).not.toHaveBeenCalled();
    const clear = $<HTMLButtonElement>(el, ".clear")!;
    expect(clear.tabIndex).toBe(0);
    clear.click();
    await settled(el);
    expect(el.value).toBe("");
  });

  it("without single-key Backspace empties the field and Enter submits the form", async () => {
    const el = await mount(`<form><bk-input-shortcut label="Shortcut" value="Ctrl+K" clearable></bk-input-shortcut><button>Save</button></form>`);
    expect($(el, ".clear")!.tabIndex).toBe(-1);
    const change = vi.fn();
    el.addEventListener("change", change);
    await press(el, { key: "Backspace", code: "Backspace" });
    expect([el.value, change.mock.calls.length]).toEqual(["", 1]);
    const submitted = new Promise<void>((done) => el.form!.addEventListener("submit", (e) => { e.preventDefault(); done(); }));
    await press(el, { key: "Enter", code: "Enter" });
    await submitted;
  });

  it("takes the keys before a shortcut of the app, but only while it can record", async () => {
    setShortcutPlatform("other");
    const run = vi.fn();
    const off = [registerShortcuts([{ id: "rec", keys: "Ctrl+K", label: "Search", global: true }]), onShortcut("rec", run)];
    const outside = vi.fn();
    const el = await mount(`<bk-input-shortcut label="Shortcut"></bk-input-shortcut>`);
    document.addEventListener("keydown", outside);
    await press(el, { key: "k", code: "KeyK", ctrlKey: true });
    expect([el.value, run.mock.calls.length, outside.mock.calls.length]).toEqual(["Ctrl+K", 0, 0]);
    el.readonly = true;
    await settled(el);
    await press(el, { key: "k", code: "KeyK", ctrlKey: true });
    expect(run).toHaveBeenCalledTimes(1);
    document.removeEventListener("keydown", outside);
    off.forEach((stop) => stop());
  });

  it("does not listen without the focus and ignores text that is not a key press", async () => {
    const el = await mount(`<bk-input-shortcut label="Shortcut"></bk-input-shortcut>`);
    document.body.dispatchEvent(new KeyboardEvent("keydown", { bubbles: true, key: "k", code: "KeyK", ctrlKey: true }));
    await settled(el);
    expect(el.value).toBe("");
    const paste = new InputEvent("beforeinput", { inputType: "insertFromPaste", data: "x", cancelable: true, bubbles: true });
    input(el).dispatchEvent(paste);
    expect(paste.defaultPrevented).toBe(true);
  });

  it("required, readonly, disabled and reset work as in the other fields", async () => {
    const el = await mount(`<form><bk-input-shortcut name="keys" label="Shortcut" required value="Ctrl+K"></bk-input-shortcut></form>`);
    el.value = "";
    await settled(el);
    expect([el.validity.valueMissing, el.validationMessage]).toEqual([true, "Press the keys for the shortcut."]);
    el.form!.reset();
    await settled(el);
    expect([el.value, el.checkValidity()]).toEqual(["Ctrl+K", true]);
    el.readonly = true;
    await settled(el);
    await press(el, ctrlShiftM);
    expect(el.value).toBe("Ctrl+K");
    el.readonly = false;
    el.disabled = true;
    await settled(el);
    expect([input(el).disabled, new FormData(el.form!).has("keys")]).toEqual([true, false]);
  });

  it("announces the recorded keys", async () => {
    setShortcutPlatform("other");
    const el = await mount(`<bk-input-shortcut label="Shortcut"></bk-input-shortcut>`);
    await press(el, ctrlShiftM);
    await expect.poll(() => document.querySelector("[data-bk-announcer]")?.textContent).toBe("Shortcut: Ctrl Shift M");
  });
});
