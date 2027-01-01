import { translate, type MessageKey } from "./i18n.js";
import { topModal } from "./internal/announcer.js";
import { popupOpen } from "./internal/popups.js";
// texts: the texts that this module uses (scripts/text-parts.mjs, `make texts`)
import "#bk/i18n/parts/en/shortcuts.js";
import "#bk/i18n/parts/de/shortcuts.js";
// end of texts

/**
 * Keyboard shortcuts: one registry of every command and its keys, one listener that hands a key
 * press to whoever handles that command, and helpers to show the keys the way the platform names
 * them.
 *
 *   registerShortcuts([
 *     { id: "search", keys: "Mod+K", label: "Search", group: "General" },
 *     { id: "save", keys: "Mod+S", label: "Save", global: true },
 *   ]);
 *   const stop = onShortcut("search", () => searchField.focus());
 *   formatKeys("search");             // ["⌘", "K"] on a Mac, ["Ctrl", "K"] elsewhere
 *   shortcutHint("Search", "search"); // "Search (⌘K)" / "Search (Ctrl+K)"
 *
 * Write keys as modifiers and one key joined by "+": `Mod` (⌘ on Apple platforms, Ctrl
 * elsewhere), `Ctrl`, `Meta`/`Cmd`, `Alt`/`Option`, `Shift`, then a letter, digit, punctuation
 * (`/ , . ; ' [ ] - = \` and the backquote), or a key name (`Enter`, `Escape`, `Space`, `Tab`,
 * `Backspace`, `Delete`, `Up`/`Down`/`Left`/`Right`, `Home`, `End`, `PageUp`, `PageDown`, `F1`-`F12`).
 *
 * Matching uses the letter or the digit that the key types, so `Mod+Z` is the key with the label Z on every layout. A key
 * that types something else matches by its place (`KeyboardEvent.code`): `Mod+Shift+1` works on a German
 * keyboard where Shift+1 types "!", and `Mod+K` works on a Cyrillic one. Punctuation also matches by the character it
 * types (`/` is Shift+7 on German keyboards), and events without a `code` (virtual keyboards) match by `key`.
 * `keysOfEvent()` is the other direction: the keys of a key press, for a field that records a shortcut.
 * The module ignores repeats and IME composition. While focus is in an element that uses the keys itself
 * (see `isEditableEvent`), only shortcuts marked `fields` or `global` run. Inside an
 * element with `data-own-keys` (a terminal, a code editor), which uses keys like Ctrl+L itself,
 * only shortcuts marked `global` run.
 */

export interface Shortcut {
  /** Command id handlers subscribe to with `onShortcut`. */
  id: string;
  /** "Mod+Shift+P" (see the module docs for the syntax). */
  keys: string;
  /** What the command does, shown in `<bk-kbd-shortcuts>` and tooltips. */
  label: string;
  /** Heading it is listed under in `<bk-kbd-shortcuts>`. */
  group?: string;
  /** Also runs while typing in a field or inside `[data-own-keys]` (use for Mod+S, Mod+K and the like). */
  global?: boolean;
  /** Also runs while typing in a field, but not inside `[data-own-keys]` (a terminal keeps Ctrl+L). */
  fields?: boolean;
  /** Works but is left out of `<bk-kbd-shortcuts>`. */
  hidden?: boolean;
}

/** Handles a command. Return `false` to pass the key press on to the handler registered before. */
export type ShortcutHandler = (event: KeyboardEvent) => boolean | void;

interface Parsed { ctrl: boolean; meta: boolean; alt: boolean; shift: boolean; key: string }

const registry = new Map<string, Shortcut>();
const handlers: { id: string; run: ShortcutHandler }[] = [];
const listeners = new Set<() => void>();
const parsedCache = new Map<string, Parsed>();
let platformOverride: boolean | undefined;

// ---------------------------------------------------------------------------------------------
// Platform

/** True on macOS, iOS and iPadOS, where Mod is ⌘ (unless overridden by setShortcutPlatform). */
export function isApplePlatform(): boolean {
  if (platformOverride !== undefined) return platformOverride;
  const nav = globalThis.navigator as (Navigator & { userAgentData?: { platform?: string } }) | undefined;
  if (!nav) return false;
  return /mac|iphone|ipad|ipod/i.test(nav.userAgentData?.platform || nav.platform || nav.userAgent || "");
}

