import { css, html, nothing, type PropertyValues } from "lit";
import { ifDefined } from "lit/directives/if-defined.js";
import { define } from "../internal/define.js";
import { LocalizeController } from "../i18n.js";
import { emit } from "../internal/events.js";
import { describedBy, fieldTemplate } from "../internal/field.js";
import { FormControl } from "../internal/form-control.js";
import { edgeOption, optionStyles, readOptions, renderOptions, stepOption, type ListboxOption } from "../internal/options.js";
import { base, fieldStyles } from "../internal/styles.js";
import { Typeahead } from "../internal/typeahead.js";
import "./bk-icon.js";
import { revealInside } from "../internal/scroll.js";

// The shared option rows live in internal/options.ts (no element registration); re-exported for the public API.
export { edgeOption, optionStyles, readOptions, renderOptions, stepOption, type ListboxOption, type OptionRenderContext } from "../internal/options.js";

let uid = 0;

/**
 * An inline list to pick one or several options from.
 *
 * WAI-ARIA APG "Listbox". Content, not a container: it draws no surface, so put it in a
 * `<bk-surface>`, a card or a panel. `<bk-select>` shows the same option rows in its popup.
 *
 * ```html
 * <bk-listbox label="Role" name="role" value="viewer">
 *   <option value="viewer" data-icon="visibility" data-hint="Can open and read">Viewer</option>
 *   <option value="editor" data-hint="Can change content">Editor</option>
 *   <optgroup label="Admin"><option value="owner" disabled>Owner</option></optgroup>
 * </bk-listbox>
 * ```
 *
 * - **Options** are `<option>`/`<optgroup>` children (read as data) or the `options` property.
 *   `data-icon` adds an icon, `data-hint` a second line; disabled options are skipped.
 *   `data-meta` puts quiet text at the end of the row (where an item lives), `data-badge` a short
 *   tag (the kind of an item), `data-status` a status dot in that tone before the label. The dot
 *   only adds colour: say the status in the label or hint too.
 * - **Keyboard** (focus stays on the list, `aria-activedescendant` marks the option): ↑/↓ move,
 *   Home/End and PageUp/PageDown jump, typing jumps to a matching option, Space/Enter select.
 *   With `multiple`: Space/Enter toggle, Shift+↑/↓/Home/End/PageUp/PageDown select the range
 *   from the last toggled option (Ctrl/⌘ adds it to the selection), Ctrl/⌘+A selects all
 *   (again: none). Mouse: click selects (toggles with `multiple`), Shift+click selects a range.
 * - **Forms**: form-associated like a native `<select size>`: `name`, `value` (or `values` with
 *   `multiple`, submitted as one entry per value), `required`, reset, disabled fieldsets,
 *   `<label for>`. Fires `input` and `change` when the user changes the selection.
 *
 * i18n keys: `options` (list name without label), `selectRequired` (valueMissing message).
 *
 * @tag bk-listbox
 * @slot - `<option>` and `<optgroup>` elements (read as data, not rendered).
 * @csspart field - Wrapper of label, list and hint.
 * @csspart label - The label.
 * @csspart listbox - The list (role=listbox).
 * @csspart option - Each option.
 * @csspart group - Each group heading.
 * @csspart hint - The hint under the list, and the `data-hint` line of each option.
 * @csspart meta - The `data-meta` text at the end of an option.
 * @csspart badge - The `data-badge` tag of an option.
 * @csspart error - Error text.
 * @cssprop --bk-listbox-max-height - Height after which the list scrolls (default none).
 * @cssprop --bk-listbox-row-pad - Block padding of the options (default from `density`: --bk-row-pad-*).
 * @cssprop --bk-listbox-option-height - Minimum option height (default from `size`: --bk-control-sm, --bk-row-height, --bk-control-lg).
 * @cssprop --bk-listbox-option-padding-inline - Inline padding of the options (default --bk-row-pad-inline).
 * @cssprop --bk-listbox-option-gap - Gap between icon, text and check (default --bk-row-gap).
 * @cssprop --bk-listbox-option-spacing - Space between options (default --bk-row-spacing).
 * @cssprop --bk-listbox-option-radius - Option corner radius (default --bk-row-radius).
 * @cssprop --bk-listbox-option-font-size - Option text size (default from `size`: --bk-type-small, --bk-type-body, --bk-type-lead).
 * @cssprop --bk-listbox-option-icon-color - Option icon colour (default --bk-text-muted).
 * @cssprop --bk-listbox-option-hint-color - Colour of the `data-hint` line (default --bk-text-muted).
 * @cssprop --bk-listbox-option-meta-color - Colour of the `data-meta` text (default --bk-text-muted).
 * @cssprop --bk-listbox-option-badge-fg - Text colour of the `data-badge` tag (default --bk-text-muted).
 * @cssprop --bk-listbox-option-badge-bg - Background of the `data-badge` tag (default --bk-neutral-soft).
 * @cssprop --bk-listbox-option-status-size - Size of the `data-status` dot (default --bk-space-2).
 * @cssprop --bk-listbox-option-hover-bg - Hovered and keyboard-highlighted option background (default --bk-hover).
 * @cssprop --bk-listbox-option-pressed-bg - Option background while pressed (default --bk-pressed).
 * @cssprop --bk-listbox-option-selected-bg - Selected option background (default --bk-selected).
 * @cssprop --bk-listbox-option-selected-fg - Selected option text and check colour (default --bk-accent-text).
 * @cssprop --bk-listbox-group-color - Group heading colour (default --bk-group-label-color, else --bk-text-muted).
 * @cssprop --bk-group-label-* - Global group heading knobs (transform, tracking, weight, size, colour), see `tokens.ts`.
 * @cssprop --bk-field-* - Shared field tokens (label, hint, error), see `<bk-input-text>`.
 * @fires input - When the user changes the selection.
 * @fires change - When the user changes the selection.
 */
