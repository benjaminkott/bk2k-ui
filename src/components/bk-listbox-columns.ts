import { css, html, nothing, type PropertyValues } from "lit";
import { ifDefined } from "lit/directives/if-defined.js";
import { LocalizeController } from "../i18n.js";
import { dataChanged } from "../internal/same-data.js";
import { define } from "../internal/define.js";
import { emit } from "../internal/events.js";
import { describedBy, fieldTemplate } from "../internal/field.js";
import { FormControl } from "../internal/form-control.js";
import { optionStyles } from "../internal/options.js";
import { revealSoon } from "../internal/scroll.js";
import { base, fieldStyles, containScroll } from "../internal/styles.js";
import { Typeahead } from "../internal/typeahead.js";
import "./bk-icon.js";
import "./bk-listbox-item.js";
import { mutationObserver, lightDom } from "../internal/server.js";
// icons: the core icons that this module draws (scripts/icon-imports.mjs, `make icons`)
import "../icons/set/check.js";
import "../icons/set/chevron-left.js";
import "../icons/set/chevron-right.js";
import "../icons/set/description.js";
import "../icons/set/label.js";
// end of icons
// texts: the texts that this module uses (scripts/text-parts.mjs, `make texts`)
import "#bk/i18n/parts/en/components/bk-listbox-columns.js";
import "#bk/i18n/parts/de/components/bk-listbox-columns.js";
// end of texts

/** One entry of the data of `<bk-listbox-columns>`: a leaf, or a branch with `children`. */
export interface ListboxColumnsItem {
  value: string;
  label: string;
  icon?: string;
  description?: string;
  disabled?: boolean;
  children?: ListboxColumnsItem[];
}

/** Reads the `<bk-listbox-item>` children of `host` as data. */
export function readColumnItems(host: Element | null): ListboxColumnsItem[] {
  const out: ListboxColumnsItem[] = [];
  for (const el of host?.children ?? []) {
    if (el.localName !== "bk-listbox-item") continue;
    const label = el.getAttribute("label") ?? "";
    const children = readColumnItems(el);
    out.push({
      value: el.getAttribute("value") ?? label, label, icon: el.getAttribute("icon") ?? undefined,
      description: el.getAttribute("description") ?? undefined, disabled: el.hasAttribute("disabled"),
      ...(children.length ? { children } : {}),
    });
  }
  return out;
}

/** The values from the top down to `value` (a leaf), or [] if no entry has it. */
export function pathOf(items: ListboxColumnsItem[], value: string): string[] {
  for (const it of items) {
    if (it.children?.length) {
      const sub = pathOf(it.children, value);
      if (sub.length) return [it.value, ...sub];
    } else if (it.value === value) return [it.value];
  }
  return [];
}

let uid = 0;

