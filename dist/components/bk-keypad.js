import { LitElement, css, html, nothing } from "lit";
import { repeat } from "lit/directives/repeat.js";
import { LocalizeController } from "../i18n.js";
import { define } from "../internal/define.js";
import { emitDetail } from "../internal/events.js";
import { LateLoad } from "../internal/late.js";
import { styleMap } from "../internal/style-map.js";
import { base } from "../internal/styles.js";
import { lateParts } from "#bk/internal/late/bk-keypad.js";
import "./bk-keypad-key.js";
import "../icons/set/add.js";
import "../icons/set/close.js";
import "../icons/set/edit.js";
import "#bk/i18n/parts/en/components/bk-keypad.js";
import "#bk/i18n/parts/de/components/bk-keypad.js";
import "#bk/i18n/parts/load/components/bk-keypad.js";
const editParts = new LateLoad(lateParts, "bk-button", "bk-sortable");
class BkKeypad extends LitElement {
  static properties = {
    keys: { attribute: false },
    columns: { type: Number, reflect: true, useDefault: true },
    rows: { type: Number, reflect: true },
    label: {},
    selected: { reflect: true },
    editable: { type: Boolean, reflect: true },
    realSize: { type: Boolean, reflect: true, attribute: "real-size" },
    off: { type: Boolean, reflect: true }
  };
  i18n = new LocalizeController(this);
  /** The scope of the dark colours, the role and the name. */
  internals = this.attachInternals();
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
  async getUpdateComplete() {
    const done = await super.getUpdateComplete();
    if (this.editable)
      await editParts.start();
    return done;
  }
  willUpdate(changed) {
    if (this.editable)
      void editParts.start();
    if (changed.has("editable") || changed.has("label") || !this.hasUpdated) {
      this.internals.role = this.editable ? "group" : "img";
      this.internals.ariaLabel = this.label || null;
    }
  }
  /** The id of the key that has the focus, for the shortcuts of the app (for example, to duplicate a key). */
  get focusedKey() {
    return this.keyOf(this.shadowRoot?.activeElement ?? null)?.id;
  }
  /** Moves the focus to the key at this place, or to the button of an empty place. Call it after "Undo" or after a new key. */
  async focusPlace(place) {
    await this.updateComplete;
    await new Promise(requestAnimationFrame);
    const el = this.renderRoot.querySelectorAll(".place")[place];
    (el?.querySelector(":scope > .add") ?? el)?.focus();
  }
  at(place) {
    return this.keys.find((k) => k.place === place);
  }
  keyOf(el) {
    const place = el?.closest(".place");
    return place ? this.at([...this.renderRoot.querySelectorAll(".place")].indexOf(place)) : void 0;
  }
  choose(e, key) {
    if (!e.target.closest(".delete-key"))
      emitDetail(this, "select", { key });
  }
  deleteKey(key) {
    emitDetail(this, "remove", { key });
    void this.focusPlace(key.place);
  }
  onReorder = (e) => {
    e.stopPropagation();
    const { from, to } = e.detail;
    const key = this.at(from);
    if (!key || !emitDetail(this, "move", { key, from, to, other: this.at(to) }, true))
      e.preventDefault();
  };
  onKeyDown = (e) => {
    if (e.key !== "Delete" && e.key !== "Backspace" || e.ctrlKey || e.metaKey || e.altKey || e.shiftKey || e.defaultPrevented)
      return;
    if (this.renderRoot.querySelector("[data-sortable-dragging]"))
      return;
    const key = this.keyOf(e.target);
    if (!key)
      return;
    e.preventDefault();
    this.deleteKey(key);
  };
  renderKey(k) {
    const face = html`<bk-keypad-key icon=${k.icon ?? nothing} label=${k.label} image=${k.image ?? nothing} hue=${k.hue ?? nothing}
      ?show-label=${k.showLabel} ?selected=${k.id === this.selected} ?off=${this.off}></bk-keypad-key>`;
    if (!this.editable)
      return html`<div class="place">${face}</div>`;
    return html`<div class="place" role=group aria-label=${k.label} aria-current=${k.id === this.selected ? "true" : nothing} data-sortable-label=${k.label} @click=${(e) => this.choose(e, k)}>
      ${face}
      <bk-button class="change-key" variant="outline" size="sm" icon="edit" label=${this.i18n.t("keypadChange", { key: k.label })}></bk-button>
      <bk-button class="delete-key" variant="outline" size="sm" icon="close" label=${this.i18n.t("keypadDelete", { key: k.label })} @click=${() => this.deleteKey(k)}></bk-button>
    </div>`;
  }
  renderEmpty(place) {
    if (!this.editable)
      return html`<div class="place empty"></div>`;
    return html`<div class="place empty" data-sortable-empty>
      <bk-button class="add" variant="ghost" icon="add" label=${this.i18n.t("keypadAdd", { place: place + 1 })} @click=${() => emitDetail(this, "add", { place })}></bk-button>
    </div>`;
  }
  render() {
    const columns = Math.max(1, Math.trunc(this.columns) || 3);
    const count = columns * Math.max(1, Math.trunc(this.rows ?? columns) || columns);
    const places = repeat(Array.from({ length: count }, (_, i) => this.at(i)), (k, i) => k ? `key-${k.id}` : `empty-${i}`, (k, i) => k ? this.renderKey(k) : this.renderEmpty(i));
    const look = columns > 4 ? "keys tight" : "keys";
    const vars = { "--_bk-keypad-columns": String(columns) };
    return this.editable ? html`<bk-sortable class=${look} style=${styleMap(vars)} part="keys" orientation="grid" swap @reorder=${this.onReorder} @keydown=${this.onKeyDown}>${places}</bk-sortable>` : html`<div class=${look} style=${styleMap(vars)} part="keys">${places}</div>`;
  }
}
define("bk-keypad", BkKeypad);
export {
  BkKeypad
};
//# sourceMappingURL=bk-keypad.js.map
