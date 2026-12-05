import { css, html } from "lit";
import { ifDefined } from "lit/directives/if-defined.js";
import { LocalizeController } from "../i18n.js";
import { define } from "../internal/define.js";
import { emit } from "../internal/events.js";
import { describedBy, fieldTemplate } from "../internal/field.js";
import { FormControl } from "../internal/form-control.js";
import { base, fieldStyles, fieldWidth } from "../internal/styles.js";
/** The form controls that stand directly in the group. */
const CONTROL = "bk-input-text, bk-input-number, bk-input-date, bk-input-time, bk-input-date-range, bk-input-color, bk-input-code, bk-select, bk-combobox, bk-input-time-zone";
/**
 * One field around several inputs: a phone number with a country code, a duration with a unit, a price with
 * a currency. The group gives them one label, one hint, one error and one value.
 *
 * ```html
 * <bk-input-group name="duration" label="Duration" hint="Pick an amount and a unit.">
 *   <bk-input-number aria-label="Amount" value="30"></bk-input-number>
 *   <bk-select aria-label="Unit" value="min"><option value="min">minutes</option><option value="h">hours</option></bk-select>
 * </bk-input-group>
 * ```
 *
 * The children are `bk-input-*`, `bk-select` or `bk-combobox` elements without their own `label` (they name
 * themselves with `aria-label`), side by side with the space `--bk-input-group-gap`. The group is a
 * `role="group"` named by its label. A click on the label focuses the first child. Each child keeps its
 * own `name` and submits as usual, so a form can read the parts. The group has a value of its own when you give
 * one: set `value`, or set `compose` to a function that builds it from the child values; `name` submits it.
 * Child `input` and `change` events do not bubble out of the group: it fires its own `input` and `change`
 * after each of them.
 *
 * Validity belongs to the group: `required` asks for a non-empty group value (with `compose`; else for
 * any child with a value), `setCustomValidity()` and `error` show one message under the group. A
 * `disabled` group disables its children; form reset and a disabled fieldset reach them like any form control.
 *
 * @slot - The `bk-input-*` and `bk-select` children.
 * @slot label-end - Content after the label in its row, for example a `<bk-popover-help>`.
 * @slot hint - Rich hint below the control, for example with inline `<code>`. Replaces the `hint` text. The control takes it as its description.
 * @csspart field - Wrapper of label, group and hint.
 * @csspart label - The label.
 * @csspart group - The row of children.
 * @csspart hint - Hint text.
 * @csspart error - Error text.
 * @cssprop --bk-input-group-gap - Space between the children (default --bk-space-2).
 * @cssprop --bk-input-group-item-flex - Share of the width of each child (default `1 1 0`; set `flex` on a child for another).
 * @cssprop --bk-field-* - Shared field tokens (see `bk-input-text`): label-*, hint-color, error-color, required-color.
 * @fires {Event} input - After a child fires `input`.
 * @fires {Event} change - After a child fires `change`.
 *
 * @tag bk-input-group
 * @a11y The row is a `group` named by its label; hint and error describe it. Each child is a field with its own name (`aria-label`) and its own keyboard. A click on the label focuses the first child.
 */
export class BkInputGroup extends FormControl {
    static properties = {
        ...FormControl.properties,
        label: {},
        hint: {},
        error: {},
        optional: { type: Boolean, reflect: true },
        value: {},
        compose: { attribute: false },
    };
    /** Initial value, restored on form reset. */
    defaultValue = "";
    i18n = new LocalizeController(this);
    /** Children that this group disabled, so enabling gives back only those. */
    disabledByGroup = new WeakSet();
    constructor() {
        super();
        this.label = "";
        this.hint = "";
        this.error = "";
        this.optional = false;
        this.value = "";
        this.addEventListener("input", this.onChild);
        this.addEventListener("change", this.onChild);
        this.addEventListener("click", this.onLabelClick);
    }
    static styles = [base, fieldStyles, fieldWidth, css `
    :host { display: block; }
    .group { display: flex; align-items: flex-start; gap: var(--bk-input-group-gap, var(--bk-space-2)); min-width: 0; }
    .group ::slotted(*) { flex: var(--bk-input-group-item-flex, 1 1 0); min-width: 0; }
  `];
    get control() {
        return this.renderRoot?.querySelector(".group") ?? null;
    }
    /** The controls in the group. */
    get controls() {
        return [...this.querySelectorAll(`:scope > :is(${CONTROL})`)];
    }
    /** Focuses the first control that can take focus. */
    focus(options) {
        this.controls.find((c) => !c.disabled)?.focus(options);
    }
    connectedCallback() {
        super.connectedCallback();
        if (!this.defaultValue)
            this.defaultValue = this.getAttribute("value") ?? "";
    }
    formValue() {
        if (this.compose || this.value)
            return this.value;
        return null;
    }
    resetValue() {
        this.value = this.defaultValue;
        // The children reset after the group (tree order): compose from them then.
        queueMicrotask(() => this.recompose());
    }
    restoreValue(state) {
        this.value = state;
    }
    computeValidity() {
        if (this.required && this.groupEmpty)
            return { flags: { valueMissing: true }, message: this.i18n.t("valueRequired") };
        return { flags: {}, message: "" };
    }
    get groupEmpty() {
        if (this.compose || this.value)
            return !this.value;
        return this.controls.every((c) => !(c.value ?? ""));
    }
    /** Builds the value from the controls when `compose` is set. */
    recompose() {
        if (!this.compose)
            return;
        const controls = this.controls;
        this.value = this.compose(controls.map((c) => String(c.value ?? "")), controls);
    }
    onChild = (e) => {
        if (e.target === this)
            return;
        e.stopPropagation();
        this.recompose();
        this.requestUpdate();
        emit(this, e.type);
    };
    /** The label sits in the group's shadow root and cannot point at a slotted child: a click focuses the first one. */
    onLabelClick = (e) => {
        const t = e.composedPath()[0];
        if (t?.classList?.contains("label") && t.getRootNode() === this.shadowRoot)
            this.focus();
    };
    willUpdate(changed) {
        super.willUpdate(changed);
        if (!this.hasUpdated)
            this.recompose();
    }
    updated(changed) {
        super.updated(changed);
        this.passDisabled();
    }
    /** A disabled group disables its controls; an enabled one gives back only what it disabled. */
    passDisabled() {
        for (const c of this.controls) {
            if (this.isDisabled && !c.disabled) {
                c.disabled = true;
                this.disabledByGroup.add(c);
            }
            else if (!this.isDisabled && this.disabledByGroup.has(c)) {
                c.disabled = false;
                this.disabledByGroup.delete(c);
            }
        }
    }
    get errorText() {
        return this.error || this.validationText;
    }
    render() {
        const error = this.errorText;
        return fieldTemplate({
            label: this.label, hint: this.fieldHint(this.hint), error, required: this.required, requiredText: this.requiredText,
            optional: this.optional, optionalText: this.optionalText, labelFor: "group",
            control: html `<div class="group" part="group" id="group" role="group" aria-labelledby=${ifDefined(this.label ? "label" : undefined)}
        aria-describedby=${ifDefined(describedBy(this.fieldHint(this.hint), error))}
        @slotchange=${() => this.requestUpdate()}><slot></slot></div>`,
        });
    }
}
define("bk-input-group", BkInputGroup);
//# sourceMappingURL=bk-input-group.js.map