/** Forces the key names of one platform (stories, tests, a settings page preview); `auto` detects again. */
export function setShortcutPlatform(platform: "apple" | "other" | "auto") {
  platformOverride = platform === "auto" ? undefined : platform === "apple";
  notify();
}

// ---------------------------------------------------------------------------------------------
// Registry

/** Calls `fn` whenever shortcuts or the platform change; returns the unsubscribe. */
export function subscribeShortcuts(fn: () => void): () => void {
  listeners.add(fn);
  return () => listeners.delete(fn);
}

function notify() {
  listeners.forEach((fn) => fn());
}

/** Adds shortcuts (it replaces an existing id). Returns a function that removes them again. */
export function registerShortcuts(shortcuts: Shortcut[]): () => void {
  for (const s of shortcuts) registry.set(s.id, { ...s });
  notify();
  return () => {
    for (const s of shortcuts) if (registry.get(s.id)?.keys === s.keys) registry.delete(s.id);
    notify();
  };
}

/** Every registered shortcut, in registration order. */
export function getShortcuts(): Shortcut[] {
  return [...registry.values()];
}

/** The shortcut registered under `id`. */
export function getShortcut(id: string): Shortcut | undefined {
  return registry.get(id);
}

/**
 * Runs `handler` when the keys of shortcut `id` are pressed, until you call the returned
 * function. The newest handler of an id runs first; returning `false` passes the press to the
 * older ones (a pane that isn't focused). The module calls `preventDefault` on a handled press and stops it.
 * While a list, a menu, a calendar, a colour panel or a popover of the library is open, Escape closes it and runs no shortcut.
 */
export function onShortcut(id: string, handler: ShortcutHandler): () => void {
  if (!handlers.length && typeof window !== "undefined") window.addEventListener("keydown", onKeydown, true);
  const entry = { id, run: handler };
  handlers.push(entry);
  return () => {
    const i = handlers.indexOf(entry);
    if (i < 0) return;
    handlers.splice(i, 1);
    if (!handlers.length && typeof window !== "undefined") window.removeEventListener("keydown", onKeydown, true);
  };
}

/** The parent of a node in the page as the user sees it: through slots and shadow roots. */
const shownIn = (n: Node): Node | null => (n instanceof Element && n.assignedSlot) || (n instanceof ShadowRoot ? n.host : n.parentNode);

/**
 * The keys of shortcut `id` press `control` (a `bk-button`, a native button), until you call the returned function:
 *
 *   registerShortcuts([{ id: "shoot", keys: "Space", label: "Take a picture" }]);
 *   const off = pressOnShortcut("shoot", document.querySelector("#shoot"));
 *
 * It fires the `click` of the control, so the action is in one place. A control that is off or busy uses the key, and
 * nothing happens: Space then does not scroll the page. A control that the user cannot reach (not on the page, hidden, in an
 * `inert` part, behind a modal dialog) passes the key on.
 */
export function pressOnShortcut(id: string, control: HTMLElement): () => void {
  return onShortcut(id, () => {
    if (!control.isConnected || !control.checkVisibility({ visibilityProperty: true })) return false;
    const modal = topModal();
    let inModal = !modal;
    for (let n: Node | null = control; n; n = shownIn(n)) {
      if (n === modal) inModal = true;
      if (n instanceof HTMLElement && n.inert) return false;
    }
    if (!inModal) return false;
    control.click();
  });
}

// ---------------------------------------------------------------------------------------------
// Parsing and matching

const ALIASES: Record<string, string> = {
  esc: "Escape", escape: "Escape", enter: "Enter", return: "Enter", space: "Space", spacebar: "Space", tab: "Tab",
  backspace: "Backspace", delete: "Delete", del: "Delete", insert: "Insert", up: "ArrowUp", down: "ArrowDown",
  left: "ArrowLeft", right: "ArrowRight", arrowup: "ArrowUp", arrowdown: "ArrowDown", arrowleft: "ArrowLeft",
  arrowright: "ArrowRight", home: "Home", end: "End", pageup: "PageUp", pagedown: "PageDown", plus: "+",
};

