import { css, html, type PropertyValues } from "lit";
import { ifDefined } from "lit/directives/if-defined.js";
import { ChoiceField, choiceFieldStyles } from "../internal/choice-field.js";
import { define } from "../internal/define.js";
import type { ListboxOption } from "../internal/options.js";
import { readColumnItems, pathOf, type BkListboxColumns, type ListboxColumnsItem } from "./bk-listbox-columns.js";
import "./bk-icon.js";
import "./bk-listbox-columns.js";
import "./bk-listbox-item.js";
import { lightDom } from "../internal/server.js";
// icons: the core icons that this module draws (scripts/icon-imports.mjs, `make icons`)
import "../icons/set/chevron-down.js";
// end of icons
// texts: the texts that this module uses (scripts/text-parts.mjs, `make texts`)
import "#bk/i18n/parts/en/components/bk-select-cascade.js";
import "#bk/i18n/parts/de/components/bk-select-cascade.js";
import "#bk/i18n/parts/load/components/bk-select-cascade.js";
// end of texts

const leaves = (items: ListboxColumnsItem[]): ListboxColumnsItem[] => items.flatMap((i) => (i.children?.length ? leaves(i.children) : [i]));

/**
 * A select field for a value from a deep, regular hierarchy: country, region, city. The popup shows
 * `<bk-listbox-columns>`, one level at a time. The value is the chosen leaf.
 *
 * ```html
 * <bk-select-cascade name="location" label="Location">
 *   <bk-listbox-item value="de" label="Germany">
 *     <bk-listbox-item value="by" label="Bavaria">
 *       <bk-listbox-item value="muc" label="Munich"></bk-listbox-item>
 *     </bk-listbox-item>
 *   </bk-listbox-item>
 * </bk-select-cascade>
 * ```
 *
 * - **Data**: nested `<bk-listbox-item>` children, or the `items` property (`{ value, label, children }[]`).
 * - **Value**: `value` is the leaf. `path` lists the values from the top level to it. `pathLabels` lists the labels. The box
 *   shows the labels of the path with a slash between them ("Germany / Bavaria / Munich"), which is also the
 *   accessible value. The form receives the leaf under `name`. A branch cannot be the value.
 * - **Keyboard**: Enter, Space and Alt + ↓ open the popup. The focus moves into the columns (see
 *   `<bk-listbox-columns>`: ↑/↓ in a column, → to the next one, ← back, Enter on a leaf chooses it
 *   and closes the popup). Escape closes the popup and returns the focus to the box. Tab closes the
 *   popup and moves the focus on.
 * - **Form**: form-associated like `<bk-select>`: `name`, `required`, reset, `<label for>`, disabled fieldsets, `input`
 *   and `change`, `clearable`.
 * - **Narrow**: below 480px of the nearest size container the popup shows one column at a time with a back button.
 *
 * The box is the shared text box of `<bk-input-text>`. The popup is the overlay surface around the columns.
 *
 * i18n keys: `options`, `selectRequired`, and the keys of `<bk-listbox-columns>`.
 *
 * @keyboard Enter, Space, Alt + ↓ - Open the popup and move into the columns.
 * @keyboard ↑, ↓, →, ←, Home, End - Move in the columns (see `<bk-listbox-columns>`).
 * @keyboard Enter - On a leaf: choose it and close.
 * @keyboard Escape - Close the popup and return to the box.
 * @a11y The trigger is `role="combobox"` with `aria-haspopup="dialog"`. The focus moves into the popup. Its columns are WAI-ARIA listboxes. Escape returns the focus to the trigger.
 * @tag bk-select-cascade
 * @slot - `<bk-listbox-item>` elements (read as data, not rendered).
 * @slot start - Leading content inside the box, for example a `<bk-icon>`.
 * @slot end - Trailing content inside the box, before the chevron.
 * @slot label-end - Content after the label in its row, for example a `<bk-popover-help>`.
 * @slot hint - Rich hint below the control, for example with inline `<code>`. Replaces the `hint` text. The control uses it as its description.
 * @csspart field - Wrapper of label, box and hint.
 * @csspart label - The `<label>`.
 * @csspart box - The bordered box.
 * @csspart trigger - The focusable element with role=combobox.
 * @csspart value - The path of the chosen leaf.
 * @csspart prefix - The `prefix` text.
 * @csspart suffix - The `suffix` text.
 * @csspart clear-button - The clear button of `clearable`.
 * @csspart chevron - The dropdown icon.
 * @csspart popup - The popup.
 * @csspart columns - The `<bk-listbox-columns>` in the popup.
 * @csspart hint - Hint text under the box.
 * @csspart error - Error text.
 * @cssprop --bk-select-cascade-chevron-color - Chevron colour (default --bk-text-muted).
 * @cssprop --bk-select-cascade-popup-bg - Popup background (default --bk-layer-overlay-bg).
 * @cssprop --bk-select-cascade-popup-border - Popup border colour (default --bk-layer-overlay-border).
 * @cssprop --bk-select-cascade-popup-radius - Popup corner radius (default --bk-row-radius + the padding + the border: concentric with the rows).
 * @cssprop --bk-select-cascade-popup-shadow - Popup shadow (default --bk-layer-overlay-shadow).
 * @cssprop --bk-select-cascade-popup-padding - Space between popup edge and columns (default --bk-space-1).
 * @cssprop --bk-select-cascade-popup-offset - Gap between box and popup, read on open (default --bk-space-1).
 * @cssprop --bk-listbox-columns-* - The column tokens apply to the popup, see `<bk-listbox-columns>`.
 * @cssprop --bk-field-* - Shared field tokens, see `<bk-input-text>`.
 * @fires {Event} input - When the user chooses a leaf or clears the field.
 * @fires {Event} change - When the user chooses a leaf or clears the field.
 */
