import { css, html, nothing } from "lit";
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
import "../icons/set/check.js";
import "../icons/set/chevron-left.js";
import "../icons/set/chevron-right.js";
import "../icons/set/description.js";
import "../icons/set/label.js";
import "#bk/i18n/parts/en/components/bk-listbox-columns.js";
import "#bk/i18n/parts/de/components/bk-listbox-columns.js";
function readColumnItems(host) {
  const out = [];
  for (const el of host?.children ?? []) {
    if (el.localName !== "bk-listbox-item")
      continue;
    const label = el.getAttribute("label") ?? "";
    const children = readColumnItems(el);
    out.push({
      value: el.getAttribute("value") ?? label,
      label,
      icon: el.getAttribute("icon") ?? void 0,
      description: el.getAttribute("description") ?? void 0,
      disabled: el.hasAttribute("disabled"),
      ...children.length ? { children } : {}
    });
  }
  return out;
}
function pathOf(items, value) {
  for (const it of items) {
    if (it.children?.length) {
      const sub = pathOf(it.children, value);
      if (sub.length)
        return [it.value, ...sub];
    } else if (it.value === value)
      return [it.value];
  }
  return [];
}
let uid = 0;
class BkListboxColumns extends FormControl {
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
    hasFocus: { state: true }
  };
  /** Initial value, restored on form reset. */
  defaultValue = "";
  _value = "";
  key = `bk-listbox-columns-${++uid}`;
  observer = mutationObserver(() => this.childItems = readColumnItems(lightDom(this)));
  typeahead = new Typeahead();
  i18n = new LocalizeController(this);
  focusPending = false;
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
  set value(v) {
    const old = this._value;
    this._value = v === void 0 || v === null ? "" : String(v);
    this.showPath();
    this.requestUpdate("value", old);
  }
  /** The data: the children, else `items`. */
  get data() {
    return this.childItems.length ? this.childItems : this.items;
  }
  /** The values from the top level down to the chosen leaf ([] without a value). */
  get path() {
    return this._value ? pathOf(this.data, this._value) : [];
  }
  /** The labels from the top level down to the chosen leaf. */
  get pathLabels() {
    const out = [];
    let list = this.data;
    for (const v of this.path) {
      const it = list.find((i) => i.value === v);
      if (!it)
        break;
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
      if (sel)
        this._value = sel.getAttribute("value") ?? sel.getAttribute("label") ?? "";
    }
    if (!this.defaultValue)
      this.defaultValue = this._value;
    this.showPath();
    this.observer.observe(this, { childList: true, subtree: true, attributes: true });
  }
  disconnectedCallback() {
    super.disconnectedCallback();
    this.observer.disconnect();
  }
  static styles = [base, fieldStyles, optionStyles, containScroll(".col"), css`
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
  get control() {
    return this.renderRoot?.querySelector(`.col[data-level="${this.col}"]`) ?? null;
  }
  formValue() {
    return this._value || null;
  }
  resetValue() {
    this.value = this.defaultValue;
  }
  restoreValue(state) {
    this.value = state;
  }
  computeValidity() {
    return this.required && !this._value ? { flags: { valueMissing: true }, message: this.i18n.t("selectRequired") } : { flags: {}, message: "" };
  }
  /** Focuses the current column. */
  focus(options) {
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
  lists(nav = this.nav) {
    const lists = [this.data];
    let list = this.data;
    for (const v of nav) {
      const it = list.find((i) => i.value === v);
      if (!it?.children?.length)
        break;
      list = it.children;
      lists.push(list);
    }
    return lists;
  }
  firstEnabled(list) {
    return list.find((i) => !i.disabled);
  }
  /** The entry the column highlights: the one on the path, else (with focus) the first enabled one. */
  activeOf(level, lists = this.lists()) {
    const list = lists[level] ?? [];
    return list.find((i) => i.value === this.nav[level]) ?? (this.hasFocus && this.col === level ? this.firstEnabled(list) : void 0);
  }
  rowId(level, i) {
    return `${this.key}-${level}-${i}`;
  }
  /** Puts `item` on the path at `level`. The deeper columns change to match. */
  setNav(level, item) {
    this.nav = [...this.nav.slice(0, level), item.value];
  }
  goTo(level, focus = true) {
    this.col = level;
    this.focusPending = focus;
    this.requestUpdate();
  }
  /** Opens a branch: the next column becomes current; its entry is the one on the chosen path, else the first. */
  enter(level, item) {
    const kids = item.children ?? [];
    const first = (this.path[level] === item.value ? kids.find((k) => k.value === this.path[level + 1] && !k.disabled) : void 0) ?? this.firstEnabled(kids);
    this.nav = first ? [...this.nav.slice(0, level), item.value, first.value] : [...this.nav.slice(0, level), item.value];
    this.goTo(level + 1);
  }
  /** Chooses a leaf: it becomes the value, the path is the open path. */
  choose(level, item) {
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
  activate(level, item) {
    if (item.disabled || this.isDisabled)
      return;
    if (item.children?.length)
      this.enter(level, item);
    else
      this.choose(level, item);
  }
  onRowClick(level, item) {
    if (item.disabled || this.isDisabled)
      return;
    this.col = level;
    this.activate(level, item);
    if (!item.children?.length)
      this.goTo(level);
  }
  /** The focus goes to another column: that column takes over, so nothing renders between the two. */
  onBlur = (e) => {
    if (!(e.relatedTarget instanceof Element && this.renderRoot.contains(e.relatedTarget)))
      this.hasFocus = false;
  };
  onFocus(level) {
    this.hasFocus = true;
    if (this.col !== level)
      this.col = level;
    const lists = this.lists();
    if (!lists[level]?.some((i) => i.value === this.nav[level])) {
      const first = this.firstEnabled(lists[level] ?? []);
      if (first)
        this.setNav(level, first);
    }
  }
  onKeydown(e, level) {
    if (this.isDisabled)
      return;
    const lists = this.lists();
    const list = lists[level] ?? [];
    const enabled = list.filter((i) => !i.disabled);
    const cur = this.activeOf(level, lists);
    const at = cur ? enabled.indexOf(cur) : -1;
    const rtl = this.matches(":dir(rtl)");
    const key = e.key === "ArrowRight" ? rtl ? "Back" : "Next" : e.key === "ArrowLeft" ? rtl ? "Next" : "Back" : e.key;
    let target;
    switch (key) {
      case "ArrowDown":
        target = enabled[Math.min(at + 1, enabled.length - 1)];
        break;
      case "ArrowUp":
        target = enabled[Math.max(at - 1, 0)];
        break;
      case "Home":
        target = enabled[0];
        break;
      case "End":
        target = enabled[enabled.length - 1];
        break;
      case "Next":
        if (cur?.children?.length)
          this.enter(level, cur);
        e.preventDefault();
        return;
      case "Back":
        if (level > 0)
          this.goTo(level - 1);
        e.preventDefault();
        return;
      case "Enter":
      case " ":
        if (key === " " && this.typeahead.active) {
          e.preventDefault();
          const i = this.typeahead.find(" ", list.map((o) => o.label), list.indexOf(cur), (k) => !list[k].disabled);
          if (i >= 0)
            this.setNav(level, list[i]);
          return;
        }
        if (cur)
          this.activate(level, cur);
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
    if (target)
      this.setNav(level, target);
  }
  willUpdate(changed) {
    super.willUpdate(changed);
    if (changed.has("childItems") || changed.has("items"))
      this.showPath();
  }
  updated(changed) {
    super.updated(changed);
    if (this.focusPending) {
      this.focusPending = false;
      this.focus();
    }
    if (this.hasFocus && (changed.has("nav") || changed.has("col"))) {
      const lists = this.lists();
      const level = this.col;
      const i = lists[level]?.findIndex((it) => it.value === this.nav[level]) ?? -1;
      if (i >= 0)
        revealSoon(this, () => this.renderRoot.querySelector(`#${this.rowId(level, i)}`));
    }
  }
  /* ---------- rendering ---------- */
  renderColumn(list, level, lists, desc) {
    const label = this.label || this.forwardedName || "";
    const name = `${label ? `${label}, ` : ""}${this.i18n.t("cascadeColumn", { n: level + 1 })}`;
    const current = level === this.col;
    const active = this.hasFocus && current ? this.activeOf(level, lists) : void 0;
    const activeAt = active ? list.indexOf(active) : -1;
    const parent = level > 0 ? lists[level - 1].find((i) => i.value === this.nav[level - 1]) : void 0;
    return html`<div class="col ${current ? "shown" : ""} ${activeAt >= 0 ? "has-active" : ""}" part="column" role="listbox" data-level=${level}
        id="col-${level}" tabindex=${this.isDisabled ? "-1" : current ? "0" : "-1"} aria-label=${name}
        aria-activedescendant=${ifDefined(activeAt >= 0 ? this.rowId(level, activeAt) : void 0)}
        aria-describedby=${ifDefined(desc)} aria-required=${this.required ? "true" : nothing} aria-disabled=${this.isDisabled ? "true" : nothing}
        @focus=${() => this.onFocus(level)} @blur=${this.onBlur} @keydown=${(e) => this.onKeydown(e, level)}>
      ${parent ? html`<button type="button" class="back" part="back" tabindex="-1" @click=${() => this.goTo(level - 1)}><bk-icon name="chevron-left"></bk-icon>${this.i18n.t("cascadeBack")}</button>` : nothing}
      ${list.map((it, i) => {
      const branch = !!it.children?.length;
      const onPath = this.nav[level] === it.value;
      const chosen = !branch && it.value === this._value;
      return html`<div role="option" part="option" id=${this.rowId(level, i)} data-value=${it.value}
            class="option ${i === activeAt ? "active" : ""} ${onPath ? "on-path" : ""}"
            aria-selected=${chosen || onPath ? "true" : "false"} aria-disabled=${ifDefined(it.disabled ? "true" : void 0)}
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
    return html`<div @click=${(e) => e.target.matches?.("label") && this.focus()}>
      ${fieldTemplate({
      label: this.label,
      hint: this.fieldHint(this.hint),
      error,
      required: this.required,
      requiredText: this.requiredText,
      optional: this.optional,
      optionalText: this.optionalText,
      labelFor: "col-0",
      control: html`<div class="columns" part="columns">${columns}</div>`
    })}
      <slot></slot>
    </div>`;
  }
}
define("bk-listbox-columns", BkListboxColumns);
export {
  BkListboxColumns,
  pathOf,
  readColumnItems
};
//# sourceMappingURL=bk-listbox-columns.js.map