/**
 * A hierarchy that shows one level at a time in columns to the right (Miller columns). The first
 * column lists the top level. A click or arrow on an entry with children shows the children in the
 * next column. A leaf is the value. Use it for regular, deep data such as country, region and city.
 * It is content, not a container. It draws no surface. `<bk-select-cascade>` shows it in a popup. A
 * panel or card can contain it inline.
 *
 * ```html
 * <bk-listbox-columns name="location" label="Location">
 *   <bk-listbox-item value="de" label="Germany">
 *     <bk-listbox-item value="by" label="Bavaria">
 *       <bk-listbox-item value="muc" label="Munich"></bk-listbox-item>
 *     </bk-listbox-item>
 *   </bk-listbox-item>
 * </bk-listbox-columns>
 * ```
 *
 * - **Data**: nested `<bk-listbox-item>` children (`value`, `label`, `icon`, `description`, `disabled`), or the `items`
 *   property (`{ value, label, children }[]`). An entry with children is a branch and cannot be the value.
 * - **Value**: `value` is the chosen leaf. `path` is the values from the top level down to it
 *   (read-only: set `value` to change it). The form receives the leaf under `name`. `required`
 *   needs a leaf. `input` and `change` fire when the
 *   user chooses another leaf.
 * - **Keyboard**: every column is a listbox and the focus moves between them (one Tab stop: the
 *   current column). ↑/↓ move in a column and show the children of the entry in the next one. → (←
 *   in right-to-left text) goes to the next column. ← goes back. Enter and Space open a branch or
 *   choose a leaf. Home/End go to the first and last entry. Typing a letter goes to a matching
 *   entry.
 * - **Narrow**: where the nearest size container is below 480px, one column shows at a time with a
 *   back button on top (i18n `cascadeBack`). A branch opens the next column in its place.
 *
 * i18n keys: `cascadeColumn` (name of a column: "Level 2"), `cascadeBack`, `selectRequired`.
 *
 * @keyboard ↑, ↓ - Move in the column.
 * @keyboard →, Enter, Space - On a branch: open the next column.
 * @keyboard ← - Go back to the previous column.
 * @keyboard Enter, Space - On a leaf: choose it.
 * @keyboard Home, End - First and last entry of the column.
 * @keyboard Any letter - Go to the next entry that starts with the typed text.
 * @a11y Each column is a WAI-ARIA listbox with `aria-activedescendant`. The entries on the open path are selected. The name of a column is the label and its level.
 * @tag bk-listbox-columns
 * @slot - `<bk-listbox-item>` elements (read as data, not rendered).
 * @slot label-end - Content after the label in its row, for example a `<bk-popover-help>`.
 * @slot hint - Rich hint below the control, for example with inline `<code>`. Replaces the `hint` text. The control uses it as its description.
 * @csspart field - Wrapper of label, columns and hint.
 * @csspart label - The label.
 * @csspart columns - The row of columns.
 * @csspart column - One column (role=listbox).
 * @csspart option - Each entry (role=option). It has the value of the option in `data-value`.
 * @csspart back - The back button of the narrow layout.
 * @csspart description - The second line of an entry.
 * @csspart hint - The hint under the columns.
 * @csspart error - Error text.
 * @cssprop --bk-listbox-columns-column-width - Width of a column (default 3 × --bk-space-16).
 * @cssprop --bk-listbox-columns-max-height - Height after which a column scrolls (default --bk-popup-height-sm).
 * @cssprop --bk-listbox-columns-divider - Colour of the line between the columns (default --bk-line).
 * @cssprop --bk-listbox-columns-path-bg - Background of the entries on the open path (default --bk-selected).
 * @cssprop --bk-listbox-columns-chevron-color - Colour of the arrow of a branch (default --bk-text-faint).
 * @cssprop --bk-listbox-option-* - The entries are listbox rows: the `<bk-listbox>` option tokens apply (height, padding, radius, font size, hover and pressed colours, selected text colour).
 * @cssprop --bk-field-* - Shared field tokens (label, hint, error), see `<bk-input-text>`.
 * @fires {Event} input - When the user chooses another leaf.
 * @fires {Event} change - When the user chooses another leaf.
 */
export class BkListboxColumns extends FormControl {
  static properties = {
    ...FormControl.properties,
    optional: { type: Boolean, reflect: true },
    value: { noAccessor: true },
    items: { attribute: false, hasChanged: dataChanged },
    label: {},
    hint: {},
    error: {},
    size: { reflect: true, useDefault: true },
    childItems: { state: true },
    nav: { state: true },
    col: { state: true },
    hasFocus: { state: true },
  };

  /** The data when there are no `<bk-listbox-item>` children. */
  declare items: ListboxColumnsItem[];
  /** Visible label. Also the accessible name. */
  declare label: string;
  /** Help text below the columns. */
  declare hint: string;
  /** Marks the field as one that may stay empty: "(optional)" after the label. */
  declare optional: boolean;
  /** Error text below the columns; also marks it invalid. */
  declare error: string;
  /** Text size and entry height: `sm`, `md` (default), `lg`. */
  declare size: "sm" | "md" | "lg";
  private declare childItems: ListboxColumnsItem[];
  /** The entry on the open path in each column, from the first column on. */
  private declare nav: string[];
  /** The current column. It has the Tab stop and the focus. The narrow layout shows it. */
  private declare col: number;
  private declare hasFocus: boolean;

  /** Initial value, restored on form reset. */
  defaultValue = "";

