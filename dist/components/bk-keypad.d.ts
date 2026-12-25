import { LitElement, type PropertyValues } from "lit";
import "./bk-keypad-key.js";
import "../icons/set/add.js";
import "../icons/set/close.js";
import "../icons/set/edit.js";
import "#bk/i18n/parts/en/components/bk-keypad.js";
import "#bk/i18n/parts/de/components/bk-keypad.js";
import "#bk/i18n/parts/load/components/bk-keypad.js";
/** One key of a `bk-keypad`, as it looks now. */
export interface KeypadKey {
    /** Unique id. */
    id: string;
    /** Its place, row by row from 0. A place without a key is empty. */
    place: number;
    /** What to call the key. The app always gives it, also when the key does not show it. */
    label: string;
    /** Icon name. */
    icon?: string;
    /** URL of a picture that fills the key. It replaces the icon and the light. */
    image?: string;
    /** The light: a category colour `1` to `8`. */
    hue?: "1" | "2" | "3" | "4" | "5" | "6" | "7" | "8";
    /** Shows the name on the key. */
    showLabel?: boolean;
}
/** Detail of `select` and `remove`. */
export interface KeypadKeyDetail {
    key: KeypadKey;
}
/** Detail of `add`. */
export interface KeypadAddDetail {
    place: number;
}
/** Detail of `move`. */
export interface KeypadMoveDetail {
    key: KeypadKey;
    from: number;
    to: number;
    /** The key that was at `to`. It goes to `from`. */
    other?: KeypadKey;
}
/**
 * The display of a programmable keypad: a fixed grid of square keys in a dark case. Each place is fixed and can be empty.
 * Without `editable` it is a picture of the device. With `editable` the user chooses, moves, adds and deletes keys on it.
 *
 * ```html
 * <bk-keypad label="Keys of the desk keypad" editable .keys=${[
 *   { id: "mic", place: 0, icon: "mic-off", label: "Muted", hue: "8" },
 *   { id: "start", place: 4, icon: "bolt", label: "Start the day", showLabel: true },
 * ]}></bk-keypad>
 * ```
 *
 * **The app controls the keys.** The element changes nothing itself: it fires an event, and the app changes its data
 * and sets `keys` again. So "Undo" is also part of the app: it puts the key back and calls `focusPlace()`.
 *
 * ```js
 * pad.addEventListener("move", ({ detail: { key, from, to, other } }) => {
 *   keys = keys.map((k) => k.id === key.id ? { ...k, place: to } : k.id === other?.id ? { ...k, place: from } : k);
 *   pad.keys = keys;
 * });
 * ```
 *
 * **Keys.** The icon says what the key does, and the name is secondary. Show it (`showLabel`) only where the icon does not
 * say enough. On a display of 4 inches a name is readable with up to 3 keys in a row. A key with two states gets the look of
 * the state that it has now.
 *
 * **Size.** The keypad is as wide as its container, up to `--bk-keypad-width`. With `real-size` it is as large as the device
 * (`--bk-keypad-real-width`), so the user sees what is readable there. A browser shows millimetres nearly, not exactly.
 *
 * The case is dark in both themes. The corners of the keys follow `--bk-radius-scale`.
 *
 * @tag bk-keypad
 * @csspart keys - The grid of the places.
 * @cssprop --bk-keypad-width - Largest width (default --bk-width-xl).
 * @cssprop --bk-keypad-real-width - Width with `real-size` (default 72mm, a display of 4 inches).
 * @cssprop --bk-keypad-padding - Space between the keys and the edge of the case (default --bk-space-4, 3mm with `real-size`).
 * @cssprop --bk-keypad-gap - Space between the keys (default --bk-space-2-5, --bk-space-2 from 5 columns, 2mm with `real-size`).
 * @cssprop --bk-keypad-radius - Corner radius of the case (default --bk-radius-xl).
 * @cssprop --bk-keypad-bg - Background of the case (default --bk-layer-raised-bg).
 * @cssprop --bk-keypad-border - Border colour of the case (default --bk-layer-raised-border).
 * @cssprop --bk-keypad-shadow - Shadow of the case (default --bk-layer-raised-shadow).
 * @cssprop --bk-keypad-empty-bg - Background of an empty place (default --bk-layer-sunken-bg).
 * @cssprop --bk-keypad-key-radius - Corner radius of a key and of an empty place (default 16 % of the width times --bk-radius-scale).
 * @fires {CustomEvent<KeypadKeyDetail>} select - The user chooses a key (a click on it, or its button "Change"). The detail is `{ key }`. The event bubbles.
 * @fires {CustomEvent<KeypadAddDetail>} add - The user wants a new key on an empty place. The detail is `{ place }`. The event bubbles.
 * @fires {CustomEvent<KeypadMoveDetail>} move - The user drops a key on another place. The detail is `{ key, from, to, other }`. The event is cancelable and bubbles.
 * @fires {CustomEvent<KeypadKeyDetail>} remove - The user deletes a key (Delete, Backspace or its button). The detail is `{ key }`. The event bubbles.
 * @keyboard Tab - With `editable`: move to the next key, its buttons or an empty place.
 * @keyboard Space, Enter - On a key: pick it up, then drop it. On a button: press it.
 * @keyboard ↑, ↓, ←, → - With a key picked up: move it to the next place. ← and → follow the writing direction.
 * @keyboard Home, End - With a key picked up: move it to the first or last place.
 * @keyboard Escape - Cancel the move.
 * @keyboard Delete, Backspace - Delete the key that has the focus.
 * @a11y Without `editable` the keypad is one picture (role `img`) with the name `label`: say in it what the keys are. With `editable` it is a `group` with this name, and each key is a group with its own name.
 * @a11y A live region announces each step of a move. After a key is deleted, the focus is on the button of its empty place.
 */