const PUNCTUATION_CODES: Record<string, string> = {
  "/": "Slash", ",": "Comma", ".": "Period", ";": "Semicolon", "'": "Quote", "[": "BracketLeft", "]": "BracketRight",
  "-": "Minus", "=": "Equal", "\\": "Backslash", "`": "Backquote",
};

/** The capital of one character. "ß" has no single capital and stays. Key names stay. */
function upper(char: string): string {
  const big = char.length === 1 ? char.toUpperCase() : char;
  return big.length === 1 ? big : char;
}

/** The Latin letter or the digit that the key press types, in capitals; undefined for every other key. */
const typedSign = (e: KeyboardEvent) => (/^[a-z0-9]$/i.test(e.key) ? e.key.toUpperCase() : undefined);

/** Splits "Mod+Shift+P" into modifiers and key; `Mod` resolves for the current platform. */
export function parseKeys(keys: string, apple = isApplePlatform()): Parsed {
  const cacheKey = `${apple}|${keys}`;
  const hit = parsedCache.get(cacheKey);
  if (hit) return hit;
  // "Mod++" means the plus key.
  const parts = keys.trim().replace(/\+\+$/, "+plus").split("+").map((p) => p.trim()).filter(Boolean);
  const raw = parts.pop() ?? "";
  const out: Parsed = { ctrl: false, meta: false, alt: false, shift: false, key: "" };
  for (const p of parts) {
    const m = p.toLowerCase();
    if (m === "mod") apple ? (out.meta = true) : (out.ctrl = true);
    else if (m === "ctrl" || m === "control") out.ctrl = true;
    else if (m === "meta" || m === "cmd" || m === "command" || m === "super" || m === "win") out.meta = true;
    else if (m === "alt" || m === "option" || m === "opt") out.alt = true;
    else if (m === "shift") out.shift = true;
  }
  const alias = ALIASES[raw.toLowerCase()];
  out.key = alias ?? (/^f\d{1,2}$/i.test(raw) ? raw.toUpperCase() : upper(raw));
  parsedCache.set(cacheKey, out);
  return out;
}

/** The KeyboardEvent.code of a parsed key. */
function codeOf(key: string): string {
  if (/^[A-Z]$/.test(key)) return `Key${key}`;
  if (/^\d$/.test(key)) return `Digit${key}`;
  if (key === "+") return "Equal";
  return PUNCTUATION_CODES[key] ?? key;
}

/** Whether a keydown event is the key combination `keys`. */
export function matchesKeys(e: KeyboardEvent, keys: string): boolean {
  const p = parseKeys(keys);
  if (e.ctrlKey !== p.ctrl || e.metaKey !== p.meta || e.altKey !== p.alt) return false;
  const code = codeOf(p.key);
  if (e.code && e.code !== "Unidentified") {
    // A letter or a digit that the key types counts before its place: on a German keyboard, Z has the place of the US Y.
    const typed = /^[A-Z0-9]$/.test(p.key) ? typedSign(e) : undefined;
    if (typed) return typed === p.key && e.shiftKey === p.shift;
    if (e.code === code && e.shiftKey === p.shift) return true;
    // Punctuation sits elsewhere on many layouts (and can need Shift): accept the typed character.
    const punctuation = p.key.length === 1 && !/^[A-Z0-9]$/.test(p.key);
    return punctuation && upper(e.key) === p.key && (p.shift ? e.shiftKey : true);
  }
  // No physical key information (virtual keyboards, synthetic events): compare the key value.
  if (e.shiftKey !== p.shift && !(p.key.length === 1 && !/^[A-Z0-9]$/.test(p.key))) return false;
  const k = e.key === " " ? "Space" : e.key.length === 1 ? e.key.toUpperCase() : e.key;
  return k === p.key;
}

/** The keys with a name that a shortcut can contain, besides F1 to F24. */
const NAMED_KEYS = new Set(["Enter", "Tab", "Escape", "Backspace", "Delete", "Insert", "Home", "End", "PageUp", "PageDown",
  "ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight"]);

/** What Shift types on the punctuation keys of a US keyboard, by the sign without Shift. */
const US_SHIFTED: Record<string, string> = {
  "/": "?", ",": "<", ".": ">", ";": ":", "'": "\"", "[": "{", "]": "}", "-": "_", "=": "+", "\\": "|", "`": "~",
};