  private _value = "";
  private readonly key = `bk-listbox-columns-${++uid}`;
  private observer = mutationObserver(() => (this.childItems = readColumnItems(lightDom(this))));
  private typeahead = new Typeahead();
  private i18n = new LocalizeController(this);
  private focusPending = false;

  constructor() {
    super();
    this.items = [];
    this.label = "";
    this.hint = "";
    this.error = "";
    this.optional = false;
    this.size = "md";
    this.childItems = [];
    this.nav = [];
    this.col = 0;
    this.hasFocus = false;
  }

  /** The chosen leaf, or "". */
  get value() {
    return this._value;
  }

  set value(v: string) {
    const old = this._value;
    this._value = v === undefined || v === null ? "" : String(v);
    this.showPath();
    this.requestUpdate("value", old);
  }

  /** The data: the children, else `items`. */
  get data(): ListboxColumnsItem[] {
    return this.childItems.length ? this.childItems : this.items;
  }

  /** The values from the top level down to the chosen leaf ([] without a value). */
  get path(): string[] {
    return this._value ? pathOf(this.data, this._value) : [];
  }

  /** The labels from the top level down to the chosen leaf. */
  get pathLabels(): string[] {
    const out: string[] = [];
    let list = this.data;
    for (const v of this.path) {
      const it = list.find((i) => i.value === v);
      if (!it) break;
      out.push(it.label);
      list = it.children ?? [];
    }
    return out;
  }

  connectedCallback() {
    super.connectedCallback();
    this.childItems = readColumnItems(lightDom(this));
    if (!this._value) {
      const sel = this.querySelector("bk-listbox-item[selected]");
      if (sel) this._value = sel.getAttribute("value") ?? sel.getAttribute("label") ?? "";
    }
    if (!this.defaultValue) this.defaultValue = this._value;
    this.showPath();
    this.observer.observe(this, { childList: true, subtree: true, attributes: true });
  }

  disconnectedCallback() {
    super.disconnectedCallback();
    this.observer.disconnect();
  }

  static styles = [base, fieldStyles, optionStyles, containScroll('.col'), css`
    :host {
      display: block;
      --_bk-opt-height: var(--bk-listbox-option-height, var(--bk-row-height));
      --_bk-opt-pad-block: var(--bk-listbox-row-pad, var(--bk-row-pad));
      --_bk-opt-font: var(--bk-listbox-option-font-size, var(--bk-type-body));
      --_bk-opt-hover: var(--bk-listbox-option-hover-bg, var(--bk-hover));
      --_bk-opt-active: var(--bk-listbox-option-hover-bg, var(--bk-hover));
      --_bk-opt-pressed: var(--bk-listbox-option-pressed-bg, var(--bk-pressed));
      --_bk-opt-selected-fg: var(--bk-listbox-option-selected-fg, var(--bk-accent-text));
      --_bk-opt-selected-bg: var(--bk-listbox-columns-path-bg, var(--bk-selected));
    }
    :host([size="sm"]) { --_bk-opt-height: var(--bk-listbox-option-height, var(--bk-control-sm)); --_bk-opt-font: var(--bk-listbox-option-font-size, var(--bk-type-small)); }
    :host([size="lg"]) { --_bk-opt-height: var(--bk-listbox-option-height, var(--bk-control-lg)); --_bk-opt-font: var(--bk-listbox-option-font-size, var(--bk-type-lead)); }
    slot:not([name]) { display: none; }
    .columns { display: flex; align-items: stretch; }
    .col {
      flex: none; box-sizing: border-box; inline-size: var(--bk-listbox-columns-column-width, calc(3 * var(--bk-space-16)));
      display: grid; align-content: start; gap: var(--bk-row-spacing); padding-inline: var(--bk-space-1);
      max-block-size: var(--bk-listbox-columns-max-height, var(--bk-popup-height-sm)); overflow: auto;
      border-inline-end: var(--bk-border-width) solid var(--bk-listbox-columns-divider, var(--bk-line)); color: var(--bk-text);
    }
    .col:last-child { border-inline-end: 0; }
    .col:focus { outline: none; }
    .col:focus-visible .active { outline: var(--bk-focus-ring); outline-offset: var(--bk-focus-offset-inset); }
    .col:focus-visible:not(.has-active) { outline: var(--bk-focus-ring); outline-offset: var(--bk-focus-offset-inset); }
    .on-path:not([aria-selected="true"]) { background: var(--bk-listbox-columns-path-bg, var(--bk-selected)); }
    .chevron { flex: none; color: var(--bk-listbox-columns-chevron-color, var(--bk-text-faint)); --bk-icon-size: var(--bk-icon-sm); }
    :host(:dir(rtl)) .chevron { scale: -1 1; }
    .back {
      display: none; align-items: center; gap: var(--bk-space-1); min-block-size: var(--bk-control-sm); margin: 0; padding: 0 var(--bk-space-2);
      border: 0; border-radius: var(--bk-radius-sm); background: none; color: var(--bk-text-muted); font: inherit; font-size: var(--bk-type-small); cursor: pointer;
      --bk-icon-size: var(--bk-icon-sm);
    }
    :host(:dir(rtl)) .back bk-icon { scale: -1 1; }
    @media (hover: hover) { .back:hover { background: var(--_bk-opt-hover); color: var(--bk-text); } }
    .back:active { background: var(--_bk-opt-pressed); }
    .back:focus { outline: none; }
    .back:focus-visible { outline: var(--bk-focus-ring); outline-offset: var(--bk-focus-offset-inset); }
    :host([disabled]) .columns { opacity: var(--bk-disabled-opacity); cursor: not-allowed; }
    :host([disabled]) [role="option"] { pointer-events: none; }
    /* Below 480px of the nearest size container one column shows, with a back button. */
    @container (max-width: 480px) {
      .col { display: none; inline-size: 100%; border-inline-end: 0; }
      .col.shown { display: grid; }
      .columns { display: block; }
      .col.shown .back { display: inline-flex; }
    }
    @media (forced-colors: active) {
      .col:focus-visible .active { outline: 2px solid Highlight; }
      .on-path { outline: var(--bk-border-width) solid Highlight; outline-offset: calc(-1 * var(--bk-border-width)); }
    }
  `];