export class BkListbox extends FormControl {
  static properties = {
    ...FormControl.properties,
    optional: { type: Boolean, reflect: true },
    value: { noAccessor: true },
    values: { attribute: false, noAccessor: true },
    multiple: { type: Boolean, reflect: true },
    options: { attribute: false },
    label: {},
    hint: {},
    error: {},
    size: { reflect: true },
    density: { reflect: true },
    childOptions: { state: true },
    activeIndex: { state: true },
    hasFocus: { state: true },
  };

  /** Allows selecting several options; read them from `values`. */
  declare multiple: boolean;
  /** Options as data; used when there are no `<option>` children. */
  declare options: ListboxOption[];
  /** Visible label of the list. Also its accessible name. */
  declare label: string;
  /** Help text below the list. */
  declare hint: string;
  /** Marks the field as one that may stay empty: "(optional)" after the label. A `required` field does not show it. */
  declare optional: boolean;
  /** Error text below the list; also marks it invalid. */
  declare error: string;
  /** Text size and option height: `sm`, `md` (default), `lg`. */
  declare size: "sm" | "md" | "lg";
  /** Block padding of the options: `compact`, `default` or `comfortable`. */
  declare density: "compact" | "default" | "comfortable";
  private declare childOptions: ListboxOption[];
  private declare activeIndex: number;
  private declare hasFocus: boolean;

  /** Initial selection, restored on form reset. */
  defaultValues: string[] = [];

  private selection: string[] = [];
  /** Where Shift ranges start: the option toggled last. */
  private anchor = -1;
  private readonly key = `bk-listbox-${++uid}`;
  private observer = new MutationObserver(() => (this.childOptions = readOptions(this)));
  private typeahead = new Typeahead();
  private i18n = new LocalizeController(this);

  constructor() {
    super();
    this.optional = false;
    this.multiple = false;
    this.options = [];
    this.label = "";
    this.hint = "";
    this.error = "";
    this.size = "md";
    this.density = "default";
    this.childOptions = [];
    this.activeIndex = -1;
    this.hasFocus = false;
  }

