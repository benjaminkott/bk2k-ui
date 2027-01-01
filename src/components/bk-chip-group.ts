import { LitElement, css, html, nothing, type PropertyValues } from "lit";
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
// texts: the texts that this module uses (scripts/text-parts.mjs, `make texts`)
import "#bk/i18n/parts/en/components/bk-chip-group.js";
import "#bk/i18n/parts/de/components/bk-chip-group.js";
// end of texts

/**
 * A set of `<bk-chip>`s that is one Tab stop: tags to remove, or filter chips to choose.
 *
 * ```html
 * <bk-chip-group label="Tags">
 *   <bk-chip removable>design</bk-chip>
 *   <bk-chip removable>tokens</bk-chip>
 * </bk-chip-group>
 * ```
 *
 * - **Keyboard**: Tab enters the group at the chosen chip (otherwise the chip used last, otherwise the first) and leaves
 *   the group. ←/→ (and ↑/↓) move between the chips. Home/End move to the first and last chip.
 *   Backspace or Delete on a `removable` chip fires the `remove` event of that chip. The app removes the chip then,
 *   and the focus moves to the next chip. On a `removed` chip the same keys fire `restore`. Without `selection` and without a removable chip the
 *   chips are not focusable. They are a list (`role="list"`).
 * - **Filter chips**: `selection="multiple"` makes every chip a toggle button (`aria-pressed`, the
 *   group a `role="toolbar"`). `selection="single"` makes the group a listbox and every chip an
 *   option (`aria-selected`). Space, Enter or a click chooses. The value of a chip is its `value`
 *   attribute, otherwise its text. A chosen chip is `selected` (see `bk-chip`: `--bk-chip-selected-*`). Do not add
 *   a remove button to filter chips: a button inside an option or a toggle button is not allowed.
 * - **Forms**: with `selection` the group is a form field: `name`, `value` (single) or `values`
 *   (multiple, one entry per value), `required` (at least one), reset, disabled fieldsets and
 *   `<label for>`. It fires `input` and `change` when the user changes the choice.
 *
 * Name the group with `label` (or an outer `<label for>`, or `aria-label`). It is a layout without a
 * surface. The chips wrap like a `<bk-cluster>`.
 *
 * With `nowrap` the chips stay in one row, and the row scrolls sideways (a swipe on a touch screen, no visible scroll bar). It fades out on
 * a side that hides chips. The chosen chip and the chip with the focus scroll into the view. Use it on a narrow screen.
 *
 * **Max**: with `max`, a group of more than `max` chips shows the first `max` chips and a button "+N more". The button
 * expands the group to all chips and becomes "Show less". The group never hides a single chip. With `max` + 1 chips it
 * shows all of them, because the button would replace exactly one chip. The button is a stop in the tab order
 * after the chips. The focus stays on the button when it expands or collapses the group. The keyboard cannot reach hidden chips.
 *
 * i18n keys: `selectRequired` (the message for a missing choice), `chipGroupMore` (plural message with `{count}`;
 * `more-label` overrides it), `chipGroupLess` (`less-label` overrides it).
 *
 * @slot - `<bk-chip>` elements.
 * @csspart base - The row that lays out the chips.
 * @csspart more - The button that expands and collapses a group with `max`.
 * @cssprop --bk-chip-group-gap - Space between the chips (default --bk-space-cluster).
 * @cssprop --bk-chip-group-border - Border of a filter chip at rest (default --bk-line).
 * @cssprop --bk-chip-group-hover-border - Border of a filter chip under the pointer (default --bk-line-hover).
 * @cssprop --bk-chip-group-pressed-bg - Background of a filter chip while pressed (default --bk-pressed).
 * @cssprop --bk-chip-group-fade-size - With `nowrap`: width of the fade on a side that hides chips (default --bk-space-8).
 * @fires {Event} input - With `selection`: when the user changes the choice.
 * @fires {Event} change - With `selection`: when the user changes the choice.
 *
 * @tag bk-chip-group
 * @keyboard Tab - Enter the group at the chosen chip (otherwise the chip used last, otherwise the first), and leave it.
 * @keyboard ←, →, ↑, ↓ - Move to the previous or next chip. ← and → follow the writing direction.
 * @keyboard Home, End - Move to the first or last chip.
 * @keyboard Space, Enter - With `selection`: choose the focused chip.
 * @keyboard Backspace, Delete - Remove a removable chip. The focus moves to the next chip. On a `removed` chip they restore it (`restore`), and the focus stays.
 * @a11y With a removable chip or `selection` the group is one stop in the tab order. `selection="single"` makes it a `listbox` and each chip an `option` with `aria-selected`; `selection="multiple"` makes it a `toolbar` of toggle buttons (`aria-pressed`). Without both, the group is a `list` and the chips are not focusable.
 */