  protected get control() {
    return this.renderRoot?.querySelector<HTMLElement>(`.col[data-level="${this.col}"]`) ?? null;
  }

  protected formValue(): string | null {
    return this._value || null;
  }

  protected resetValue() {
    this.value = this.defaultValue;
  }

  protected restoreValue(state: string) {
    this.value = state;
  }

  protected computeValidity() {
    return this.required && !this._value
      ? { flags: { valueMissing: true } as ValidityStateFlags, message: this.i18n.t("selectRequired") }
      : { flags: {}, message: "" };
  }

  /** Focuses the current column. */
  focus(options?: FocusOptions) {
    this.control?.focus(options);
  }

  blur() {
    this.control?.blur();
  }

  /** Shows the path of the chosen leaf (the open entries and the last column), as when the list is new. */
  showPath() {
    const path = this.path;
    this.nav = path;
    this.col = Math.max(0, path.length - 1);
  }

  /* ---------- columns ---------- */

  /** The lists of the columns: the top level, then the children of each entry on the path that has some. */
  private lists(nav = this.nav): ListboxColumnsItem[][] {
    const lists = [this.data];
    let list = this.data;
    for (const v of nav) {
      const it = list.find((i) => i.value === v);
      if (!it?.children?.length) break;
      list = it.children;
      lists.push(list);
    }
    return lists;
  }

  private firstEnabled(list: ListboxColumnsItem[]) {
    return list.find((i) => !i.disabled);
  }

  /** The entry the column highlights: the one on the path, else (with focus) the first enabled one. */
  private activeOf(level: number, lists = this.lists()) {
    const list = lists[level] ?? [];
    return list.find((i) => i.value === this.nav[level]) ?? (this.hasFocus && this.col === level ? this.firstEnabled(list) : undefined);
  }

  private rowId(level: number, i: number) {
    return `${this.key}-${level}-${i}`;
  }

  /** Puts `item` on the path at `level`. The deeper columns change to match. */
  private setNav(level: number, item: ListboxColumnsItem) {
    this.nav = [...this.nav.slice(0, level), item.value];
  }