const isWindows = () => /^win/i.test((globalThis.navigator as (Navigator & { userAgentData?: { platform?: string } }) | undefined)?.userAgentData?.platform
  || globalThis.navigator?.platform || "");

/** The modifiers that a key event reports, in the order of a key string: `["Ctrl", "Shift"]`. */
export function modifiersOfEvent(e: KeyboardEvent, options: { windows?: boolean } = {}): ("Ctrl" | "Alt" | "Shift" | "Meta")[] {
  // On Windows, AltGr is Ctrl+Alt. The browser reports it as AltGraph only.
  const altGr = !e.ctrlKey && !e.altKey && e.getModifierState("AltGraph") && (options.windows ?? isWindows());
  const held = [[e.ctrlKey || altGr, "Ctrl"], [e.altKey || altGr, "Alt"], [e.shiftKey, "Shift"], [e.metaKey, "Meta"]] as const;
  return held.filter(([on]) => on).map(([, name]) => name);
}

/** The key of a key press without its modifiers, as a key string names it; undefined for a key that a shortcut cannot contain. */
function keyOfEvent(e: KeyboardEvent): string | undefined {
  const k = e.key;
  if (k === " " || e.code === "Space") return "Space";
  if (NAMED_KEYS.has(k) || /^F([1-9]|1\d|2[0-4])$/.test(k)) return k;
  const typed = typedSign(e);
  if (typed) return typed;
  // Shift types another sign on a digit, Alt and AltGr on a letter: the place of the key names it.
  const digit = /^Digit(\d)$/.exec(e.code)?.[1];
  if (digit) return digit;
  const third = e.altKey || e.getModifierState("AltGraph");
  const letter = /^Key([A-Z])$/.exec(e.code)?.[1];
  if (letter && (third || k === "Dead" || !/^\p{Script=Latin}$/u.test(k))) return letter;
  if ([...k].length !== 1) return undefined; // a dead key, a media key, a modifier alone
  const base = Object.keys(PUNCTUATION_CODES).find((c) => PUNCTUATION_CODES[c] === e.code);
  return e.shiftKey && base && US_SHIFTED[base] === k ? base : upper(k);
}

/**
 * The keys of a key press, in the notation of this module: `"Ctrl+Shift+M"`. Undefined for a modifier alone, for a key
 * that a shortcut cannot contain (a dead key, a media key) and while an input method composes. `<bk-input-shortcut>`
 * records with it.
 *
 * The letters and digits are those that the key shows, on every layout. The modifiers are the ones of the keyboard
 * (`Ctrl`, `Alt`, `Shift`, `Meta`), never `Mod`. On Windows, AltGr is `Ctrl+Alt`. On other platforms AltGr alone only
 * selects a sign, and the function returns undefined.
 */
export function keysOfEvent(e: KeyboardEvent, options: { windows?: boolean } = {}): string | undefined {
  if (e.isComposing) return undefined;
  const held = modifiersOfEvent(e, options);
  if (e.getModifierState("AltGraph") && !held.includes("Alt")) return undefined;
  const key = keyOfEvent(e);
  return key && [...held, key].join("+");
}

/** Marks the element that records keys. No shortcut runs for a key press there. */
export const RECORDS_KEYS = "data-bk-records-keys";

/**
 * Marks a part of an element that navigates (a clip of `bk-sequence`) but does not use a plain Space. The app gets the key, for
 * example to play and pause.
 */
const LEAVES_SPACE = "data-bk-leaves-space";

/** Marks a slider of an element that uses Space on it (the time of `bk-video`: Space plays and pauses). */
const USES_SPACE = "data-bk-uses-space";

/** Marks a listbox without typeahead (`bk-image-strip`): it uses the navigation keys and the key in the value of the attribute, so the letters stay with the app. */
const ONLY_NAVIGATES = "data-bk-only-navigates";

const TEXT_INPUT = /^(text|search|email|url|tel|password|number|date|datetime-local|month|week|time)$/i;

/** The roles of elements that use every key themselves: typing, typeahead, the arrow keys, Space. */
const KEY_ROLES = new Set(["combobox", "listbox", "option", "searchbox", "spinbutton", "textbox"]);