export declare class BkKeypad extends LitElement {
    static properties: {
        keys: {
            attribute: boolean;
        };
        columns: {
            type: NumberConstructor;
            reflect: boolean;
            useDefault: boolean;
        };
        rows: {
            type: NumberConstructor;
            reflect: boolean;
        };
        label: {};
        selected: {
            reflect: boolean;
        };
        editable: {
            type: BooleanConstructor;
            reflect: boolean;
        };
        realSize: {
            type: BooleanConstructor;
            reflect: boolean;
            attribute: string;
        };
        off: {
            type: BooleanConstructor;
            reflect: boolean;
        };
    };
    /** The keys. The element does not show a key whose place is not on the display. */
    keys: KeypadKey[];
    /** Keys in a row (default 3). */
    columns: number;
    /** Rows (default: as many as `columns`). */
    rows: number | undefined;
    /** Accessible name. */
    label: string | undefined;
    /** Id of the chosen key. */
    selected: string | undefined;
    /** The user chooses, moves, adds and deletes keys. */
    editable: boolean;
    /** As large as the device. */
    realSize: boolean;
    /** The display has no power: no key has a light. */
    off: boolean;
    private i18n;
    /** The scope of the dark colours, the role and the name. */
    private internals;
    constructor();
    static styles: import("lit").CSSResult[];
    protected getUpdateComplete(): Promise<boolean>;
    protected willUpdate(changed: PropertyValues<this>): void;
    /** The id of the key that has the focus, for the shortcuts of the app (for example, to duplicate a key). */
    get focusedKey(): string | undefined;
    /** Moves the focus to the key at this place, or to the button of an empty place. Call it after "Undo" or after a new key. */
    focusPlace(place: number): Promise<void>;
    private at;
    private keyOf;
    private choose;
    private deleteKey;
    private onReorder;
    private onKeyDown;
    private renderKey;
    private renderEmpty;
    render(): import("lit-html").TemplateResult<1>;
}
declare global {
    interface HTMLElementTagNameMap {
        "bk-keypad": BkKeypad;
    }
}
//# sourceMappingURL=bk-keypad.d.ts.map