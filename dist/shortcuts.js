import { translate } from "./i18n.js";
import { topModal } from "./internal/announcer.js";
import { popupOpen } from "./internal/popups.js";
import "#bk/i18n/parts/en/shortcuts.js";
import "#bk/i18n/parts/de/shortcuts.js";
const registry = /* @__PURE__ */ new Map();
const handlers = [];
const listeners = /* @__PURE__ */ new Set();
const parsedCache = /* @__PURE__ */ new Map();
let platformOverride;
function isApplePlatform() {
  if (platformOverride !== void 0)
    return platformOverride;
  const nav = globalThis.navigator;
  if (!nav)
    return false;
  return /mac|iphone|ipad|ipod/i.test(nav.userAgentData?.platform || nav.platform || nav.userAgent || "");
}
function setShortcutPlatform(platform) {
  platformOverride = platform === "auto" ? void 0 : platform === "apple";
  notify();
}
function subscribeShortcuts(fn) {
  listeners.add(fn);
  return () => listeners.delete(fn);
}
function notify() {
  listeners.forEach((fn) => fn());
}
function registerShortcuts(shortcuts) {
  for (const s of shortcuts)
    registry.set(s.id, { ...s });
  notify();
  return () => {
    for (const s of shortcuts)
      if (registry.get(s.id)?.keys === s.keys)
        registry.delete(s.id);
    notify();
  };
}
function getShortcuts() {
  return [...registry.values()];
}
function getShortcut(id) {
  return registry.get(id);
}
function onShortcut(id, handler) {
  if (!handlers.length && typeof window !== "undefined")
    window.addEventListener("keydown", onKeydown, true);
  const entry = { id, run: handler };
  handlers.push(entry);
  return () => {
    const i = handlers.indexOf(entry);
    if (i < 0)
      return;
    handlers.splice(i, 1);
    if (!handlers.length && typeof window !== "undefined")
      window.removeEventListener("keydown", onKeydown, true);
  };
}
const shownIn = (n) => n instanceof Element && n.assignedSlot || (n instanceof ShadowRoot ? n.host : n.parentNode);
function pressOnShortcut(id, control) {
  return onShortcut(id, () => {
    if (!control.isConnected || !control.checkVisibility({ visibilityProperty: true }))
      return false;
    const modal = topModal();
    let inModal = !modal;
    for (let n = control; n; n = shownIn(n)) {
      if (n === modal)
        inModal = true;
      if (n instanceof HTMLElement && n.inert)
        return false;
    }
    if (!inModal)
      return false;
    control.click();
  });
}
const ALIASES = {
  esc: "Escape",
  escape: "Escape",
  enter: "Enter",
  return: "Enter",
  space: "Space",
  spacebar: "Space",
  tab: "Tab",
  backspace: "Backspace",
  delete: "Delete",
  del: "Delete",
  insert: "Insert",
  up: "ArrowUp",
  down: "ArrowDown",
  left: "ArrowLeft",
  right: "ArrowRight",
  arrowup: "ArrowUp",
  arrowdown: "ArrowDown",
  arrowleft: "ArrowLeft",
  arrowright: "ArrowRight",
  home: "Home",
  end: "End",
  pageup: "PageUp",
  pagedown: "PageDown",
  plus: "+"
};
const PUNCTUATION_CODES = {
  "/": "Slash",
  ",": "Comma",
  ".": "Period",
  ";": "Semicolon",
  "'": "Quote",
  "[": "BracketLeft",
  "]": "BracketRight",
  "-": "Minus",
  "=": "Equal",
  "\\": "Backslash",
  "`": "Backquote"
};
function upper(char) {
  const big = char.length === 1 ? char.toUpperCase() : char;
  return big.length === 1 ? big : char;
}
const typedSign = (e) => /^[a-z0-9]$/i.test(e.key) ? e.key.toUpperCase() : void 0;
function parseKeys(keys, apple = isApplePlatform()) {
  const cacheKey = `${apple}|${keys}`;
  const hit = parsedCache.get(cacheKey);
  if (hit)
    return hit;
  const parts = keys.trim().replace(/\+\+$/, "+plus").split("+").map((p) => p.trim()).filter(Boolean);
  const raw = parts.pop() ?? "";
  const out = { ctrl: false, meta: false, alt: false, shift: false, key: "" };
  for (const p of parts) {
    const m = p.toLowerCase();
    if (m === "mod")
      apple ? out.meta = true : out.ctrl = true;
    else if (m === "ctrl" || m === "control")
      out.ctrl = true;
    else if (m === "meta" || m === "cmd" || m === "command" || m === "super" || m === "win")
      out.meta = true;
    else if (m === "alt" || m === "option" || m === "opt")
      out.alt = true;
    else if (m === "shift")
      out.shift = true;
  }
  const alias = ALIASES[raw.toLowerCase()];
  out.key = alias ?? (/^f\d{1,2}$/i.test(raw) ? raw.toUpperCase() : upper(raw));
  parsedCache.set(cacheKey, out);
  return out;
}
function codeOf(key) {
  if (/^[A-Z]$/.test(key))
    return `Key${key}`;
  if (/^\d$/.test(key))
    return `Digit${key}`;
  if (key === "+")
    return "Equal";
  return PUNCTUATION_CODES[key] ?? key;
}
function matchesKeys(e, keys) {
  const p = parseKeys(keys);
  if (e.ctrlKey !== p.ctrl || e.metaKey !== p.meta || e.altKey !== p.alt)
    return false;
  const code = codeOf(p.key);
  if (e.code && e.code !== "Unidentified") {
    const typed = /^[A-Z0-9]$/.test(p.key) ? typedSign(e) : void 0;
    if (typed)
      return typed === p.key && e.shiftKey === p.shift;
    if (e.code === code && e.shiftKey === p.shift)
      return true;
    const punctuation = p.key.length === 1 && !/^[A-Z0-9]$/.test(p.key);
    return punctuation && upper(e.key) === p.key && (p.shift ? e.shiftKey : true);
  }
  if (e.shiftKey !== p.shift && !(p.key.length === 1 && !/^[A-Z0-9]$/.test(p.key)))
    return false;
  const k = e.key === " " ? "Space" : e.key.length === 1 ? e.key.toUpperCase() : e.key;
  return k === p.key;
}
const NAMED_KEYS = /* @__PURE__ */ new Set([
  "Enter",
  "Tab",
  "Escape",
  "Backspace",
  "Delete",
  "Insert",
  "Home",
  "End",
  "PageUp",
  "PageDown",
  "ArrowUp",
  "ArrowDown",
  "ArrowLeft",
  "ArrowRight"
]);
const US_SHIFTED = {
  "/": "?",
  ",": "<",
  ".": ">",
  ";": ":",
  "'": '"',
  "[": "{",
  "]": "}",
  "-": "_",
  "=": "+",
  "\\": "|",
  "`": "~"
};
const isWindows = () => /^win/i.test(globalThis.navigator?.userAgentData?.platform || globalThis.navigator?.platform || "");
function modifiersOfEvent(e, options = {}) {
  const altGr = !e.ctrlKey && !e.altKey && e.getModifierState("AltGraph") && (options.windows ?? isWindows());
  const held = [[e.ctrlKey || altGr, "Ctrl"], [e.altKey || altGr, "Alt"], [e.shiftKey, "Shift"], [e.metaKey, "Meta"]];
  return held.filter(([on]) => on).map(([, name]) => name);
}
function keyOfEvent(e) {
  const k = e.key;
  if (k === " " || e.code === "Space")
    return "Space";
  if (NAMED_KEYS.has(k) || /^F([1-9]|1\d|2[0-4])$/.test(k))
    return k;
  const typed = typedSign(e);
  if (typed)
    return typed;
  const digit = /^Digit(\d)$/.exec(e.code)?.[1];
  if (digit)
    return digit;
  const third = e.altKey || e.getModifierState("AltGraph");
  const letter = /^Key([A-Z])$/.exec(e.code)?.[1];
  if (letter && (third || k === "Dead" || !/^\p{Script=Latin}$/u.test(k)))
    return letter;
  if ([...k].length !== 1)
    return void 0;
  const base = Object.keys(PUNCTUATION_CODES).find((c) => PUNCTUATION_CODES[c] === e.code);
  return e.shiftKey && base && US_SHIFTED[base] === k ? base : upper(k);
}
function keysOfEvent(e, options = {}) {
  if (e.isComposing)
    return void 0;
  const held = modifiersOfEvent(e, options);
  if (e.getModifierState("AltGraph") && !held.includes("Alt"))
    return void 0;
  const key = keyOfEvent(e);
  return key && [...held, key].join("+");
}
const RECORDS_KEYS = "data-bk-records-keys";
const LEAVES_SPACE = "data-bk-leaves-space";
const USES_SPACE = "data-bk-uses-space";
const ONLY_NAVIGATES = "data-bk-only-navigates";
const TEXT_INPUT = /^(text|search|email|url|tel|password|number|date|datetime-local|month|week|time)$/i;
const KEY_ROLES = /* @__PURE__ */ new Set(["combobox", "listbox", "option", "searchbox", "spinbutton", "textbox"]);
const NAV_ROLES = /* @__PURE__ */ new Set(["gridcell", "menuitem", "menuitemcheckbox", "menuitemradio", "radio", "separator", "slider", "tab", "treeitem"]);
const HOST_ROLES = { "bk-radio": "radio", "bk-tree-item": "treeitem" };
const NAV_KEYS = /* @__PURE__ */ new Set(["ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight", "Home", "End", "PageUp", "PageDown", " ", "Enter"]);
const SPACE_PRESSES = /* @__PURE__ */ new Set(["button", "checkbox", "radio", "switch", "tab"]);
const ENTER_PRESSES = /* @__PURE__ */ new Set(["button", "link"]);
const PRESS_INPUT = /^(button|submit|reset|image|file|color)$/;
function roleOf(el) {
  const role = el.getAttribute("role") ?? HOST_ROLES[el.localName];
  if (role)
    return role;
  if (el instanceof HTMLInputElement)
    return el.type === "range" ? "slider" : PRESS_INPUT.test(el.type) ? "button" : el.type;
  if (el instanceof HTMLButtonElement || el.localName === "summary")
    return "button";
  return el.matches("a[href], area[href]") ? "link" : "";
}
let pointed = false;
let clicked;
function noteKey(e) {
  const target = e.composedPath()[0];
  if (pointed)
    clicked = target;
  else if (clicked !== target)
    clicked = void 0;
  pointed = false;
}
if (typeof window !== "undefined") {
  window.addEventListener("pointerdown", () => {
    pointed = true;
  }, true);
  window.addEventListener("keydown", noteKey, true);
}
const hasKeyboardFocus = (el) => el !== clicked && el.matches(":focus");
function isEditable(el, e) {
  if (!(el instanceof HTMLElement))
    return false;
  const key = e?.key;
  if (key === " " && !e.shiftKey && el.hasAttribute(LEAVES_SPACE))
    return false;
  if (el instanceof HTMLInputElement && TEXT_INPUT.test(el.type || "text"))
    return true;
  if (el instanceof HTMLTextAreaElement || el instanceof HTMLSelectElement || el.isContentEditable)
    return true;
  const role = roleOf(el);
  if (el.hasAttribute(ONLY_NAVIGATES))
    return key === void 0 || NAV_KEYS.has(key) || el.getAttribute(ONLY_NAVIGATES) === key;
  if (KEY_ROLES.has(role))
    return true;
  if (key === " " && SPACE_PRESSES.has(role) || key === "Enter" && ENTER_PRESSES.has(role))
    return hasKeyboardFocus(el);
  if (key === " " && (role === "slider" || role === "separator"))
    return el.hasAttribute(USES_SPACE);
  return NAV_ROLES.has(role) && (role !== "separator" || el.tabIndex >= 0) && (key === void 0 || NAV_KEYS.has(key));
}
function isEditableEvent(e) {
  if (e.type === "keydown")
    noteKey(e);
  return isEditable(e.composedPath()[0], e);
}
function onKeydown(e) {
  if (e.repeat || e.isComposing || e.defaultPrevented)
    return;
  const source = e.composedPath()[0];
  if (source instanceof Element && source.hasAttribute(RECORDS_KEYS))
    return;
  const matching = /* @__PURE__ */ new Set();
  for (const s of registry.values())
    if (matchesKeys(e, s.keys))
      matching.add(s.id);
  if (!matching.size)
    return;
  if (e.key === "Escape" && popupOpen())
    return;
  const path = e.composedPath();
  const ownKeys = path.some((n) => n instanceof Element && n.hasAttribute("data-own-keys"));
  const typing = isEditable(path[0], e);
  for (let i = handlers.length - 1; i >= 0; i--) {
    const h = handlers[i];
    if (!h || !matching.has(h.id))
      continue;
    const s = registry.get(h.id);
    if (ownKeys && !s?.global)
      continue;
    if (typing && !s?.global && !s?.fields)
      continue;
    if (h.run(e) === false)
      continue;
    e.preventDefault();
    e.stopPropagation();
    return;
  }
}
function keyName(locale, key) {
  return translate(locale, key);
}
function defaultLocale() {
  return globalThis.document?.documentElement.lang || "en";
}
const ARROWS = { ArrowUp: "\u2191", ArrowDown: "\u2193", ArrowLeft: "\u2190", ArrowRight: "\u2192" };
const APPLE_KEYS = { Enter: "\u21A9", Tab: "\u21E5", Backspace: "\u232B", Delete: "\u2326", PageUp: "\u21DE", PageDown: "\u21DF", Home: "\u2196", End: "\u2198" };
const NAMED = { Enter: "keyEnter", Escape: "keyEscape", Space: "keySpace", Tab: "keyTab", Backspace: "keyBackspace", Delete: "keyDelete" };
function resolve(idOrKeys) {
  return registry.get(idOrKeys)?.keys ?? idOrKeys;
}
function displayKey(key, apple, locale) {
  if (ARROWS[key])
    return ARROWS[key];
  if (apple && APPLE_KEYS[key])
    return APPLE_KEYS[key];
  if (NAMED[key])
    return keyName(locale, NAMED[key]);
  if (key === "PageUp")
    return "PgUp";
  if (key === "PageDown")
    return "PgDn";
  return key;
}
function formatKeys(idOrKeys, options = {}) {
  const keys = resolve(idOrKeys);
  if (!keys)
    return [];
  const apple = options.apple ?? isApplePlatform();
  const locale = options.locale ?? defaultLocale();
  const p = parseKeys(keys, apple);
  const out = [];
  if (apple) {
    if (p.ctrl)
      out.push("\u2303");
    if (p.alt)
      out.push("\u2325");
    if (p.shift)
      out.push("\u21E7");
    if (p.meta)
      out.push("\u2318");
  } else {
    if (p.ctrl)
      out.push(keyName(locale, "keyCtrl"));
    if (p.alt)
      out.push(keyName(locale, "keyAlt"));
    if (p.shift)
      out.push(keyName(locale, "keyShift"));
    if (p.meta)
      out.push(keyName(locale, "keyMeta"));
  }
  if (p.key)
    out.push(displayKey(p.key, apple, locale));
  return out;
}
function formatKeysText(idOrKeys, options = {}) {
  const apple = options.apple ?? isApplePlatform();
  return formatKeys(idOrKeys, { ...options, apple }).join(apple ? "" : "+");
}
function describeKeys(idOrKeys, options = {}) {
  const apple = options.apple ?? isApplePlatform();
  if (!apple)
    return formatKeys(idOrKeys, options).join(" ");
  const locale = options.locale ?? defaultLocale();
  const names = { "\u2303": "keyControl", "\u2325": "keyOption", "\u21E7": "keyShift", "\u2318": "keyCommand" };
  const keys = resolve(idOrKeys);
  const p = parseKeys(keys, apple);
  const key = ARROWS[p.key] ? p.key.replace("Arrow", "") : NAMED[p.key] ? keyName(locale, NAMED[p.key]) : p.key;
  return [...formatKeys(keys, { ...options, apple }).slice(0, -1).map((m) => keyName(locale, names[m] ?? m)), key].join(" ");
}
function ariaKeyShortcuts(idOrKeys) {
  const keys = resolve(idOrKeys);
  if (!keys)
    return "";
  const p = parseKeys(keys);
  const key = p.key === "Space" ? "Space" : p.key === "+" ? "Plus" : p.key;
  return [p.ctrl && "Control", p.alt && "Alt", p.shift && "Shift", p.meta && "Meta", key].filter(Boolean).join("+");
}
function shortcutHint(label, idOrKeys, options = {}) {
  const text = idOrKeys ? formatKeysText(idOrKeys, options) : "";
  return text ? `${label} (${text})` : label;
}
function isKeys(value) {
  if (isKeyCombo(value))
    return true;
  const key = value?.trim().toLowerCase() ?? "";
  return key in ALIASES && key.length > 1 && key !== "plus" || /^f([1-9]|1[0-9]|2[0-4])$/.test(key);
}
function isKeyCombo(value) {
  return !!value && /^\s*(mod|ctrl|control|cmd|command|meta|alt|option|opt|shift|super|win)\s*\+\s*\S/i.test(value);
}
export {
  RECORDS_KEYS,
  ariaKeyShortcuts,
  describeKeys,
  formatKeys,
  formatKeysText,
  getShortcut,
  getShortcuts,
  isApplePlatform,
  isEditableEvent,
  isKeyCombo,
  isKeys,
  keysOfEvent,
  matchesKeys,
  modifiersOfEvent,
  onShortcut,
  parseKeys,
  pressOnShortcut,
  registerShortcuts,
  setShortcutPlatform,
  shortcutHint,
  subscribeShortcuts
};
//# sourceMappingURL=shortcuts.js.map