/** The roles of elements that use the navigation keys themselves (the arrow keys move a value or the focus). */
const NAV_ROLES = new Set(["gridcell", "menuitem", "menuitemcheckbox", "menuitemradio", "radio", "separator", "slider", "tab", "treeitem"]);

/** The elements of the library that set such a role through ElementInternals (it is not an attribute). */
const HOST_ROLES: Record<string, string> = { "bk-radio": "radio", "bk-tree-item": "treeitem" };

/** The keys that a navigating element uses: the arrow keys, Home, End, PageUp, PageDown, Space and Enter. */
const NAV_KEYS = new Set(["ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight", "Home", "End", "PageUp", "PageDown", " ", "Enter"]);

/** The roles of elements that Space changes, but a click does the same. */
const SPACE_PRESSES = new Set(["button", "checkbox", "radio", "switch", "tab"]);

/** The roles of elements that Enter presses, but a click does the same. */
const ENTER_PRESSES = new Set(["button", "link"]);

const PRESS_INPUT = /^(button|submit|reset|image|file|color)$/;

/** The role of an element: its attribute, or the role of the native element for those that a key presses or moves. */
function roleOf(el: HTMLElement): string {
  const role = el.getAttribute("role") ?? HOST_ROLES[el.localName];
  if (role) return role;
  if (el instanceof HTMLInputElement) return el.type === "range" ? "slider" : PRESS_INPUT.test(el.type) ? "button" : el.type; // checkbox, radio
  if (el instanceof HTMLButtonElement || el.localName === "summary") return "button";
  return el.matches("a[href], area[href]") ? "link" : "";
}

/** The last input was the pointer. */
let pointed = false;
/** The element that had the focus at the first key after the pointer. The keys of the user stay there until the focus moves. */
let clicked: EventTarget | undefined;

/** `:focus-visible` cannot tell this: Chromium sets it on a clicked element at the first key, before the event. */
function noteKey(e: Event) {
  const target = e.composedPath()[0];
  if (pointed) clicked = target;
  else if (clicked !== target) clicked = undefined;
  pointed = false;
}

if (typeof window !== "undefined") {
  window.addEventListener("pointerdown", () => { pointed = true; }, true);
  window.addEventListener("keydown", noteKey, true);
}

/** Whether the keyboard, and not a click, brought the user to the element in focus. */
const hasKeyboardFocus = (el: HTMLElement) => el !== clicked && el.matches(":focus");

function isEditable(el: EventTarget | undefined, e?: KeyboardEvent): boolean {
  if (!(el instanceof HTMLElement)) return false;
  const key = e?.key;
  if (key === " " && !e!.shiftKey && el.hasAttribute(LEAVES_SPACE)) return false;
  if (el instanceof HTMLInputElement && TEXT_INPUT.test(el.type || "text")) return true;
  if (el instanceof HTMLTextAreaElement || el instanceof HTMLSelectElement || el.isContentEditable) return true;
  const role = roleOf(el);
  if (el.hasAttribute(ONLY_NAVIGATES)) return key === undefined || NAV_KEYS.has(key) || el.getAttribute(ONLY_NAVIGATES) === key;
  if (KEY_ROLES.has(role)) return true;
  // The keyboard put the focus there: the key presses the control. After a click of the pointer it has nothing more to do there.
  if ((key === " " && SPACE_PRESSES.has(role)) || (key === "Enter" && ENTER_PRESSES.has(role))) return hasKeyboardFocus(el);
  // No slider and no divider uses Space.
  if (key === " " && (role === "slider" || role === "separator")) return el.hasAttribute(USES_SPACE);
  // A separator uses the keys only when it can take the focus (a divider that resizes).
  return NAV_ROLES.has(role) && (role !== "separator" || el.tabIndex >= 0) && (key === undefined || NAV_KEYS.has(key));
}