export class BkChipGroup extends FormControl {
  static shadowRootOptions: ShadowRootInit = { ...LitElement.shadowRootOptions };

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
    expanded: { state: true },
  };

  /** Chips that the user chooses: `single` (one, a listbox) or `multiple` (any number, toggle buttons). Unset: tags. */
  declare selection: "single" | "multiple" | undefined;
  /** Accessible name of the group. */
  declare label: string;
  /** Keeps the chips in one row that scrolls sideways. */
  declare nowrap: boolean;
  /** Number of chips to show before a "+N more" button. 0 (default) shows all chips. */
  declare max: number;
  /** Text of the "+N more" button; replaces the i18n message `chipGroupMore`. */
  declare moreLabel: string | undefined;
  /** Text of the "Show less" button; replaces the i18n message `chipGroupLess`. */
  declare lessLabel: string | undefined;
  private declare expanded: boolean;
  /** How many chips the button hides now (0: none hidden), and whether the button is visible. */
  private hiddenCount = 0;
  private toggleable = false;

  /** Initial values, restored on form reset. */
  defaultValues: string[] = [];

  private selected: string[] = [];
  private initialized = false;
  /** The chip that has the Tab stop. */
  private active: BkChip | null = null;
  /** The position of a removed chip. The focus moves to the chip that takes its position. */
  private removedAt = -1;
  private i18n = new LocalizeController(this);
  private observer = childrenObserver(this, () => this.onChildren());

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

  set value(v: string) {
    const old = this.value;
    this.selected = v === undefined || v === null || v === "" ? [] : [String(v)];
    this.requestUpdate("value", old);
  }

  /** All chosen values, in chip order. */
  get values(): string[] {
    const order = this.chips.map((c) => this.valueOf(c));
    return [...this.selected].sort((a, b) => order.indexOf(a) - order.indexOf(b));
  }

  set values(v: string[]) {
    const old = this.values;
    const list = [...new Set((v ?? []).map(String))];
    const next = this.selection === "multiple" ? list : list.slice(0, 1);
    if (this.hasUpdated && sameData(next, this.selected)) return;
    this.selected = next;
    this.requestUpdate("values", old);
  }

  /** The chips that show: all of them, or the first `max` of a collapsed group. */
  private get shown(): BkChip[] {
    return this.chips.filter((c) => !c.hasAttribute("data-bk-collapsed"));
  }

  /** The chips of the group, in order. */
  get chips(): BkChip[] {
    return [...this.children].filter((el): el is BkChip => el instanceof BkChip && !el.hidden);
  }

  connectedCallback() {
    super.connectedCallback();
    if (!this.initialized) {
      this.initialized = true;
      if (!this.defaultValues.length) this.defaultValues = [...this.selected];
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
  protected get control() {
    return this.active;
  }

  protected formValue(): string | FormData | null {
    if (!this.selection) return null;
    if (this.selection === "single") return this.value || null;
    if (!this.name || !this.selected.length) return null;
    const data = new FormData();
    for (const v of this.values) data.append(this.name, v);
    return data;
  }

  protected formState(value: string | File | FormData | null) {
    return this.selection === "multiple" ? JSON.stringify(this.selected) : typeof value === "string" ? value : undefined;
  }

  protected resetValue() {
    this.selected = [...this.defaultValues];
    this.requestUpdate();
  }

  protected restoreValue(state: string) {
    try {
      const list = JSON.parse(state);
      this.selected = Array.isArray(list) ? list.map(String) : [state];
    } catch {
      this.selected = [state];
    }
    this.requestUpdate();
  }

  protected computeValidity() {
    return this.selection && this.required && !this.selected.length
      ? { flags: { valueMissing: true } as ValidityStateFlags, message: this.i18n.t("selectRequired") }
      : { flags: {}, message: "" };
  }

  /** Focuses the chip that has the Tab stop. */
  focus(options?: FocusOptions) {
    this.syncChips();
    this.active?.focus(options);
  }

  /** The value of a chip: its `value` attribute, else its text. */
  private valueOf(chip: BkChip) {
    return chip.getAttribute("value") ?? chip.textContent?.trim() ?? "";
  }

  /** The chips can have focus: they are filter chips, or the user can remove one of them. */
  private get focusable() {
    return !!this.selection || this.chips.some((c) => c.removable);
  }

  protected willUpdate(changed: PropertyValues) {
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
  private applyMax() {
    const host = lightDom(this);
    if (!host) return;
    const chips = this.chips;
    const max = Math.max(0, Math.floor(Number(this.max) || 0));
    this.toggleable = max > 0 && chips.length > max + 1;
    if (!this.toggleable) this.expanded = false;
    this.hiddenCount = this.toggleable && !this.expanded ? chips.length - max : 0;
    chips.forEach((c, n) => c.toggleAttribute("data-bk-collapsed", this.hiddenCount > 0 && n >= max));
  }

  protected updated(changed: PropertyValues) {
    this.syncChips();
    if (this.nowrap && this.selection) this.revealChosen();
    const more = this.renderRoot.querySelector<HTMLElement>("bk-button.more");
    if (more) setTriggerAria(more, { expanded: this.expanded });
    super.updated(changed);
  }

  /** The chip that `revealChosen()` showed last: a later update does not scroll back to it. */
  private revealed = "";

  /** `nowrap`: a new choice scrolls into the view. */
  private revealChosen() {
    const key = this.selected.at(-1) ?? "";
    if (key === this.revealed) return;
    this.revealed = key;
    if (key) revealSoon(this, () => this.shown.find((c) => this.valueOf(c) === key));
  }

  private children$ = new ChildrenController(this);
  /** Sets the role and the state of each chip, and keeps one Tab stop. */
  private syncChips() {
    const chips = this.shown;
    const chosen = new Set(this.selected);
    const focusable = this.focusable && !this.isDisabled;
    if (this.active && !chips.includes(this.active)) this.active = null;
    const entry = focusable ? (this.active ?? chips.find((c) => chosen.has(this.valueOf(c))) ?? chips[0] ?? null) : null;
    this.active = entry;
    const set = (el: Element, name: string, value: string | null) => {
      if (el.getAttribute(name) === value) return;
      value === null ? el.removeAttribute(name) : el.setAttribute(name, value);
    };
    for (const c of chips) {
      const on = chosen.has(this.valueOf(c));
      set(c, "role", this.selection === "single" ? "option" : this.selection === "multiple" ? "button" : "listitem");
      set(c, "aria-selected", this.selection === "single" ? String(on) : null);
      set(c, "aria-pressed", this.selection === "multiple" ? String(on) : null);
      c.selected = !!this.selection && on;
      set(c, "tabindex", focusable ? (c === entry ? "0" : "-1") : null);
    }
  }

  private onChildren() {
    this.requestUpdate();
    const chips = this.shown;
    // The focused chip went away (removed by the app after `remove`): the chip in its place takes the focus.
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

  private chipOf(e: Event) {
    const chips = this.shown;
    return (e.composedPath().find((n) => chips.includes(n as BkChip)) as BkChip | undefined) ?? null;
  }

  /** Chooses a chip (`single`) or toggles it (`multiple`). Fires `input` and `change`. */
  private choose(chip: BkChip) {
    if (!this.selection || this.isDisabled) return;
    const v = this.valueOf(chip);
    const before = this.values.join("\u0000");
    this.selected = this.selection === "multiple" ? (this.selected.includes(v) ? this.selected.filter((x) => x !== v) : [...this.selected, v]) : [v];
    this.requestUpdate();
    if (this.values.join("\u0000") === before) return;
    emit(this, "input");
    emit(this, "change");
  }

  private onFocusIn = (e: FocusEvent) => {
    const chip = this.chipOf(e);
    if (chip && chip !== this.active && this.focusable) {
      this.active = chip;
      this.syncChips();
    }
  };

  private onClick = (e: MouseEvent) => {
    const chip = this.chipOf(e);
    if (!chip) return;
    // The remove button of a chip has its own action.
    if (e.composedPath().some((n) => n instanceof Element && n.classList.contains("remove"))) return;
    this.choose(chip);
  };

  private onKeydown = (e: KeyboardEvent) => {
    if (e.altKey || e.ctrlKey || e.metaKey || this.isDisabled) return;
    const chip = this.chipOf(e);
    if (!chip || !this.focusable) return;
    // Keys on the remove button inside a chip belong to the button.
    if (e.composedPath()[0] !== chip) return;
    const chips = this.shown;
    const at = chips.indexOf(chip);
    const rtl = this.matches(":dir(rtl)");
    const next = rtl ? "ArrowLeft" : "ArrowRight";
    const prev = rtl ? "ArrowRight" : "ArrowLeft";
    let to: BkChip | undefined;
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
        if (!this.selection) return;
        e.preventDefault();
        this.choose(chip);
        return;
      case "Backspace":
      case "Delete":
        if (!chip.removable) return;
        e.preventDefault();
        // A removed chip stays: the same keys restore it, and the focus stays.
        if (chip.removed) {
          emit(chip, "restore");
          return;
        }
        this.removedAt = at;
        emit(chip, "remove");
        // The app keeps the chip: the focus stays.
        queueMicrotask(() => {
          if (chip.isConnected) this.removedAt = -1;
        });
        return;
      default:
        return;
    }
    e.preventDefault();
    if (!to) return;
    this.active = to;
    this.syncChips();
    to.focus();
  };

  render() {
    const less = this.expanded;
    const row = html`<div class="chips ${this.nowrap ? "bk-edges-viewport" : ""}" part="base"><slot @slotchange=${() => { if (this.children$.changed) this.requestUpdate(); }}></slot>
      ${this.toggleable
        ? html`<bk-button class="more" part="more" variant="ghost" size="sm" @click=${() => { this.expanded = !this.expanded; }}>${less
            ? this.lessLabel || this.i18n.t("chipGroupLess")
            : this.moreLabel || this.i18n.t("chipGroupMore", { count: this.hiddenCount })}</bk-button>`
        : nothing}</div>`;
    return this.nowrap ? html`<div class="track bk-edges">${row}${scrollEdges("inline")}</div>` : row;
  }
}

define("bk-chip-group", BkChipGroup);

declare global {
  interface HTMLElementTagNameMap { "bk-chip-group": BkChipGroup; }
}
