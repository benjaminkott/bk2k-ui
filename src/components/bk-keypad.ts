import { LitElement, css, html, nothing, type PropertyValues } from "lit";
import { repeat } from "lit/directives/repeat.js";
import { LocalizeController } from "../i18n.js";
import { define } from "../internal/define.js";
import { emitDetail } from "../internal/events.js";
import { LateLoad } from "../internal/late.js";
import { styleMap } from "../internal/style-map.js";
import { base } from "../internal/styles.js";
import { lateParts } from "#bk/internal/late/bk-keypad.js";
import type { SortableReorderDetail } from "./bk-sortable.js";
import "./bk-keypad-key.js";
// icons: the core icons that this module draws (scripts/icon-imports.mjs, `make icons`)
import "../icons/set/add.js";
import "../icons/set/close.js";
import "../icons/set/edit.js";
// end of icons
// texts: the texts that this module uses (scripts/text-parts.mjs, `make texts`)
import "#bk/i18n/parts/en/components/bk-keypad.js";
import "#bk/i18n/parts/de/components/bk-keypad.js";
import "#bk/i18n/parts/load/components/bk-keypad.js";
// end of texts

const editParts = new LateLoad(lateParts, "bk-button", "bk-sortable");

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
export interface KeypadKeyDetail { key: KeypadKey }
/** Detail of `add`. */
export interface KeypadAddDetail { place: number }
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
export class BkKeypad extends LitElement {
  static properties = {
    keys: { attribute: false },
    columns: { type: Number, reflect: true, useDefault: true },
    rows: { type: Number, reflect: true },
    label: {},
    selected: { reflect: true },
    editable: { type: Boolean, reflect: true },
    realSize: { type: Boolean, reflect: true, attribute: "real-size" },
    off: { type: Boolean, reflect: true },
  };

  /** The keys. The element does not show a key whose place is not on the display. */
  declare keys: KeypadKey[];
  /** Keys in a row (default 3). */
  declare columns: number;
  /** Rows (default: as many as `columns`). */
  declare rows: number | undefined;
  /** Accessible name. */
  declare label: string | undefined;
  /** Id of the chosen key. */
  declare selected: string | undefined;
  /** The user chooses, moves, adds and deletes keys. */
  declare editable: boolean;
  /** As large as the device. */
  declare realSize: boolean;
  /** The display has no power: no key has a light. */
  declare off: boolean;

  private i18n = new LocalizeController(this);
  /** The scope of the dark colours, the role and the name. */
  private internals = this.attachInternals();

  constructor() {
    super();
    this.keys = [];
    this.columns = 3;
    this.editable = false;
    this.realSize = false;
    this.off = false;
    this.internals.states.add("bk-scope");
  }

  static styles = [base, css`
    :host {
      color-scheme: dark; display: block; block-size: fit-content; min-inline-size: 0; inline-size: 100%; max-inline-size: var(--bk-keypad-width, var(--bk-width-xl)); margin-inline: auto;
      padding: var(--bk-keypad-padding, var(--bk-space-4));
      --_bk-keypad-gap: var(--bk-space-2-5);
      background: var(--bk-keypad-bg, var(--bk-layer-raised-bg)); color: var(--bk-text);
      --bk-ground: var(--bk-keypad-bg, var(--bk-layer-raised-bg)); --bk-ground-tint: transparent;
      border: var(--bk-border-width) solid var(--bk-keypad-border, var(--bk-layer-raised-border));
      border-radius: var(--bk-keypad-radius, var(--bk-radius-xl));
      box-shadow: var(--bk-keypad-shadow, var(--bk-layer-raised-shadow));
    }
    .keys { display: grid; grid-template-columns: repeat(var(--_bk-keypad-columns, 3), minmax(0, 1fr)); gap: var(--bk-keypad-gap, var(--_bk-keypad-gap)); }
    .keys.tight { --_bk-keypad-gap: var(--bk-space-2); }
    :host([real-size]) { padding: var(--bk-keypad-padding, 3mm); max-inline-size: min(100%, var(--bk-keypad-real-width, 72mm)); }
    :host([real-size]) .keys { --_bk-keypad-gap: 2mm; }
    .place { position: relative; display: grid; container-type: inline-size; min-inline-size: 0; aspect-ratio: 1; border-radius: var(--bk-keypad-key-radius, min(50%, 16% * var(--bk-radius-scale))); }
    .place > bk-keypad-key { --bk-keypad-key-size: 100%; }
    .place:focus-visible { outline: var(--bk-focus-ring); outline-offset: var(--bk-focus-offset); }
    .empty { place-items: center; background: var(--bk-keypad-empty-bg, var(--bk-layer-sunken-bg)); }
    /* "Change" is for the keyboard and shows on its focus: a click anywhere on the key does the same. "Delete" also shows on the key under the pointer and on the key in use. A button that does not show takes no pointer: a tap on its place chooses the key. */
    .change-key, .delete-key { position: absolute; inset-block-start: var(--bk-space-1); opacity: 0; pointer-events: none; }
    .change-key { inset-inline-start: var(--bk-space-1); }
    .delete-key { inset-inline-end: var(--bk-space-1); }
    .change-key:focus-within, .place:focus-within > .delete-key { opacity: 1; pointer-events: auto; }
    @media (hover: hover) { .place:hover > .delete-key { opacity: 1; pointer-events: auto; } }
    /* On a small key the button stands over the corner: the middle of the key stays free for a click that chooses it. */
    @container (max-width: 72px) { .delete-key { inset-block-start: calc(-1 * var(--bk-space-1-5)); inset-inline-end: calc(-1 * var(--bk-space-1-5)); } }
    .place[data-sortable-dragging] > .delete-key { opacity: 0; }
    /* Until the late elements are there, the keypad is the same picture without its controls. */
    bk-button:not(:defined) { display: none; }
    @media (forced-colors: active) { .empty { border: var(--bk-border-width) dashed GrayText; } }
  `];

