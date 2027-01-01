import "#bk/i18n/parts/en/shortcuts.js";
import "#bk/i18n/parts/de/shortcuts.js";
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
interface Parsed {
    ctrl: boolean;
    meta: boolean;
    alt: boolean;
    shift: boolean;
    key: string;
}
/** True on macOS, iOS and iPadOS, where Mod is ⌘ (unless overridden by setShortcutPlatform). */
export declare function isApplePlatform(): boolean;
/** Forces the key names of one platform (stories, tests, a settings page preview); `auto` detects again. */
export declare function setShortcutPlatform(platform: "apple" | "other" | "auto"): void;
/** Calls `fn` whenever shortcuts or the platform change; returns the unsubscribe. */
export declare function subscribeShortcuts(fn: () => void): () => void;
/** Adds shortcuts (it replaces an existing id). Returns a function that removes them again. */
export declare function registerShortcuts(shortcuts: Shortcut[]): () => void;
/** Every registered shortcut, in registration order. */
export declare function getShortcuts(): Shortcut[];
/** The shortcut registered under `id`. */
export declare function getShortcut(id: string): Shortcut | undefined;
/**
 * Runs `handler` when the keys of shortcut `id` are pressed, until you call the returned
 * function. The newest handler of an id runs first; returning `false` passes the press to the
 * older ones (a pane that isn't focused). The module calls `preventDefault` on a handled press and stops it.
 * While a list, a menu, a calendar, a colour panel or a popover of the library is open, Escape closes it and runs no shortcut.
 */
export declare function onShortcut(id: string, handler: ShortcutHandler): () => void;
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
export declare function pressOnShortcut(id: string, control: HTMLElement): () => void;
/** Splits "Mod+Shift+P" into modifiers and key; `Mod` resolves for the current platform. */
export declare function parseKeys(keys: string, apple?: boolean): Parsed;
/** Whether a keydown event is the key combination `keys`. */
export declare function matchesKeys(e: KeyboardEvent, keys: string): boolean;
/** The modifiers that a key event reports, in the order of a key string: `["Ctrl", "Shift"]`. */
export declare function modifiersOfEvent(e: KeyboardEvent, options?: {
    windows?: boolean;
}): ("Ctrl" | "Alt" | "Shift" | "Meta")[];
/**
 * The keys of a key press, in the notation of this module: `"Ctrl+Shift+M"`. Undefined for a modifier alone, for a key
 * that a shortcut cannot contain (a dead key, a media key) and while an input method composes. `<bk-input-shortcut>`
 * records with it.
 *
 * The letters and digits are those that the key shows, on every layout. The modifiers are the ones of the keyboard
 * (`Ctrl`, `Alt`, `Shift`, `Meta`), never `Mod`. On Windows, AltGr is `Ctrl+Alt`. On other platforms AltGr alone only
 * selects a sign, and the function returns undefined.
 */
export declare function keysOfEvent(e: KeyboardEvent, options?: {
    windows?: boolean;
}): string | undefined;
/** Marks the element that records keys. No shortcut runs for a key press there. */
export declare const RECORDS_KEYS = "data-bk-records-keys";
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
export declare function isEditableEvent(e: Event): boolean;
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
export declare function formatKeys(idOrKeys: string, options?: FormatKeysOptions): string[];
/** The keys as one string: "⌘⇧P" on a Mac, "Ctrl+Shift+P" elsewhere. */
export declare function formatKeysText(idOrKeys: string, options?: FormatKeysOptions): string;
/** The keys spelled out for screen readers: "Command Shift P" on a Mac, "Ctrl Shift P" elsewhere. */
export declare function describeKeys(idOrKeys: string, options?: FormatKeysOptions): string;
/** The value for `aria-keyshortcuts` ("Meta+Shift+P" / "Control+Shift+P"). */
export declare function ariaKeyShortcuts(idOrKeys: string): string;
/** A label with its keys for tooltips: "Search (⌘K)", "Search (Ctrl+K)"; the label alone without keys. */
export declare function shortcutHint(label: string, idOrKeys: string, options?: FormatKeysOptions): string;
/**
 * Whether a string reads as keys for formatKeys: a combination ("Mod+E") or one named key on its own ("Delete",
 * "Backspace", "Enter", "F2"), which shows as a key cap too. A single letter or symbol ("⌘E", "⌫") does not.
 */
export declare function isKeys(value: string | undefined | null): boolean;
/** Whether a string reads as a key combination for formatKeys ("Mod+E", "Ctrl+Shift+P", "Shift+Enter"). */
export declare function isKeyCombo(value: string | undefined | null): boolean;
export {};
//# sourceMappingURL=shortcuts.d.ts.map