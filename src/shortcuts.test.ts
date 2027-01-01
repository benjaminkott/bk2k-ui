import { afterEach, describe, expect, it } from "vitest";
import { userEvent } from "vitest/browser";
import { DEMO_VIDEO } from "./stories/media.js";
import { settled } from "./testing.js";
import "./components/bk-button.js";
import "./components/bk-input-color.js";
import "./components/bk-select.js";
import "./components/bk-tooltip.js";
import "./components/bk-checkbox.js";
import "./components/bk-dialog.js";
import "./components/bk-segmented.js";
import "./components/bk-switch.js";
import "./components/bk-video.js";
import "./components/bk-input-text.js";
import "./components/bk-input-slider.js";
import "./components/bk-split.js";
import "./components/bk-tabs.js";
import "./components/bk-radio-group.js";
import {
  ariaKeyShortcuts, describeKeys, formatKeys, formatKeysText, getShortcuts, isEditableEvent, isKeyCombo, isKeys, keysOfEvent, matchesKeys, onShortcut, pressOnShortcut,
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

  it("a letter matches by its label: Z on a German keyboard has the place of the US Y", () => {
    const z = new KeyboardEvent("keydown", { code: "KeyY", key: "z", ctrlKey: true });
    expect([matchesKeys(z, "Ctrl+Z"), matchesKeys(z, "Ctrl+Y")]).toEqual([true, false]);
    // A Cyrillic letter has no Latin label: the place counts.
    expect(matchesKeys(new KeyboardEvent("keydown", { code: "KeyK", key: "л", ctrlKey: true }), "Ctrl+K")).toBe(true);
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

describe("shortcuts: pressOnShortcut", () => {
  const bound = async (markup: string) => {
    document.body.innerHTML = markup;
    const button = document.querySelector<HTMLElement>("#shoot")!;
    await customElements.whenDefined("bk-button");
    await settled(document.body);
    let presses = 0;
    button.addEventListener("click", () => { presses++; });
    cleanups.push(registerShortcuts([{ id: "test-shoot", keys: "Space", label: "Take a picture" }]), pressOnShortcut("test-shoot", button));
    return { button, press: () => press(document.body, { key: " ", code: "Space" }), count: () => presses };
  };

  it("clicks the button, and stops when it is unbound", async () => {
    const t = await bound(`<bk-button id="shoot">Shoot</bk-button>`);
    expect(t.press().defaultPrevented).toBe(true);
    expect(t.count()).toBe(1);
    cleanups.pop()!();
    expect(t.press().defaultPrevented).toBe(false);
    expect(t.count()).toBe(1);
  });

  it("a button that is off or busy uses the key and does nothing", async () => {
    for (const off of ["disabled", "loading"]) {
      const t = await bound(`<bk-button id="shoot" ${off}>Shoot</bk-button>`);
      expect(t.press().defaultPrevented, off).toBe(true);
      expect(t.count(), off).toBe(0);
      cleanups.splice(0).forEach((fn) => fn());
    }
  });

  it("a button that the user cannot reach passes the key on", async () => {
    for (const markup of [`<div hidden><bk-button id="shoot">Shoot</bk-button></div>`, `<div inert><bk-button id="shoot">Shoot</bk-button></div>`]) {
      const t = await bound(markup);
      expect(t.press().defaultPrevented, markup).toBe(false);
      expect(t.count(), markup).toBe(0);
      cleanups.splice(0).forEach((fn) => fn());
    }
  });

  it("an open modal dialog keeps the key from the page behind it, and not from its own button", async () => {
    const behind = await bound(`<bk-button id="shoot">Shoot</bk-button><bk-dialog heading="Keys"><p>Text</p></bk-dialog>`);
    document.querySelector("bk-dialog")!.show();
    await settled(document.querySelector("bk-dialog")!);
    expect(behind.press().defaultPrevented).toBe(false);
    expect(behind.count()).toBe(0);
    cleanups.splice(0).forEach((fn) => fn());
    const inside = await bound(`<bk-dialog heading="Keys"><bk-button id="shoot">Shoot</bk-button></bk-dialog>`);
    document.querySelector("bk-dialog")!.show();
    await settled(document.querySelector("bk-dialog")!);
    inside.press();
    expect(inside.count()).toBe(1);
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
    expect(result(thumb)).toBe(false); // a slider does not use Space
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
      expect(result(el, "Enter")).toBe(true);
      expect(result(el, "/")).toBe(false);
    }
    // A separator that cannot take the focus is only a line.
    expect(result(document.getElementById("line")!, "ArrowLeft")).toBe(false);
  });
});

describe("shortcuts: Space and Enter on a control", () => {
  /** Presses a key for real. Returns whether the shortcut of the app got it, and what isEditableEvent said. */
  async function pressed(key: string, keys: string) {
    let app = false, editable: boolean | undefined;
    const listen = (e: KeyboardEvent) => { editable = isEditableEvent(e); };
    window.addEventListener("keydown", listen, { capture: true, once: true });
    const off = [registerShortcuts([{ id: "t-press", keys, label: "Play" }]), onShortcut("t-press", () => { app = true; })];
    await userEvent.keyboard(key);
    off.reverse().forEach((run) => run());
    expect(editable).toBe(!app);
    return app;
  }
  const page = async (content: string) => {
    document.body.innerHTML = `<button id="before">Before</button>${content}`;
    await settled();
    document.getElementById("before")!.focus();
  };
  const CONTROLS: [string, string, string][] = [
    ["bk-segmented", `<bk-segmented label="Size" value="a"><bk-segmented-item value="a">A</bk-segmented-item><bk-segmented-item value="b">B</bk-segmented-item></bk-segmented>`, "bk-segmented-item[value=a]"],
    ["bk-radio", `<bk-radio-group label="Size" value="a"><bk-radio value="a">A</bk-radio><bk-radio value="b">B</bk-radio></bk-radio-group>`, "bk-radio[value=a]"],
    ["a native radio", `<input type="radio" name="r" checked id="native">`, "#native"],
    ["bk-checkbox", `<bk-checkbox label="Loop"></bk-checkbox>`, "bk-checkbox"],
    ["bk-switch", `<bk-switch label="Loop"></bk-switch>`, "bk-switch"],
    ["bk-button", `<bk-button>Go</bk-button>`, "bk-button"],
    ["bk-tabs", `<bk-tabs value="a"><bk-tabs-item value="a">A</bk-tabs-item><bk-tabs-item value="b">B</bk-tabs-item></bk-tabs>`, "bk-tabs-item[value=a]"],
  ];

  it.each(CONTROLS)("%s: Space goes to the app after a click, and to the control with the keyboard focus", async (_name, content, target) => {
    await page(content);
    await userEvent.click(document.querySelector(target)!);
    expect(await pressed(" ", "Space")).toBe(true);
    await page(content);
    await userEvent.tab();
    expect(await pressed(" ", "Space")).toBe(false);
  });

  it("with the keyboard focus, Space still checks a box and presses a button, and Enter follows a link", async () => {
    await page(`<bk-checkbox label="Loop"></bk-checkbox><bk-button>Go</bk-button><a href="#there">There</a>`);
    let clicks = 0;
    document.querySelector("bk-button")!.addEventListener("click", () => clicks++);
    await userEvent.tab(); await pressed(" ", "Space");
    expect((document.querySelector("bk-checkbox") as HTMLElement & { checked: boolean }).checked).toBe(true);
    await userEvent.tab(); await pressed(" ", "Space"); await pressed("{Enter}", "Enter");
    expect(clicks).toBe(2);
    await userEvent.tab();
    expect(await pressed("{Enter}", "Enter")).toBe(false);
  });

  it("a slider and a divider leave Space to the app, with the pointer and with the keyboard, and keep their own keys", async () => {
    for (const content of [`<bk-input-slider label="Zoom" value="50"></bk-input-slider>`, `<input type="range" id="native">`]) for (const by of ["click", "tab"]) {
      await page(content);
      const el = document.body.lastElementChild as HTMLElement;
      if (by === "click") await userEvent.click(el.shadowRoot?.querySelector("[part=track]") ?? el); else await userEvent.tab();
      expect(await pressed(" ", "Space"), `${content} ${by}`).toBe(true);
      for (const [key, keys] of [["{ArrowRight}", "Right"], ["{ArrowUp}", "Up"], ["{Home}", "Home"], ["{End}", "End"], ["{PageUp}", "PageUp"], ["{PageDown}", "PageDown"]]) expect(await pressed(key, keys), `${content} ${by} ${key}`).toBe(false);
    }
  });

  it("a radio group keeps the arrow keys after a click", async () => {
    for (const [, content, target] of CONTROLS.slice(0, 3)) {
      await page(content);
      await userEvent.click(document.querySelector(target)!);
      expect(await pressed("{ArrowRight}", "Right"), target).toBe(false);
    }
  });

  it("a second Space after a click goes to the app too, until the keyboard moves the focus", async () => {
    await page(CONTROLS[0][1] + "<button>After</button>");
    await userEvent.click(document.querySelector("bk-segmented-item[value=a]")!);
    expect([await pressed(" ", "Space"), await pressed(" ", "Space")]).toEqual([true, true]);
    await userEvent.keyboard("{ArrowRight}");
    expect(await pressed(" ", "Space")).toBe(false);
    await userEvent.click(document.querySelector("bk-segmented-item[value=a]")!);
    await userEvent.tab(); await userEvent.tab({ shift: true });
    expect(await pressed(" ", "Space")).toBe(false);
  });

  it("the time of bk-video keeps Space: it plays the video", async () => {
    await page(`<bk-video src="${DEMO_VIDEO}#t=3" label="Film"></bk-video>`);
    const time = () => document.querySelector("bk-video")!.shadowRoot!.querySelector<HTMLElement>("[role=slider]");
    await expect.poll(time).not.toBe(null);
    time()!.focus();
    expect(await pressed(" ", "Space")).toBe(false);
  });
});

describe("shortcuts: the keys of a key press", () => {
  const event = (code: string, key: string, held = "", init: KeyboardEventInit = {}) => new KeyboardEvent("keydown", {
    code, key, ctrlKey: held.includes("c"), altKey: held.includes("a"), shiftKey: held.includes("s"), metaKey: held.includes("m"), ...init,
  });

  it.each([
    ["KeyM", "M", "cs", "Ctrl+Shift+M"],
    ["Digit1", "!", "cs", "Ctrl+Shift+1"], // Shift types another sign on a digit
    ["Digit7", "/", "cs", "Ctrl+Shift+7"], // German
    ["Digit1", "&", "c", "Ctrl+1"], // French: the digit needs Shift
    ["Numpad1", "1", "c", "Ctrl+1"],
    ["KeyY", "z", "c", "Ctrl+Z"], // German
    ["Semicolon", "ö", "c", "Ctrl+Ö"], // German
    ["KeyK", "л", "c", "Ctrl+K"], // Cyrillic
    ["KeyL", "@", "a", "Alt+L"], // Option on a Mac
    ["KeyE", "Dead", "a", "Alt+E"], // a dead key of Option
    ["Slash", "?", "cs", "Ctrl+Shift+/"], // US
    ["Equal", "+", "cs", "Ctrl+Shift+="], // US
    ["BracketRight", "+", "c", "Ctrl++"], // German
    ["ArrowLeft", "ArrowLeft", "ca", "Ctrl+Alt+ArrowLeft"],
    ["F13", "F13", "", "F13"],
    ["Space", " ", "a", "Alt+Space"],
    ["KeyV", "v", "m", "Meta+V"],
  ])("%s %s with %s is %s, and matchesKeys finds it again", (code, key, held, keys) => {
    setShortcutPlatform("other");
    const e = event(code, key, held);
    expect(keysOfEvent(e)).toBe(keys);
    expect(matchesKeys(e, keys)).toBe(true);
  });

  it("AltGr is Ctrl+Alt on Windows and no shortcut elsewhere", () => {
    const at = event("KeyQ", "@", "", { modifierAltGraph: true });
    expect(keysOfEvent(at, { windows: true })).toBe("Ctrl+Alt+Q");
    expect(keysOfEvent(at, { windows: false })).toBeUndefined();
  });

  it("a modifier alone, a dead key, a media key and a composition have no keys", () => {
    expect(keysOfEvent(event("ControlLeft", "Control", "c"))).toBeUndefined();
    expect(keysOfEvent(event("Backquote", "Dead", "c"))).toBeUndefined();
    expect(keysOfEvent(event("MediaPlayPause", "MediaPlayPause", "c"))).toBeUndefined();
    expect(keysOfEvent(event("KeyK", "k", "c", { isComposing: true }))).toBeUndefined();
  });
});

describe("shortcuts: Escape and an open popup", () => {
  it("Escape closes the open popup first and runs the shortcut with the next press", async () => {
    let left = 0;
    cleanups.push(registerShortcuts([{ id: "t-leave", keys: "Escape", label: "Leave", global: true }]), onShortcut("t-leave", () => { left++; }));
    document.body.innerHTML = `<bk-input-color aria-label="Colour" value="#336699"></bk-input-color>
      <bk-select aria-label="Size"><option>Small</option><option>Large</option></bk-select>`;
    for (const el of document.body.querySelectorAll<HTMLElement & { open: boolean }>("bk-input-color, bk-select")) {
      await settled(el);
      el.focus();
      el.open = true;
      await settled(el);
      const before = left;
      await userEvent.keyboard("{Escape}");
      await settled(el);
      expect(el.open).toBe(false);
      expect(left).toBe(before);
      await userEvent.keyboard("{Escape}");
      expect(left).toBe(before + 1);
    }
  });

  it("a tooltip does not take Escape from the shortcut", async () => {
    let left = 0;
    cleanups.push(registerShortcuts([{ id: "t-leave", keys: "Escape", label: "Leave", global: true }]), onShortcut("t-leave", () => { left++; }));
    document.body.innerHTML = `<bk-tooltip content="Help" open><bk-button>Help</bk-button></bk-tooltip>`;
    await settled(document.body);
    press(document.body, { key: "Escape" });
    expect(left).toBe(1);
  });
});
