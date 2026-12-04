import { translate } from "./i18n.js";
const registry = new Map();
const handlers = [];
const listeners = new Set();
const parsedCache = new Map();
let platformOverride;
// ---------------------------------------------------------------------------------------------
// Platform
/** True on macOS, iOS and iPadOS, where Mod is ⌘ (unless overridden by setShortcutPlatform). */
export function isApplePlatform() {
    if (platformOverride !== undefined)
        return platformOverride;
    const nav = globalThis.navigator;
    if (!nav)
        return false;
    return /mac|iphone|ipad|ipod/i.test(nav.userAgentData?.platform || nav.platform || nav.userAgent || "");
}
/** Forces the key names of one platform (stories, tests, a settings page preview); `auto` detects again. */
export function setShortcutPlatform(platform) {
    platformOverride = platform === "auto" ? undefined : platform === "apple";
    notify();
}
// ---------------------------------------------------------------------------------------------
// Registry
/** Calls `fn` whenever shortcuts or the platform change; returns the unsubscribe. */
export function subscribeShortcuts(fn) {
    listeners.add(fn);
    return () => listeners.delete(fn);
}
function notify() {
    listeners.forEach((fn) => fn());
}
/** Adds shortcuts (it replaces an existing id). Returns a function that removes them again. */
export function registerShortcuts(shortcuts) {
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
/** Every registered shortcut, in registration order. */
export function getShortcuts() {
    return [...registry.values()];
}
/** The shortcut registered under `id`. */
export function getShortcut(id) {
    return registry.get(id);
}
/**
 * Runs `handler` when the keys of shortcut `id` are pressed, until you call the returned
 * function. The newest handler of an id runs first; returning `false` passes the press to the
 * older ones (a pane that isn't focused). The module calls `preventDefault` on a handled press and stops it.
 */
export function onShortcut(id, handler) {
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
// ---------------------------------------------------------------------------------------------
// Parsing and matching
const ALIASES = {
    esc: "Escape", escape: "Escape", enter: "Enter", return: "Enter", space: "Space", spacebar: "Space", tab: "Tab",
    backspace: "Backspace", delete: "Delete", del: "Delete", insert: "Insert", up: "ArrowUp", down: "ArrowDown",
    left: "ArrowLeft", right: "ArrowRight", arrowup: "ArrowUp", arrowdown: "ArrowDown", arrowleft: "ArrowLeft",
    arrowright: "ArrowRight", home: "Home", end: "End", pageup: "PageUp", pagedown: "PageDown", plus: "+",
};
const PUNCTUATION_CODES = {
    "/": "Slash", ",": "Comma", ".": "Period", ";": "Semicolon", "'": "Quote", "[": "BracketLeft", "]": "BracketRight",
    "-": "Minus", "=": "Equal", "\\": "Backslash", "`": "Backquote",
};
/** Splits "Mod+Shift+P" into modifiers and key; `Mod` resolves for the current platform. */
export function parseKeys(keys, apple = isApplePlatform()) {
    const cacheKey = `${apple}|${keys}`;
    const hit = parsedCache.get(cacheKey);
    if (hit)
        return hit;
    // "Mod++" means the plus key.
    const parts = keys.trim().replace(/\+\+$/, "+plus").split("+").map((p) => p.trim()).filter(Boolean);
    const raw = parts.pop() ?? "";
    const out = { ctrl: false, meta: false, alt: false, shift: false, key: "" };
    for (const p of parts) {
        const m = p.toLowerCase();
        if (m === "mod")
            apple ? (out.meta = true) : (out.ctrl = true);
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
    out.key = alias ?? (/^f\d{1,2}$/i.test(raw) ? raw.toUpperCase() : raw.length === 1 ? raw.toUpperCase() : raw);
    parsedCache.set(cacheKey, out);
    return out;
}
/** The KeyboardEvent.code of a parsed key. */
function codeOf(key) {
    if (/^[A-Z]$/.test(key))
        return `Key${key}`;
    if (/^\d$/.test(key))
        return `Digit${key}`;
    if (key === "+")
        return "Equal";
    return PUNCTUATION_CODES[key] ?? key;
}
/** Whether a keydown event is the key combination `keys`. */
export function matchesKeys(e, keys) {
    const p = parseKeys(keys);
    if (e.ctrlKey !== p.ctrl || e.metaKey !== p.meta || e.altKey !== p.alt)
        return false;
    const code = codeOf(p.key);
    if (e.code && e.code !== "Unidentified") {
        if (e.code === code && e.shiftKey === p.shift)
            return true;
        // Punctuation sits elsewhere on many layouts (and can need Shift): accept the typed character.
        const punctuation = p.key.length === 1 && !/^[A-Z0-9]$/.test(p.key);
        return punctuation && e.key === p.key && (p.shift ? e.shiftKey : true);
    }
    // No physical key information (virtual keyboards, synthetic events): compare the key value.
    if (e.shiftKey !== p.shift && !(p.key.length === 1 && !/^[A-Z0-9]$/.test(p.key)))
        return false;
    const k = e.key === " " ? "Space" : e.key.length === 1 ? e.key.toUpperCase() : e.key;
    return k === p.key;
}
const TEXT_INPUT = /^(text|search|email|url|tel|password|number|date|datetime-local|month|week|time)$/i;
function isEditable(el) {
    if (!(el instanceof HTMLElement))
        return false;
    if (el instanceof HTMLInputElement)
        return TEXT_INPUT.test(el.type || "text");
    return el instanceof HTMLTextAreaElement || el instanceof HTMLSelectElement || el.isContentEditable;
}
function onKeydown(e) {
    if (e.repeat || e.isComposing || e.defaultPrevented)
        return;
    const matching = new Set();
    for (const s of registry.values())
        if (matchesKeys(e, s.keys))
            matching.add(s.id);
    if (!matching.size)
        return;
    const path = e.composedPath();
    const ownKeys = path.some((n) => n instanceof Element && n.hasAttribute("data-own-keys"));
    const typing = isEditable(path[0]);
    // Newest handler first: a view mounted after the app shell gets the command.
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
// ---------------------------------------------------------------------------------------------
// Display
function keyName(locale, key) {
    return translate(locale, key);
}
function defaultLocale() {
    return globalThis.document?.documentElement.lang || "en";
}
const ARROWS = { ArrowUp: "↑", ArrowDown: "↓", ArrowLeft: "←", ArrowRight: "→" };
const APPLE_KEYS = { Enter: "↩", Tab: "⇥", Backspace: "⌫", Delete: "⌦", PageUp: "⇞", PageDown: "⇟", Home: "↖", End: "↘" };
const NAMED = { Enter: "keyEnter", Escape: "keyEscape", Space: "keySpace", Tab: "keyTab", Backspace: "keyBackspace", Delete: "keyDelete" };
/** `keys` itself, or the keys of the shortcut registered under that id. */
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
/**
 * The keys of a shortcut id or key string as this platform shows them, one entry per keycap:
 * `["⌘", "⇧", "P"]` on a Mac, `["Ctrl", "Shift", "P"]` elsewhere (`["Strg", "Umschalt", "P"]` in German).
 */
export function formatKeys(idOrKeys, options = {}) {
    const keys = resolve(idOrKeys);
    if (!keys)
        return [];
    const apple = options.apple ?? isApplePlatform();
    const locale = options.locale ?? defaultLocale();
    const p = parseKeys(keys, apple);
    const out = [];
    if (apple) {
        // Apple's order: Control, Option, Shift, Command.
        if (p.ctrl)
            out.push("⌃");
        if (p.alt)
            out.push("⌥");
        if (p.shift)
            out.push("⇧");
        if (p.meta)
            out.push("⌘");
    }
    else {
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
/** The keys as one string: "⌘⇧P" on a Mac, "Ctrl+Shift+P" elsewhere. */
export function formatKeysText(idOrKeys, options = {}) {
    const apple = options.apple ?? isApplePlatform();
    return formatKeys(idOrKeys, { ...options, apple }).join(apple ? "" : "+");
}
/** The keys spelled out for screen readers: "Command Shift P" on a Mac, "Ctrl Shift P" elsewhere. */
export function describeKeys(idOrKeys, options = {}) {
    const apple = options.apple ?? isApplePlatform();
    if (!apple)
        return formatKeys(idOrKeys, options).join(" ");
    const locale = options.locale ?? defaultLocale();
    const names = { "⌃": "keyControl", "⌥": "keyOption", "⇧": "keyShift", "⌘": "keyCommand" };
    const keys = resolve(idOrKeys);
    const p = parseKeys(keys, apple);
    const key = ARROWS[p.key] ? p.key.replace("Arrow", "") : NAMED[p.key] ? keyName(locale, NAMED[p.key]) : p.key;
    return [...formatKeys(keys, { ...options, apple }).slice(0, -1).map((m) => keyName(locale, names[m] ?? m)), key].join(" ");
}
/** The value for `aria-keyshortcuts` ("Meta+Shift+P" / "Control+Shift+P"). */
export function ariaKeyShortcuts(idOrKeys) {
    const keys = resolve(idOrKeys);
    if (!keys)
        return "";
    const p = parseKeys(keys);
    const key = p.key === "Space" ? "Space" : p.key === "+" ? "Plus" : p.key;
    return [p.ctrl && "Control", p.alt && "Alt", p.shift && "Shift", p.meta && "Meta", key].filter(Boolean).join("+");
}
/** A label with its keys for tooltips: "Search (⌘K)", "Search (Ctrl+K)"; the label alone without keys. */
export function shortcutHint(label, idOrKeys, options = {}) {
    const text = idOrKeys ? formatKeysText(idOrKeys, options) : "";
    return text ? `${label} (${text})` : label;
}
/**
 * Whether a string reads as keys for formatKeys: a combination ("Mod+E") or one named key on its own ("Delete",
 * "Backspace", "Enter", "F2"), which shows as a key cap too. A single letter or symbol ("⌘E", "⌫") does not.
 */
export function isKeys(value) {
    if (isKeyCombo(value))
        return true;
    const key = value?.trim().toLowerCase() ?? "";
    return key in ALIASES && key.length > 1 && key !== "plus" || /^f([1-9]|1[0-9]|2[0-4])$/.test(key);
}
/** Whether a string reads as a key combination for formatKeys ("Mod+E", "Ctrl+Shift+P", "Shift+Enter"). */
export function isKeyCombo(value) {
    return !!value && /^\s*(mod|ctrl|control|cmd|command|meta|alt|option|opt|shift|super|win)\s*\+\s*\S/i.test(value);
}
//# sourceMappingURL=shortcuts.js.map