/**
 * Whether a key event goes to an element that uses the key itself. It reads the element in focus through
 * `composedPath()`. So it also finds the input inside a `bk-input-text`, where `e.target` is the host.
 * - Every key: a text field, a select, contenteditable, and the roles combobox, listbox, option, searchbox,
 *   spinbutton and textbox.
 * - The navigation keys only: the strip of `bk-image-strip`. It has no typeahead, so the letters go to the app, and Escape too while nothing is selected.
 * - The arrow keys, Home, End, PageUp, PageDown and Enter: a slider, a focusable separator (the divider of `bk-split`), and the
 *   roles gridcell, menuitem, radio, tab and treeitem. These elements can be native or of the library.
 * - Space: a gridcell, a menuitem and a treeitem. A slider and a separator do not use Space.
 * - Space on a radio, a checkbox, a switch, a tab and a button, and Enter on a button and a link: only when the keyboard brought
 *   the focus there (Tab, an arrow key). The key then presses the control. After a click with the pointer, the click did this
 *   already, and the key goes to the app until the focus moves.
 * Use it in a `keydown` listener of the app: a key does nothing while the user types or moves a value. Call `preventDefault()` on
 * a key that you use: the page does not scroll, and a button does not take the key too.
 * The shortcuts of `onShortcut` do this check themselves.
 *
 *   document.addEventListener("keydown", (e) => {
 *     if (e.key !== " " || isEditableEvent(e)) return;
 *     e.preventDefault();
 *     togglePlay();
 *   });
 */
export function isEditableEvent(e: Event): boolean {
  if (e.type === "keydown") noteKey(e);
  return isEditable(e.composedPath()[0], e as KeyboardEvent);
}

function onKeydown(e: KeyboardEvent) {
  if (e.repeat || e.isComposing || e.defaultPrevented) return;
  const source = e.composedPath()[0];
  if (source instanceof Element && source.hasAttribute(RECORDS_KEYS)) return;
  const matching = new Set<string>();
  for (const s of registry.values()) if (matchesKeys(e, s.keys)) matching.add(s.id);
  if (!matching.size) return;
  // This listener runs before the popup sees the key. Escape closes the open popup first; the next Escape runs the shortcut.
  if (e.key === "Escape" && popupOpen()) return;
  const path = e.composedPath();
  const ownKeys = path.some((n) => n instanceof Element && n.hasAttribute("data-own-keys"));
  const typing = isEditable(path[0], e);
  // Newest handler first: a view mounted after the app shell gets the command.
  for (let i = handlers.length - 1; i >= 0; i--) {
    const h = handlers[i];
    if (!h || !matching.has(h.id)) continue;
    const s = registry.get(h.id);
    if (ownKeys && !s?.global) continue;
    if (typing && !s?.global && !s?.fields) continue;
    if (h.run(e) === false) continue;
    e.preventDefault();
    e.stopPropagation();
    return;
  }
}

// ---------------------------------------------------------------------------------------------
// Display

function keyName(locale: string, key: string): string {
  return translate(locale, key as MessageKey);
}

function defaultLocale() {
  return globalThis.document?.documentElement.lang || "en";
}

const ARROWS: Record<string, string> = { ArrowUp: "↑", ArrowDown: "↓", ArrowLeft: "←", ArrowRight: "→" };
const APPLE_KEYS: Record<string, string> = { Enter: "↩", Tab: "⇥", Backspace: "⌫", Delete: "⌦", PageUp: "⇞", PageDown: "⇟", Home: "↖", End: "↘" };
const NAMED: Record<string, string> = { Enter: "keyEnter", Escape: "keyEscape", Space: "keySpace", Tab: "keyTab", Backspace: "keyBackspace", Delete: "keyDelete" };

/** `keys` itself, or the keys of the shortcut registered under that id. */
function resolve(idOrKeys: string) {
  return registry.get(idOrKeys)?.keys ?? idOrKeys;
}

function displayKey(key: string, apple: boolean, locale: string) {
  if (ARROWS[key]) return ARROWS[key];
  if (apple && APPLE_KEYS[key]) return APPLE_KEYS[key];
  if (NAMED[key]) return keyName(locale, NAMED[key]);
  if (key === "PageUp") return "PgUp";
  if (key === "PageDown") return "PgDn";
  return key;
}

export interface FormatKeysOptions {
  /** Locale for key names such as Ctrl/Strg (default: `<html lang>`). */
  locale?: string;
  /** Force Apple (`true`) or other (`false`) key names instead of detecting the platform. */
  apple?: boolean;
}