  /** The selected value (the first one with `multiple`), or "". */
  get value() {
    return this.selection[0] ?? "";
  }

  set value(v: string) {
    const old = this.value;
    this.selection = v === undefined || v === null || v === "" ? [] : [String(v)];
    this.requestUpdate("value", old);
  }

  /** All selected values, in option order. */
  get values(): string[] {
    const order = this.allOptions.map((o) => o.value);
    return [...this.selection].sort((a, b) => order.indexOf(a) - order.indexOf(b));
  }

  set values(v: string[]) {
    const old = this.values;
    const list = [...new Set((v ?? []).map(String))];
    this.selection = this.multiple ? list : list.slice(0, 1);
    this.requestUpdate("values", old);
  }

  /** All options, from children if present, else from the `options` property. */
  get allOptions(): ListboxOption[] {
    return this.childOptions.length ? this.childOptions : this.options;
  }

  /** Index of the (first) selected option, -1 if none. */
  get selectedIndex() {
    return this.allOptions.findIndex((o) => this.selection.includes(o.value));
  }

  connectedCallback() {
    super.connectedCallback();
    this.childOptions = readOptions(this);
    if (!this.selection.length) {
      const chosen = [...this.querySelectorAll<HTMLOptionElement>("option")].filter((o) => o.hasAttribute("selected")).map((o) => o.value);
      if (chosen.length) this.selection = this.multiple ? chosen : chosen.slice(0, 1);
    }
    if (!this.defaultValues.length) this.defaultValues = [...this.selection];
    this.observer.observe(this, { childList: true, subtree: true, attributes: true, characterData: true });
  }

  disconnectedCallback() {
    super.disconnectedCallback();
    this.observer.disconnect();
  }

  static styles = [base, fieldStyles, optionStyles, css`
    :host {
      display: block;
      --_opt-height: var(--bk-listbox-option-height, var(--bk-row-height));
      --_opt-pad-block: var(--bk-listbox-row-pad, var(--bk-row-pad-default));
      --_opt-font: var(--bk-listbox-option-font-size, var(--bk-type-body));
      --_opt-hover: var(--bk-listbox-option-hover-bg, var(--bk-hover));
      --_opt-active: var(--bk-listbox-option-hover-bg, var(--bk-hover));
      --_opt-pressed: var(--bk-listbox-option-pressed-bg, var(--bk-pressed));
      --_opt-selected-fg: var(--bk-listbox-option-selected-fg, var(--bk-accent-text));
      --_opt-selected-bg: var(--bk-listbox-option-selected-bg, var(--bk-selected));
    }
    :host([size="sm"]) { --_opt-height: var(--bk-listbox-option-height, var(--bk-control-sm)); --_opt-font: var(--bk-listbox-option-font-size, var(--bk-type-small)); }
    :host([size="lg"]) { --_opt-height: var(--bk-listbox-option-height, var(--bk-control-lg)); --_opt-font: var(--bk-listbox-option-font-size, var(--bk-type-lead)); }
    :host([density="compact"]) { --_opt-pad-block: var(--bk-listbox-row-pad, var(--bk-row-pad-compact)); }
    :host([density="comfortable"]) { --_opt-pad-block: var(--bk-listbox-row-pad, var(--bk-row-pad-comfortable)); }
    slot:not([name]) { display: none; }
    .listbox {
      display: grid; gap: var(--bk-listbox-option-spacing, var(--bk-row-spacing)); max-height: var(--bk-listbox-max-height, none); overflow: auto; overscroll-behavior: contain;
      border-radius: var(--bk-listbox-option-radius, var(--bk-row-radius)); color: var(--bk-text);
    }
    /* The list has no box: label, hint and error line up with the option content, not the row edge. */
    .field > .label, .field > .hint, .field > .error { padding-inline: var(--bk-listbox-option-padding-inline, var(--bk-row-pad-inline)); }
    .listbox:focus { outline: none; }
    /* Keyboard focus: the ring sits on the highlighted option (inset, the list may scroll), or on the list while none is. */
    .listbox:focus-visible .active { outline: var(--bk-focus-ring); outline-offset: var(--bk-focus-offset-inset); }
    .listbox:focus-visible:not(.has-active) { outline: var(--bk-focus-ring); outline-offset: var(--bk-focus-offset); }
    :host([disabled]) .listbox { opacity: var(--bk-disabled-opacity); cursor: not-allowed; }
    :host([disabled]) [role="option"] { pointer-events: none; }
    @media (forced-colors: active) { .listbox:focus-visible .active { outline: 2px solid Highlight; } }
  `];

