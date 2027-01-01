import { LitElement, css, html, nothing } from "lit";
import { ChildrenController } from "../internal/slots.js";
import { sameData } from "../internal/same-data.js";
import { define } from "../internal/define.js";
import { emit } from "../internal/events.js";
import { FormControl } from "../internal/form-control.js";
import { LocalizeController } from "../i18n.js";
import { revealSoon } from "../internal/scroll.js";
import { scrollEdgeStyles, scrollEdges } from "../internal/scroll-edges.js";
import { base } from "../internal/styles.js";
import { BkChip } from "./bk-chip.js";
import { setTriggerAria } from "../internal/anchor.js";
import { lightDom, childrenObserver } from "../internal/server.js";
import "./bk-button.js";
import "#bk/i18n/parts/en/components/bk-chip-group.js";
import "#bk/i18n/parts/de/components/bk-chip-group.js";
class BkChipGroup extends FormControl {
  static shadowRootOptions = { ...LitElement.shadowRootOptions };
  static properties = {
    ...FormControl.properties,
    selection: { reflect: true },
    label: {},
    value: { noAccessor: true },
    values: { attribute: false, noAccessor: true },
    nowrap: { type: Boolean, reflect: true },
    max: { type: Number },
    moreLabel: { attribute: "more-label" },
    lessLabel: { attribute: "less-label" },
    expanded: { state: true }
  };
  /** How many chips the button hides now (0: none hidden), and whether the button is visible. */
  hiddenCount = 0;
  toggleable = false;
  /** Initial values, restored on form reset. */
  defaultValues = [];
  selected = [];
  initialized = false;
  /** The chip that has the Tab stop. */
  active = null;
  /** The position of a removed chip. The focus moves to the chip that takes its position. */
  removedAt = -1;
  i18n = new LocalizeController(this);
  observer = childrenObserver(this, () => this.onChildren());
  constructor() {
    super();
    this.label = "";
    this.nowrap = false;
    this.max = 0;
    this.expanded = false;
    this.addEventListener("keydown", this.onKeydown);
    this.addEventListener("click", this.onClick);
    this.addEventListener("focusin", this.onFocusIn);
  }
  /** The chosen value (with `multiple`: the first one), or "". */
  get value() {
    return this.selected[0] ?? "";
  }
  set value(v) {
    const old = this.value;
    this.selected = v === void 0 || v === null || v === "" ? [] : [String(v)];
    this.requestUpdate("value", old);
  }
  /** All chosen values, in chip order. */
  get values() {
    const order = this.chips.map((c) => this.valueOf(c));
    return [...this.selected].sort((a, b) => order.indexOf(a) - order.indexOf(b));
  }
  set values(v) {
    const old = this.values;
    const list = [...new Set((v ?? []).map(String))];
    const next = this.selection === "multiple" ? list : list.slice(0, 1);
    if (this.hasUpdated && sameData(next, this.selected))
      return;
    this.selected = next;
    this.requestUpdate("values", old);
  }
  /** The chips that show: all of them, or the first `max` of a collapsed group. */
  get shown() {
    return this.chips.filter((c) => !c.hasAttribute("data-bk-collapsed"));
  }
  /** The chips of the group, in order. */
  get chips() {
    return [...this.children].filter((el) => el instanceof BkChip && !el.hidden);
  }
  connectedCallback() {
    super.connectedCallback();
    if (!this.initialized) {
      this.initialized = true;
      if (!this.defaultValues.length)
        this.defaultValues = [...this.selected];
    }
    this.observer.observe(this, { childList: true, subtree: true, attributes: true, attributeFilter: ["value", "removable", "hidden"] });
  }
  disconnectedCallback() {
    super.disconnectedCallback();
    this.observer.disconnect();
  }
  static styles = [base, scrollEdgeStyles, css`
    :host { display: block; }
    .chips { display: flex; flex-wrap: wrap; align-items: center; gap: var(--bk-chip-group-gap, var(--bk-space-cluster)); }
    /* One row that scrolls. It clips what reaches over it, so it has room for the focus ring around the chips. */
    .track { display: flow-root; position: relative; --_bk-scroll-edges-size: var(--bk-chip-group-fade-size, var(--bk-space-8)); }
    .track .chips { flex-wrap: nowrap; overflow-x: auto; scrollbar-width: none; overscroll-behavior-inline: contain; padding: var(--bk-space-1); margin: calc(-1 * var(--bk-space-1)); }
    :host([nowrap]) ::slotted(bk-chip), .track .more { flex: none; }
    ::slotted(bk-chip[data-bk-collapsed]) { display: none; }
    ::slotted(bk-chip) { outline: none; border-radius: var(--bk-chip-radius, var(--bk-radius-chip, var(--bk-radius-sm))); }
    ::slotted(bk-chip:focus-visible) { outline: var(--bk-focus-ring); outline-offset: var(--bk-focus-offset); }
    /* Filter chips: a border at rest, a stronger one under the pointer, the accent tint when chosen. */
    :host([selection]) ::slotted(bk-chip) { cursor: pointer; user-select: none; -webkit-tap-highlight-color: transparent; --bk-chip-border: var(--bk-chip-group-border, var(--bk-line)); }
    @media (hover: hover) { :host([selection]) ::slotted(bk-chip:hover) { --bk-chip-border: var(--bk-chip-group-hover-border, var(--bk-line-hover)); } }
    :host([selection]) ::slotted(bk-chip:active) { --bk-chip-neutral-bg: var(--bk-chip-group-pressed-bg, var(--bk-pressed)); }
    :host([disabled]) ::slotted(bk-chip) { opacity: var(--bk-disabled-opacity); cursor: not-allowed; }
    @media (forced-colors: active) { ::slotted(bk-chip:focus-visible) { outline-color: Highlight; } }
  `];
  /** The chip that has the Tab stop (the validation message attaches to it). */
  get control() {
    return this.active;
  }
  formValue() {
    if (!this.selection)
      return null;
    if (this.selection === "single")
      return this.value || null;
    if (!this.name || !this.selected.length)
      return null;
    const data = new FormData();
    for (const v of this.values)
      data.append(this.name, v);
    return data;
  }
  formState(value) {
    return this.selection === "multiple" ? JSON.stringify(this.selected) : typeof value === "string" ? value : void 0;
  }
  resetValue() {
    this.selected = [...this.defaultValues];
    this.requestUpdate();
  }
  restoreValue(state) {
    try {
      const list = JSON.parse(state);
      this.selected = Array.isArray(list) ? list.map(String) : [state];
    } catch {
      this.selected = [state];
    }
    this.requestUpdate();
  }
  computeValidity() {
    return this.selection && this.required && !this.selected.length ? { flags: { valueMissing: true }, message: this.i18n.t("selectRequired") } : { flags: {}, message: "" };
  }
  /** Focuses the chip that has the Tab stop. */
  focus(options) {
    this.syncChips();
    this.active?.focus(options);
  }
  /** The value of a chip: its `value` attribute, else its text. */
  valueOf(chip) {
    return chip.getAttribute("value") ?? chip.textContent?.trim() ?? "";
  }
  /** The chips can have focus: they are filter chips, or the user can remove one of them. */
  get focusable() {
    return !!this.selection || this.chips.some((c) => c.removable);
  }
  willUpdate(changed) {
    super.willUpdate(changed);
    const i = this.internals;
    i.role = this.selection === "single" ? "listbox" : this.selection === "multiple" ? "toolbar" : "list";
    i.ariaLabel = this.label || this.forwardedName || null;
    i.ariaDisabled = this.isDisabled ? "true" : null;
    i.ariaRequired = this.selection && this.required ? "true" : null;
    i.ariaInvalid = this.selection && this.invalid ? "true" : null;
    this.applyMax();
  }
  /** Hides the chips behind `max`. A group of `max` + 1 chips shows all chips, because the button would replace one chip. */
  applyMax() {
    const host = lightDom(this);
    if (!host)
      return;
    const chips = this.chips;
    const max = Math.max(0, Math.floor(Number(this.max) || 0));
    this.toggleable = max > 0 && chips.length > max + 1;
    if (!this.toggleable)
      this.expanded = false;
    this.hiddenCount = this.toggleable && !this.expanded ? chips.length - max : 0;
    chips.forEach((c, n) => c.toggleAttribute("data-bk-collapsed", this.hiddenCount > 0 && n >= max));
  }
  updated(changed) {
    this.syncChips();
    if (this.nowrap && this.selection)
      this.revealChosen();
    const more = this.renderRoot.querySelector("bk-button.more");
    if (more)
      setTriggerAria(more, { expanded: this.expanded });
    super.updated(changed);
  }
  /** The chip that `revealChosen()` showed last: a later update does not scroll back to it. */
  revealed = "";
  /** `nowrap`: a new choice scrolls into the view. */
  revealChosen() {
    const key = this.selected.at(-1) ?? "";
    if (key === this.revealed)
      return;
    this.revealed = key;
    if (key)
      revealSoon(this, () => this.shown.find((c) => this.valueOf(c) === key));
  }
  children$ = new ChildrenController(this);
  /** Sets the role and the state of each chip, and keeps one Tab stop. */
  syncChips() {
    const chips = this.shown;
    const chosen = new Set(this.selected);
    const focusable = this.focusable && !this.isDisabled;
    if (this.active && !chips.includes(this.active))
      this.active = null;
    const entry = focusable ? this.active ?? chips.find((c) => chosen.has(this.valueOf(c))) ?? chips[0] ?? null : null;
    this.active = entry;
    const set = (el, name, value) => {
      if (el.getAttribute(name) === value)
        return;
      value === null ? el.removeAttribute(name) : el.setAttribute(name, value);
    };
    for (const c of chips) {
      const on = chosen.has(this.valueOf(c));
      set(c, "role", this.selection === "single" ? "option" : this.selection === "multiple" ? "button" : "listitem");
      set(c, "aria-selected", this.selection === "single" ? String(on) : null);
      set(c, "aria-pressed", this.selection === "multiple" ? String(on) : null);
      c.selected = !!this.selection && on;
      set(c, "tabindex", focusable ? c === entry ? "0" : "-1" : null);
    }
  }
  onChildren() {
    this.requestUpdate();
    const chips = this.shown;
    if (this.removedAt >= 0) {
      const at = Math.min(this.removedAt, chips.length - 1);
      this.removedAt = -1;
      this.active = chips[at] ?? null;
      this.syncChips();
      this.active?.focus();
      return;
    }
    this.syncChips();
  }
  chipOf(e) {
    const chips = this.shown;
    return e.composedPath().find((n) => chips.includes(n)) ?? null;
  }
  /** Chooses a chip (`single`) or toggles it (`multiple`). Fires `input` and `change`. */
  choose(chip) {
    if (!this.selection || this.isDisabled)
      return;
    const v = this.valueOf(chip);
    const before = this.values.join("\0");
    this.selected = this.selection === "multiple" ? this.selected.includes(v) ? this.selected.filter((x) => x !== v) : [...this.selected, v] : [v];
    this.requestUpdate();
    if (this.values.join("\0") === before)
      return;
    emit(this, "input");
    emit(this, "change");
  }
  onFocusIn = (e) => {
    const chip = this.chipOf(e);
    if (chip && chip !== this.active && this.focusable) {
      this.active = chip;
      this.syncChips();
    }
  };
  onClick = (e) => {
    const chip = this.chipOf(e);
    if (!chip)
      return;
    if (e.composedPath().some((n) => n instanceof Element && n.classList.contains("remove")))
      return;
    this.choose(chip);
  };
  onKeydown = (e) => {
    if (e.altKey || e.ctrlKey || e.metaKey || this.isDisabled)
      return;
    const chip = this.chipOf(e);
    if (!chip || !this.focusable)
      return;
    if (e.composedPath()[0] !== chip)
      return;
    const chips = this.shown;
    const at = chips.indexOf(chip);
    const rtl = this.matches(":dir(rtl)");
    const next = rtl ? "ArrowLeft" : "ArrowRight";
    const prev = rtl ? "ArrowRight" : "ArrowLeft";
    let to;
    switch (e.key) {
      case next:
      case "ArrowDown":
        to = chips[at + 1];
        break;
      case prev:
      case "ArrowUp":
        to = chips[at - 1];
        break;
      case "Home":
        to = chips[0];
        break;
      case "End":
        to = chips[chips.length - 1];
        break;
      case " ":
      case "Enter":
        if (!this.selection)
          return;
        e.preventDefault();
        this.choose(chip);
        return;
      case "Backspace":
      case "Delete":
        if (!chip.removable)
          return;
        e.preventDefault();
        if (chip.removed) {
          emit(chip, "restore");
          return;
        }
        this.removedAt = at;
        emit(chip, "remove");
        queueMicrotask(() => {
          if (chip.isConnected)
            this.removedAt = -1;
        });
        return;
      default:
        return;
    }
    e.preventDefault();
    if (!to)
      return;
    this.active = to;
    this.syncChips();
    to.focus();
  };
  render() {
    const less = this.expanded;
    const row = html`<div class="chips ${this.nowrap ? "bk-edges-viewport" : ""}" part="base"><slot @slotchange=${() => {
      if (this.children$.changed)
        this.requestUpdate();
    }}></slot>
      ${this.toggleable ? html`<bk-button class="more" part="more" variant="ghost" size="sm" @click=${() => {
      this.expanded = !this.expanded;
    }}>${less ? this.lessLabel || this.i18n.t("chipGroupLess") : this.moreLabel || this.i18n.t("chipGroupMore", { count: this.hiddenCount })}</bk-button>` : nothing}</div>`;
    return this.nowrap ? html`<div class="track bk-edges">${row}${scrollEdges("inline")}</div>` : row;
  }
}
define("bk-chip-group", BkChipGroup);
export {
  BkChipGroup
};
//# sourceMappingURL=bk-chip-group.js.map