  private goTo(level: number, focus = true) {
    this.col = level;
    this.focusPending = focus;
    this.requestUpdate();
  }

  /** Opens a branch: the next column becomes current; its entry is the one on the chosen path, else the first. */
  private enter(level: number, item: ListboxColumnsItem) {
    const kids = item.children ?? [];
    const first = (this.path[level] === item.value ? kids.find((k) => k.value === this.path[level + 1] && !k.disabled) : undefined) ?? this.firstEnabled(kids);
    this.nav = first ? [...this.nav.slice(0, level), item.value, first.value] : [...this.nav.slice(0, level), item.value];
    this.goTo(level + 1);
  }

  /** Chooses a leaf: it becomes the value, the path is the open path. */
  private choose(level: number, item: ListboxColumnsItem) {
    this.setNav(level, item);
    const changed = item.value !== this._value;
    const old = this._value;
    this._value = item.value;
    this.requestUpdate("value", old);
    if (changed) {
      emit(this, "input");
      emit(this, "change");
    }
  }

  private activate(level: number, item: ListboxColumnsItem) {
    if (item.disabled || this.isDisabled) return;
    if (item.children?.length) this.enter(level, item);
    else this.choose(level, item);
  }

  private onRowClick(level: number, item: ListboxColumnsItem) {
    if (item.disabled || this.isDisabled) return;
    this.col = level;
    this.activate(level, item);
    if (!item.children?.length) this.goTo(level);
  }

  /** The focus goes to another column: that column takes over, so nothing renders between the two. */
  private onBlur = (e: FocusEvent) => {
    if (!(e.relatedTarget instanceof Element && this.renderRoot.contains(e.relatedTarget))) this.hasFocus = false;
  };

  private onFocus(level: number) {
    this.hasFocus = true;
    if (this.col !== level) this.col = level;
    const lists = this.lists();
    if (!lists[level]?.some((i) => i.value === this.nav[level])) {
      const first = this.firstEnabled(lists[level] ?? []);
      if (first) this.setNav(level, first);
    }
  }

  private onKeydown(e: KeyboardEvent, level: number) {
    if (this.isDisabled) return;
    const lists = this.lists();
    const list = lists[level] ?? [];
    const enabled = list.filter((i) => !i.disabled);
    const cur = this.activeOf(level, lists);
    const at = cur ? enabled.indexOf(cur) : -1;
    const rtl = this.matches(":dir(rtl)");
    const key = e.key === "ArrowRight" ? (rtl ? "Back" : "Next") : e.key === "ArrowLeft" ? (rtl ? "Next" : "Back") : e.key;
    let target: ListboxColumnsItem | undefined;
    switch (key) {
      case "ArrowDown": target = enabled[Math.min(at + 1, enabled.length - 1)]; break;
      case "ArrowUp": target = enabled[Math.max(at - 1, 0)]; break;
      case "Home": target = enabled[0]; break;
      case "End": target = enabled[enabled.length - 1]; break;
      case "Next":
        if (cur?.children?.length) this.enter(level, cur);
        e.preventDefault();
        return;
      case "Back":
        if (level > 0) this.goTo(level - 1);
        e.preventDefault();
        return;
      case "Enter":
      case " ":
        if (key === " " && this.typeahead.active) {
          // A space inside a typed string belongs to the search.
          e.preventDefault();
          const i = this.typeahead.find(" ", list.map((o) => o.label), list.indexOf(cur as ListboxColumnsItem), (k) => !list[k].disabled);
          if (i >= 0) this.setNav(level, list[i]);
          return;
        }
        if (cur) this.activate(level, cur);
        e.preventDefault();
        return;
      default:
        if (Typeahead.accepts(e)) {
          const i = this.typeahead.find(e.key, list.map((o) => o.label), cur ? list.indexOf(cur) : -1, (k) => !list[k].disabled);
          if (i >= 0) {
            e.preventDefault();
            this.setNav(level, list[i]);
          }
        }
        return;
    }
    e.preventDefault();
    if (target) this.setNav(level, target);
  }