export class BkSelectCascade extends ChoiceField {
  static properties = {
    ...ChoiceField.properties,
    items: { attribute: false },
    childItems: { state: true },
  };

  /** The data when there are no `<bk-listbox-item>` children: `{ value, label, children }[]`. */
  declare items: ListboxColumnsItem[];
  private declare childItems: ListboxColumnsItem[];
  private flat: ListboxOption[] = [];

  constructor() {
    super();
    this.items = [];
    this.childItems = [];
    this.multiple = false;
  }

  get defaultValue() {
    return this.defaultValues[0] ?? "";
  }

  set defaultValue(v: string) {
    this.defaultValues = v ? [v] : [];
  }

  /** The data: the children, else `items`. */
  get data(): ListboxColumnsItem[] {
    return this.childItems.length ? this.childItems : this.items;
  }

  /** The leaves as options, in order. */
  get allOptions(): ListboxOption[] {
    return this.flat;
  }

  /** The values from the top level down to the chosen leaf. */
  get path(): string[] {
    return this.value ? pathOf(this.data, this.value) : [];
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

  protected get rows(): ListboxOption[] {
    return [];
  }

  protected pickRow() {}

  protected initialSelection(): string[] {
    const sel = this.querySelector("bk-listbox-item[selected]");
    return sel ? [sel.getAttribute("value") ?? sel.getAttribute("label") ?? ""] : [];
  }

  static styles = [...choiceFieldStyles("select-cascade"), css`
    .box { position: relative; cursor: pointer; user-select: none; }
    .trigger { flex: 1; min-width: 0; align-self: stretch; display: flex; align-items: center; gap: inherit; outline: none; cursor: inherit; -webkit-tap-highlight-color: transparent; }
    .trigger::before { content: ""; position: absolute; inset: 0; border-radius: inherit; }
    .action, ::slotted([slot="end"]) { position: relative; }
    .affix { cursor: inherit; }
    .value { flex: 1; min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; font-size: var(--_bk-text-field-fs); display: flex; align-items: center; gap: var(--bk-space-inline); }
    .value-text { min-width: 0; overflow: hidden; text-overflow: ellipsis; }
    .placeholder { color: var(--bk-field-placeholder, var(--bk-text-faint)); }
    bk-listbox-columns { display: block; }
  `];

  protected get control() {
    return this.renderRoot?.querySelector<HTMLElement>(".trigger") ?? null;
  }

  private get columns() {
    return this.renderRoot?.querySelector<BkListboxColumns>("bk-listbox-columns") ?? null;
  }

  connectedCallback() {
    super.connectedCallback();
    this.readData();
  }

  private readData() {
    this.childItems = readColumnItems(lightDom(this));
  }

  protected willUpdate(changed: PropertyValues) {
    if (changed.has("childOptions")) this.childItems = readColumnItems(lightDom(this));
    if (changed.has("childOptions") || changed.has("childItems") || changed.has("items")) {
      this.flat = leaves(this.data).map((l) => ({ value: l.value, label: l.label, disabled: l.disabled, icon: l.icon }));
    }
    super.willUpdate(changed);
  }

  protected updated(changed: PropertyValues) {
    super.updated(changed);
    if (changed.has("expanded") && this.expanded) {
      const cols = this.columns;
      if (cols) {
        cols.value = this.value;
        cols.showPath();
        cols.focus();
      }
    }
  }

  /** Opens the popup. */
  showPicker() {
    if (this.isDisabled || this.expanded) return;
    this.expanded = true;
  }

  private closeToTrigger() {
    this.close();
    this.control?.focus();
  }

  private onColumnsChange(e: Event) {
    e.stopPropagation();
    this.commit([(e.target as BkListboxColumns).value]);
    this.closeToTrigger();
  }

  private onKeydown(e: KeyboardEvent) {
    if (this.isDisabled || this.expanded) return;
    if (["ArrowDown", "Enter", " "].includes(e.key)) {
      e.preventDefault();
      this.showPicker();
    }
  }

  private onPopupKeydown(e: KeyboardEvent) {
    if (e.key === "Escape") {
      if (e.defaultPrevented) return;
      e.preventDefault(); // a surrounding dialog sees `defaultPrevented` and stays open
      this.closeToTrigger();
    } else if (e.key === "Tab") {
      this.close();
      this.control?.focus();
    }
  }

  private wasOpen: boolean | null = null;

  private onBoxClick() {
    const was = this.wasOpen ?? this.expanded;
    this.wasOpen = null;
    if (this.isDisabled) return;
    was ? this.closeToTrigger() : this.showPicker();
  }

  private renderValue() {
    const labels = this.pathLabels;
    if (!this.value) return html`<span class="placeholder">${this.placeholder ?? " "}</span>`;
    return html`<span class="value-text">${labels.length ? labels.join(" / ") : this.value}</span>`;
  }

  render() {
    const invalid = this.showInvalid;
    const popupId = `${this.key}-popup`;
    const name = this.label ? undefined : this.forwardedName;
    return html`<div class="field-root" @click=${(e: Event) => (e.target as Element).matches?.("label") && this.control?.focus()}
        @focusout=${(e: FocusEvent) => this.expanded && this.focusLeft(e) && this.close()}>
      ${this.renderField(html`<div class="${this.boxClass}${this.expanded ? " open" : ""}" part="box">
          <div class="trigger" part="trigger" id="control" role="combobox" tabindex=${this.isDisabled ? "-1" : "0"}
              aria-haspopup="dialog" aria-expanded=${this.expanded ? "true" : "false"} aria-controls=${popupId}
              aria-labelledby=${ifDefined(this.label ? "label value" : undefined)} aria-label=${ifDefined(name)}
              aria-describedby=${ifDefined(this.descriptionIds())} aria-required=${this.required ? "true" : "false"}
              aria-invalid=${invalid ? "true" : "false"} aria-disabled=${this.isDisabled ? "true" : "false"}
              @pointerdown=${() => (this.wasOpen = this.expanded)} @click=${this.onBoxClick} @keydown=${this.onKeydown}>
            ${this.renderStart()}
            ${this.renderPrefix()}
            <span class="value" part="value" id="value">${this.renderValue()}</span>
            ${this.renderSuffix()}
          </div>
          ${this.renderClear()}
          ${this.renderEnd()}
          <bk-icon class="chevron" part="chevron" name="chevron-down"></bk-icon>
        </div>`)}
      <div popover="auto" part="popup" role="dialog" id=${popupId} aria-label=${this.label || name || this.i18n.t("options")}
          @toggle=${this.onPopupToggle} @keydown=${this.onPopupKeydown}>
        <bk-listbox-columns part="columns" aria-label=${this.label || name || this.i18n.t("options")} .items=${this.data}
            .value=${this.value} @change=${this.onColumnsChange} @input=${(e: Event) => e.stopPropagation()}></bk-listbox-columns>
      </div>
      <slot></slot>
    </div>`;
  }
}

define("bk-select-cascade", BkSelectCascade);

declare global {
  interface HTMLElementTagNameMap { "bk-select-cascade": BkSelectCascade; }
}
