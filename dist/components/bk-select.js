import { css, html, nothing } from "lit";
import { ifDefined } from "lit/directives/if-defined.js";
import { ChoiceField, choiceFieldStyles } from "../internal/choice-field.js";
import { define } from "../internal/define.js";
import { edgeOption } from "../internal/options.js";
import { Typeahead } from "../internal/typeahead.js";
import { collapseRules, visuallyHidden } from "../internal/styles.js";
import "./bk-icon.js";
/**
 * A select with a fully styled dropdown, in every browser.
 *
 * Behaves like a native `<select>`: form-associated (`name`, `required`, reset, disabled fieldsets,
 * `<label for>`), native-style `input` and `change` events, and the keyboard model of the WAI-ARIA
 * "select-only combobox" pattern: Enter/Space/Alt+↓ open, ↑/↓/Home/End/PageUp/PageDown move,
 * typing jumps to a matching option, Enter/Space/Tab pick, Alt+↑ picks and closes, Esc closes.
 * While closed, ↑/↓ open the list (as on macOS) and typing selects directly (as on Windows).
 *
 * Options come as plain `<option>`/`<optgroup>` children (composable, works from any template
 * language) or through the `options` property. `data-icon` on an `<option>` adds an icon,
 * `data-hint` a second line of muted text. The list opens in the top layer, so it is never
 * clipped by dialogs or cards.
 *
 * `multiple` keeps several values, like `<select multiple>` in a dropdown: the list is
 * multi-selectable, Enter, Space and a click toggle an option and the list stays open; Tab and Esc
 * close it. The box shows the chosen labels as one list ("Viewer, Editor"; `Intl.ListFormat`),
 * the form gets one entry per value, and `values` holds them. For removable tags or search, use
 * `<bk-combobox multiple>`.
 *
 * The box is the shared text box of `<bk-input>`: the `icon` attribute and the `start` slot,
 * `prefix` and `suffix` (short fixed text next to the value), the `end` slot and `clearable`.
 * A trigger (role=combobox) covers the box, so a click anywhere opens the list. The clear button
 * sits next to the trigger: it shows while a value is chosen, is not in the tab order, empties
 * the value (with `multiple`: all values) and fires `input` and `change`.
 *
 * `collapse` folds the box to its icon and chevron when the nearest size container is narrow, like
 * `<bk-button collapse>` (below 640px; `"sm"`: 480px, `"lg"`: 960px): for a sort or view menu in
 * a toolbar that runs out of room. The chosen option stays the accessible value and becomes the
 * tooltip. It needs an icon (`icon` or the `start` slot).
 *
 * The popup is the overlay surface (layer `overlay` tokens) around the same option rows as the
 * inline `<bk-listbox>` (shared template and styles, `--bk-listbox-option-*` tokens apply too).
 * The rows live in the select's own shadow root because the combobox keeps DOM focus and points
 * `aria-activedescendant` at them, and ARIA id references can't reach into a nested shadow root.
 *
 * @tag bk-select
 * @slot - `<option>` and `<optgroup>` elements (read as data, not rendered).
 * @slot start - Leading content inside the box, e.g. a `<bk-icon>`.
 * @slot end - Trailing content inside the box, before the chevron.
 * @csspart field - Wrapper of label, box and hint.
 * @csspart label - The `<label>`.
 * @csspart box - The bordered box. It holds the trigger, the clear button, the `end` slot and the chevron.
 * @csspart trigger - The focusable element with role=combobox. It covers the whole box, except the clear button and the `end` slot. (Before, the `box` part had this role.)
 * @csspart value - The selected option's text.
 * @csspart prefix - The `prefix` text.
 * @csspart suffix - The `suffix` text.
 * @csspart clear-button - The clear button of `clearable`.
 * @csspart chevron - The dropdown icon.
 * @csspart listbox - The dropdown list.
 * @csspart option - Each option.
 * @csspart group - Each group heading.
 * @csspart hint - Hint text under the box, and the `data-hint` line of each option.
 * @csspart error - Error text.
 * @cssprop --bk-select-chevron-color - Chevron colour (default --bk-text-muted).
 * @cssprop --bk-select-popup-bg - Popup background (default --bk-layer-overlay-bg).
 * @cssprop --bk-select-popup-border - Popup border colour (default --bk-layer-overlay-border).
 * @cssprop --bk-select-popup-radius - Popup corner radius (default --bk-radius-md).
 * @cssprop --bk-select-popup-shadow - Popup shadow (default --bk-layer-overlay-shadow).
 * @cssprop --bk-select-popup-padding - Space between popup edge and options (default --bk-space-1).
 * @cssprop --bk-select-popup-offset - Gap between box and popup, read on open (default --bk-space-1).
 * @cssprop --bk-select-popup-max-height - Popup max height (default --bk-popup-height-sm, at most half the viewport).
 * @cssprop --bk-listbox-option-* - The options are listbox rows: the `<bk-listbox>` option tokens apply (height, padding, radius, font size, hover, pressed and selected colours, icon and hint colour; the selected background defaults to transparent here).
 * @cssprop --bk-field-* - Shared field tokens, see `<bk-input>`.
 * @fires input - When the user picks a different option, and when the field is cleared.
 * @fires change - When the user picks a different option, and when the field is cleared.
 */