  protected get control() {
    return this.renderRoot?.querySelector<HTMLElement>(".listbox") ?? null;
  }

  protected formValue(): string | FormData | null {
    if (!this.multiple) return this.value || null;
    if (!this.name || !this.selection.length) return null;
    const data = new FormData();
    for (const v of this.values) data.append(this.name, v);
    return data;
  }

  protected resetValue() {
    this.selection = this.multiple ? [...this.defaultValues] : this.defaultValues.slice(0, 1);
    this.requestUpdate();
  }

  protected restoreValue(state: string) {
    this.value = state;
  }

  protected computeValidity() {
    return this.required && !this.selection.length
      ? { flags: { valueMissing: true } as ValidityStateFlags, message: this.i18n.t("selectRequired") }
      : { flags: {}, message: "" };
  }

  focus(options?: FocusOptions) {
    this.control?.focus(options);
  }

  blur() {
    this.control?.blur();
  }

  protected updated(changed: PropertyValues) {
    super.updated(changed);
    if (changed.has("activeIndex") && this.activeIndex >= 0 && this.hasFocus) {
      revealInside(this.renderRoot.querySelector(`#${this.key}-opt-${this.activeIndex}`), this);
    }
  }

  /* ---------- selection ---------- */

  private isSelected = (o: ListboxOption) => this.selection.includes(o.value);

  private commit(next: string[]) {
    const before = this.values.join("\u0000");
    this.selection = next;
    this.requestUpdate();
    if (this.values.join("\u0000") === before) return;
    emit(this, "input");
    emit(this, "change");
  }

  private choose(i: number) {
    const o = this.allOptions[i];
    if (!o || o.disabled) return;
    this.anchor = i;
    this.commit([o.value]);
  }

  private toggle(i: number) {
    const o = this.allOptions[i];
    if (!o || o.disabled) return;
    this.anchor = i;
    this.commit(this.selection.includes(o.value) ? this.selection.filter((v) => v !== o.value) : [...this.selection, o.value]);
  }

  /** Selects the enabled options between the anchor and `to`; `add` keeps the current selection. */
  private selectRange(to: number, add: boolean) {
    const opts = this.allOptions;
    const from = this.anchor >= 0 ? this.anchor : to;
    const [a, b] = from < to ? [from, to] : [to, from];
    const range = opts.slice(a, b + 1).filter((o) => !o.disabled).map((o) => o.value);
    this.commit(add ? [...new Set([...this.selection, ...range])] : range);
  }

  private pick = (i: number, e: MouseEvent) => {
    if (this.isDisabled || this.allOptions[i]?.disabled) return;
    this.activeIndex = i;
    if (!this.multiple) this.choose(i);
    else if (e.shiftKey) this.selectRange(i, e.ctrlKey || e.metaKey);
    else this.toggle(i);
  };

  /* ---------- keyboard ---------- */

  private onFocus() {
    this.hasFocus = true;
    if (this.activeIndex < 0 || this.allOptions[this.activeIndex]?.disabled) {
      const sel = this.selectedIndex;
      this.activeIndex = sel >= 0 ? sel : edgeOption(this.allOptions, 1);
    }
  }