/**
 * The keys of a shortcut id or key string as this platform shows them, one entry per keycap:
 * `["⌘", "⇧", "P"]` on a Mac, `["Ctrl", "Shift", "P"]` elsewhere (`["Strg", "Umschalt", "P"]` in German).
 */
export function formatKeys(idOrKeys: string, options: FormatKeysOptions = {}): string[] {
  const keys = resolve(idOrKeys);
  if (!keys) return [];
  const apple = options.apple ?? isApplePlatform();
  const locale = options.locale ?? defaultLocale();
  const p = parseKeys(keys, apple);
  const out: string[] = [];
  if (apple) {
    // Apple's order: Control, Option, Shift, Command.
    if (p.ctrl) out.push("⌃");
    if (p.alt) out.push("⌥");
    if (p.shift) out.push("⇧");
    if (p.meta) out.push("⌘");
  } else {
    if (p.ctrl) out.push(keyName(locale, "keyCtrl"));
    if (p.alt) out.push(keyName(locale, "keyAlt"));
    if (p.shift) out.push(keyName(locale, "keyShift"));
    if (p.meta) out.push(keyName(locale, "keyMeta"));
  }
  if (p.key) out.push(displayKey(p.key, apple, locale));
  return out;
}

/** The keys as one string: "⌘⇧P" on a Mac, "Ctrl+Shift+P" elsewhere. */
export function formatKeysText(idOrKeys: string, options: FormatKeysOptions = {}): string {
  const apple = options.apple ?? isApplePlatform();
  return formatKeys(idOrKeys, { ...options, apple }).join(apple ? "" : "+");
}

/** The keys spelled out for screen readers: "Command Shift P" on a Mac, "Ctrl Shift P" elsewhere. */
export function describeKeys(idOrKeys: string, options: FormatKeysOptions = {}): string {
  const apple = options.apple ?? isApplePlatform();
  if (!apple) return formatKeys(idOrKeys, options).join(" ");
  const locale = options.locale ?? defaultLocale();
  const names: Record<string, string> = { "⌃": "keyControl", "⌥": "keyOption", "⇧": "keyShift", "⌘": "keyCommand" };
  const keys = resolve(idOrKeys);
  const p = parseKeys(keys, apple);
  const key = ARROWS[p.key] ? p.key.replace("Arrow", "") : NAMED[p.key] ? keyName(locale, NAMED[p.key]) : p.key;
  return [...formatKeys(keys, { ...options, apple }).slice(0, -1).map((m) => keyName(locale, names[m] ?? m)), key].join(" ");
}

/** The value for `aria-keyshortcuts` ("Meta+Shift+P" / "Control+Shift+P"). */
export function ariaKeyShortcuts(idOrKeys: string): string {
  const keys = resolve(idOrKeys);
  if (!keys) return "";
  const p = parseKeys(keys);
  const key = p.key === "Space" ? "Space" : p.key === "+" ? "Plus" : p.key;
  return [p.ctrl && "Control", p.alt && "Alt", p.shift && "Shift", p.meta && "Meta", key].filter(Boolean).join("+");
}

/** A label with its keys for tooltips: "Search (⌘K)", "Search (Ctrl+K)"; the label alone without keys. */
export function shortcutHint(label: string, idOrKeys: string, options: FormatKeysOptions = {}): string {
  const text = idOrKeys ? formatKeysText(idOrKeys, options) : "";
  return text ? `${label} (${text})` : label;
}

/**
 * Whether a string reads as keys for formatKeys: a combination ("Mod+E") or one named key on its own ("Delete",
 * "Backspace", "Enter", "F2"), which shows as a key cap too. A single letter or symbol ("⌘E", "⌫") does not.
 */
export function isKeys(value: string | undefined | null): boolean {
  if (isKeyCombo(value)) return true;
  const key = value?.trim().toLowerCase() ?? "";
  return key in ALIASES && key.length > 1 && key !== "plus" || /^f([1-9]|1[0-9]|2[0-4])$/.test(key);
}

/** Whether a string reads as a key combination for formatKeys ("Mod+E", "Ctrl+Shift+P", "Shift+Enter"). */
export function isKeyCombo(value: string | undefined | null): boolean {
  return !!value && /^\s*(mod|ctrl|control|cmd|command|meta|alt|option|opt|shift|super|win)\s*\+\s*\S/i.test(value);
}