  protected async getUpdateComplete() {
    const done = await super.getUpdateComplete();
    if (this.editable) await editParts.start();
    return done;
  }

  protected willUpdate(changed: PropertyValues<this>) {
    if (this.editable) void editParts.start();
    if (changed.has("editable") || changed.has("label") || !this.hasUpdated) {
      this.internals.role = this.editable ? "group" : "img";
      this.internals.ariaLabel = this.label || null;
    }
  }

  /** The id of the key that has the focus, for the shortcuts of the app (for example, to duplicate a key). */
  get focusedKey(): string | undefined {
    return this.keyOf(this.shadowRoot?.activeElement ?? null)?.id;
  }

  /** Moves the focus to the key at this place, or to the button of an empty place. Call it after "Undo" or after a new key. */
  async focusPlace(place: number) {
    await this.updateComplete;
    await new Promise(requestAnimationFrame);
    const el = this.renderRoot.querySelectorAll<HTMLElement>(".place")[place];
    (el?.querySelector<HTMLElement>(":scope > .add") ?? el)?.focus();
  }

  private at(place: number) { return this.keys.find((k) => k.place === place); }

  private keyOf(el: Element | null) {
    const place = el?.closest(".place");
    return place ? this.at([...this.renderRoot.querySelectorAll(".place")].indexOf(place)) : undefined;
  }

  private choose(e: Event, key: KeypadKey) {
    if (!(e.target as Element).closest(".delete-key")) emitDetail<KeypadKeyDetail>(this, "select", { key });
  }

  private deleteKey(key: KeypadKey) {
    emitDetail<KeypadKeyDetail>(this, "remove", { key });
    void this.focusPlace(key.place);
  }

  private onReorder = (e: CustomEvent<SortableReorderDetail>) => {
    e.stopPropagation();
    const { from, to } = e.detail;
    const key = this.at(from);
    if (!key || !emitDetail<KeypadMoveDetail>(this, "move", { key, from, to, other: this.at(to) }, true)) e.preventDefault();
  };

  private onKeyDown = (e: KeyboardEvent) => {
    if ((e.key !== "Delete" && e.key !== "Backspace") || e.ctrlKey || e.metaKey || e.altKey || e.shiftKey || e.defaultPrevented) return;
    if (this.renderRoot.querySelector("[data-sortable-dragging]")) return;
    const key = this.keyOf(e.target as Element);
    if (!key) return;
    e.preventDefault();
    this.deleteKey(key);
  };

  private renderKey(k: KeypadKey) {
    const face = html`<bk-keypad-key icon=${k.icon ?? nothing} label=${k.label} image=${k.image ?? nothing} hue=${k.hue ?? nothing}
      ?show-label=${k.showLabel} ?selected=${k.id === this.selected} ?off=${this.off}></bk-keypad-key>`;
    if (!this.editable) return html`<div class="place">${face}</div>`;
    return html`<div class="place" role=group aria-label=${k.label} aria-current=${k.id === this.selected ? "true" : nothing} data-sortable-label=${k.label} @click=${(e: Event) => this.choose(e, k)}>
      ${face}
      <bk-button class="change-key" variant="outline" size="sm" icon="edit" label=${this.i18n.t("keypadChange", { key: k.label })}></bk-button>
      <bk-button class="delete-key" variant="outline" size="sm" icon="close" label=${this.i18n.t("keypadDelete", { key: k.label })} @click=${() => this.deleteKey(k)}></bk-button>
    </div>`;
  }

  private renderEmpty(place: number) {
    if (!this.editable) return html`<div class="place empty"></div>`;
    return html`<div class="place empty" data-sortable-empty>
      <bk-button class="add" variant="ghost" icon="add" label=${this.i18n.t("keypadAdd", { place: place + 1 })} @click=${() => emitDetail<KeypadAddDetail>(this, "add", { place })}></bk-button>
    </div>`;
  }

  render() {
    const columns = Math.max(1, Math.trunc(this.columns) || 3);
    const count = columns * Math.max(1, Math.trunc(this.rows ?? columns) || columns);
    const places = repeat(Array.from({ length: count }, (_, i) => this.at(i)), (k, i) => k ? `key-${k.id}` : `empty-${i}`, (k, i) => k ? this.renderKey(k) : this.renderEmpty(i));
    const look = columns > 4 ? "keys tight" : "keys";
    const vars = { "--_bk-keypad-columns": String(columns) };
    return this.editable
      ? html`<bk-sortable class=${look} style=${styleMap(vars)} part="keys" orientation="grid" swap @reorder=${this.onReorder} @keydown=${this.onKeyDown}>${places}</bk-sortable>`
      : html`<div class=${look} style=${styleMap(vars)} part="keys">${places}</div>`;
  }
}

define("bk-keypad", BkKeypad);

declare global {
  interface HTMLElementTagNameMap { "bk-keypad": BkKeypad; }
}