  private onKeydown(e: KeyboardEvent) {
    if (this.isDisabled) return;
    const opts = this.allOptions;
    if (!opts.length) return;
    const k = e.key;
    const mod = e.ctrlKey || e.metaKey;
    const from = this.activeIndex;
    let next: number | undefined;
    switch (k) {
      case "ArrowDown": next = from < 0 ? edgeOption(opts, 1) : stepOption(opts, from, 1); break;
      case "ArrowUp": next = from < 0 ? edgeOption(opts, -1) : stepOption(opts, from, -1); break;
      case "PageDown": next = stepOption(opts, from, 1, 10); break;
      case "PageUp": next = stepOption(opts, Math.max(from, 0), -1, 10); break;
      case "Home": next = edgeOption(opts, 1); break;
      case "End": next = edgeOption(opts, -1); break;
      case " ":
      case "Enter":
        if (k === " " && this.typeahead.active) {
          // A space inside a typed string ("New York") belongs to the search.
          e.preventDefault();
          const i = this.findTyped(" ");
          if (i >= 0) this.activeIndex = i;
          return;
        }
        if (from < 0) return;
        e.preventDefault();
        if (!this.multiple) this.choose(from);
        else if (e.shiftKey) this.selectRange(from, mod);
        else this.toggle(from);
        return;
      default:
        if (this.multiple && mod && k.toLowerCase() === "a") {
          e.preventDefault();
          const all = opts.filter((o) => !o.disabled).map((o) => o.value);
          this.commit(all.every((v) => this.selection.includes(v)) ? [] : all);
          return;
        }
        if (Typeahead.accepts(e)) {
          const i = this.findTyped(k);
          if (i >= 0) {
            e.preventDefault();
            this.activeIndex = i;
          }
        }
        return;
    }
    e.preventDefault();
    if (next < 0) return;
    this.activeIndex = next;
    if (this.multiple && e.shiftKey) {
      if (this.anchor < 0) this.anchor = from >= 0 ? from : next;
      this.selectRange(next, mod);
    }
  }

  private findTyped(char: string) {
    const opts = this.allOptions;
    return this.typeahead.find(char, opts.map((o) => o.label), this.activeIndex, (i) => !opts[i].disabled);
  }

  private onLabelClick() {
    this.control?.focus();
  }

  render() {
    const error = this.error || this.validationText;
    const desc = describedBy(this.hint, error);
    const name = this.label ? undefined : (this.forwardedName ?? this.i18n.t("options"));
    const active = this.hasFocus ? this.activeIndex : -1;
    const invalid = this.invalid || !!this.error;
    return html`<div @click=${(e: Event) => (e.target as Element).matches?.("label") && this.onLabelClick()}>
      ${fieldTemplate({
        label: this.label, hint: this.hint, error, required: this.required, requiredText: this.requiredText, optional: this.optional, optionalText: this.optionalText, labelFor: "control",
        control: html`<div class="listbox ${active >= 0 ? "has-active" : ""}" part="listbox" id="control"
            role="listbox" tabindex=${this.isDisabled ? "-1" : "0"}
            aria-multiselectable=${this.multiple ? "true" : nothing}
            aria-activedescendant=${ifDefined(active >= 0 ? `${this.key}-opt-${active}` : undefined)}
            aria-labelledby=${ifDefined(this.label ? "label" : undefined)} aria-label=${ifDefined(name)}
            aria-describedby=${ifDefined(desc)} aria-required=${this.required ? "true" : nothing}
            aria-invalid=${invalid ? "true" : nothing} aria-disabled=${this.isDisabled ? "true" : nothing}
            @keydown=${this.onKeydown} @focus=${this.onFocus} @blur=${() => (this.hasFocus = false)}>
          ${renderOptions(this.allOptions, { prefix: this.key, active, selected: this.isSelected, pick: this.pick })}
        </div>`,
      })}
      <slot></slot>
    </div>`;
  }
}

define("bk-listbox", BkListbox);

declare global {
  interface HTMLElementTagNameMap { "bk-listbox": BkListbox; }
}