  protected willUpdate(changed: PropertyValues) {
    super.willUpdate(changed);
    // New data: the open path possibly does not exist any more.
    if (changed.has("childItems") || changed.has("items")) this.showPath();
  }

  protected updated(changed: PropertyValues) {
    super.updated(changed);
    if (this.focusPending) {
      this.focusPending = false;
      this.focus();
    }
    if (this.hasFocus && (changed.has("nav") || changed.has("col"))) {
      const lists = this.lists();
      const level = this.col;
      const i = lists[level]?.findIndex((it) => it.value === this.nav[level]) ?? -1;
      if (i >= 0) revealSoon(this, () => this.renderRoot.querySelector(`#${this.rowId(level, i)}`));
    }
  }

  /* ---------- rendering ---------- */

  private renderColumn(list: ListboxColumnsItem[], level: number, lists: ListboxColumnsItem[][], desc?: string) {
    const label = this.label || this.forwardedName || "";
    const name = `${label ? `${label}, ` : ""}${this.i18n.t("cascadeColumn", { n: level + 1 })}`;
    const current = level === this.col;
    const active = this.hasFocus && current ? this.activeOf(level, lists) : undefined;
    const activeAt = active ? list.indexOf(active) : -1;
    const parent = level > 0 ? lists[level - 1].find((i) => i.value === this.nav[level - 1]) : undefined;
    return html`<div class="col ${current ? "shown" : ""} ${activeAt >= 0 ? "has-active" : ""}" part="column" role="listbox" data-level=${level}
        id="col-${level}" tabindex=${this.isDisabled ? "-1" : current ? "0" : "-1"} aria-label=${name}
        aria-activedescendant=${ifDefined(activeAt >= 0 ? this.rowId(level, activeAt) : undefined)}
        aria-describedby=${ifDefined(desc)} aria-required=${this.required ? "true" : nothing} aria-disabled=${this.isDisabled ? "true" : nothing}
        @focus=${() => this.onFocus(level)} @blur=${this.onBlur} @keydown=${(e: KeyboardEvent) => this.onKeydown(e, level)}>
      ${parent ? html`<button type="button" class="back" part="back" tabindex="-1" @click=${() => this.goTo(level - 1)}><bk-icon name="chevron-left"></bk-icon>${this.i18n.t("cascadeBack")}</button>` : nothing}
      ${list.map((it, i) => {
        const branch = !!it.children?.length;
        const onPath = this.nav[level] === it.value;
        const chosen = !branch && it.value === this._value;
        return html`<div role="option" part="option" id=${this.rowId(level, i)} data-value=${it.value}
            class="option ${i === activeAt ? "active" : ""} ${onPath ? "on-path" : ""}"
            aria-selected=${chosen || onPath ? "true" : "false"} aria-disabled=${ifDefined(it.disabled ? "true" : undefined)}
            @click=${() => this.onRowClick(level, it)}>
          ${it.icon ? html`<bk-icon class="icon" name=${it.icon}></bk-icon>` : nothing}
          <span class="text"><span class="label">${it.label}</span>${it.description ? html`<span class="description" part="description">${it.description}</span>` : nothing}</span>
          ${branch ? html`<bk-icon class="chevron" name="chevron-right"></bk-icon>` : html`<bk-icon class="check" name="check"></bk-icon>`}
        </div>`;
      })}
    </div>`;
  }

  render() {
    const error = this.error || this.validationText;
    const desc = describedBy(this.fieldHint(this.hint), error);
    const lists = this.lists();
    const columns = lists.map((list, level) => this.renderColumn(list, level, lists, desc));
    return html`<div @click=${(e: Event) => (e.target as Element).matches?.("label") && this.focus()}>
      ${fieldTemplate({
        label: this.label, hint: this.fieldHint(this.hint), error, required: this.required, requiredText: this.requiredText, optional: this.optional, optionalText: this.optionalText, labelFor: "col-0",
        control: html`<div class="columns" part="columns">${columns}</div>`,
      })}
      <slot></slot>
    </div>`;
  }
}

define("bk-listbox-columns", BkListboxColumns);

declare global {
  interface HTMLElementTagNameMap { "bk-listbox-columns": BkListboxColumns; }
}