export class BkSelect extends ChoiceField {
    static properties = { ...ChoiceField.properties, collapse: { reflect: true } };
    typeahead = new Typeahead();
    /** Initial value, restored on form reset (with `multiple`: the first of `defaultValues`). */
    get defaultValue() {
        return this.defaultValues[0] ?? "";
    }
    set defaultValue(v) {
        this.defaultValues = v ? [v] : [];
    }
    get rows() {
        return this.allOptions;
    }
    /** The selected option (with `multiple`: the first one), if any. */
    get selectedOption() {
        return this.allOptions.find((o) => o.value === this.value);
    }
    /** Index of the selected option (-1 if none), like HTMLSelectElement.selectedIndex. */
    get selectedIndex() {
        return this.allOptions.findIndex((o) => o.value === this.value);
    }
    /** Like a native select: the `selected` option, else the first enabled one (none with a placeholder or `multiple`). */
    initialSelection() {
        const chosen = super.initialSelection();
        if (chosen.length || this.multiple || this.placeholder !== undefined)
            return chosen;
        const first = this.allOptions.find((o) => !o.disabled);
        return first ? [first.value] : [];
    }
    static styles = [...choiceFieldStyles("select"), css `
    .box { position: relative; cursor: pointer; user-select: none; }
    /* The trigger fills the box: its ::before covers the whole box, so a click anywhere opens the list. */
    .trigger {
      flex: 1; min-width: 0; align-self: stretch; display: flex; align-items: center; gap: inherit;
      outline: none; cursor: inherit; -webkit-tap-highlight-color: transparent;
    }
    .trigger::before { content: ""; position: absolute; inset: 0; border-radius: inherit; }
    /* What follows the trigger stays clickable above its cover; the chevron is part of the trigger's area. */
    .action, ::slotted([slot="end"]) { position: relative; }
    .affix { cursor: inherit; }
    .value { flex: 1; min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; font-size: var(--_fs); display: flex; align-items: center; gap: var(--bk-space-inline); }
    .value-text { min-width: 0; overflow: hidden; text-overflow: ellipsis; }
    .placeholder { color: var(--bk-field-placeholder, var(--bk-text-faint)); }
  `, collapseRules((host) => `${host} .value-text, ${host} .placeholder { ${visuallyHidden} } ${host} .value { flex: none; }`)];
    get control() {
        return this.renderRoot?.querySelector(".trigger") ?? null;
    }
    /** Opens the list. */
    showPicker() {
        if (this.isDisabled || this.expanded)
            return;
        const idx = this.selectedIndex;
        this.activeIndex = idx >= 0 ? idx : edgeOption(this.rows, 1);
        this.expanded = true;
    }
    /** Single: sets the value of row `i`; `multiple`: toggles it. */
    choose(i) {
        const o = this.rows[i];
        if (!o || o.disabled)
            return;
        if (this.multiple)
            this.toggleValue(o.value);
        else
            this.commit([o.value]);
    }
    pickRow(i) {
        this.choose(i);
        if (!this.multiple)
            this.close();
    }
    /** Typeahead: repeated first letters cycle, longer strings match prefixes. */
    findTyped(char) {
        const opts = this.rows;
        const start = this.expanded ? this.activeIndex : this.selectedIndex;
        return this.typeahead.find(char, opts.map((o) => o.label), start, (i) => !opts[i].disabled);
    }
    onKeydown(e) {
        if (this.isDisabled)
            return;
        const k = e.key;
        if (!this.expanded) {
            if (["ArrowDown", "ArrowUp", "Enter", " "].includes(k)) {
                e.preventDefault();
                this.showPicker();
            }
            else if (k === "Home" || k === "End") {
                e.preventDefault();
                this.showPicker();
                this.activeIndex = edgeOption(this.rows, k === "Home" ? 1 : -1);
            }
            else if (Typeahead.accepts(e)) {
                const i = this.findTyped(k);
                if (i < 0)
                    return;
                // Typing selects directly; with `multiple` it opens the list at the match instead.
                if (!this.multiple)
                    this.choose(i);
                else {
                    this.showPicker();
                    this.activeIndex = i;
                }
            }
            return;
        }
        if (k === "ArrowUp" && e.altKey) {
            e.preventDefault();
            if (!this.multiple)
                this.choose(this.activeIndex);
            this.close();
            return;
        }
        if (this.listKey(e, true) || (k === "Escape" && this.escape(e)))
            return;
        switch (k) {
            case "Enter":
            case " ":
                e.preventDefault();
                if (k === " " && this.typeahead.active)
                    this.activeIndex = Math.max(this.findTyped(" "), this.activeIndex);
                else
                    this.pickRow(this.activeIndex);
                break;
            case "Tab":
                if (!this.multiple)
                    this.choose(this.activeIndex);
                this.close();
                break;
            default:
                if (Typeahead.accepts(e)) {
                    const i = this.findTyped(k);
                    if (i >= 0)
                        this.activeIndex = i;
                }
        }
    }
    onBoxClick() {
        if (this.isDisabled)
            return;
        this.expanded ? this.close() : this.showPicker();
    }
    renderValue() {
        if (this.multiple && this.selection.length) {
            const text = new Intl.ListFormat(this.i18n.locale, { type: "unit", style: "short" }).format(this.selection.map((v) => this.labelOf(v)));
            return html `<span class="value-text">${text}</span>`;
        }
        const sel = this.multiple ? undefined : this.selectedOption;
        return sel
            ? html `${sel.icon ? html `<bk-icon class="lead" name=${sel.icon}></bk-icon>` : nothing}<span class="value-text">${sel.label}</span>`
            : html `<span class="placeholder">${this.placeholder ?? " "}</span>`;
    }
    render() {
        const invalid = this.showInvalid;
        const listId = `${this.key}-list`;
        const name = this.label ? undefined : this.forwardedName;
        return html `<div @click=${(e) => e.target.matches?.("label") && this.control?.focus()}
        @focusout=${(e) => this.expanded && this.focusLeft(e) && this.close()}>
      ${this.renderField(html `<div class="${this.boxClass}${this.expanded ? " open" : ""}" part="box">
          <div class="trigger" part="trigger" id="control" role="combobox" tabindex=${this.isDisabled ? "-1" : "0"}
              aria-haspopup="listbox" aria-expanded=${this.expanded ? "true" : "false"} aria-controls=${listId}
              aria-activedescendant=${ifDefined(this.activeId)}
              aria-labelledby=${ifDefined(this.label ? "label value" : undefined)} aria-label=${ifDefined(name)}
              aria-describedby=${ifDefined(this.descriptionIds())} aria-required=${this.required ? "true" : "false"}
              aria-invalid=${invalid ? "true" : "false"} aria-disabled=${this.isDisabled ? "true" : "false"}
              title=${ifDefined(this.collapse != null ? this.selectedOption?.label : undefined)}
              @click=${this.onBoxClick} @keydown=${this.onKeydown}>
            ${this.renderStart()}
            ${this.renderPrefix()}
            <span class="value" part="value" id="value">${this.renderValue()}</span>
            ${this.renderSuffix()}
          </div>
          ${this.renderClear()}
          ${this.renderEnd()}
          <bk-icon class="chevron" part="chevron" name="chevron-down"></bk-icon>
        </div>`)}
      <div popover="auto" part="listbox" role="listbox" id=${listId} tabindex="-1" aria-label=${this.label || name || this.i18n.t("options")}
          aria-multiselectable=${this.multiple ? "true" : nothing}
          @toggle=${this.onPopupToggle} @mousedown=${(e) => e.preventDefault()}>
        ${this.renderRows()}
      </div>
      <slot></slot>
    </div>`;
    }
}
define("bk-select", BkSelect);
//# sourceMappingURL=bk-select.js.map