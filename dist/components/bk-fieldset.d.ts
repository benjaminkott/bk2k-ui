import { LitElement, type PropertyValues } from "lit";
import "#bk/i18n/parts/en/components/bk-fieldset.js";
import "#bk/i18n/parts/de/components/bk-fieldset.js";
import "#bk/i18n/parts/load/components/bk-fieldset.js";
/**
 * A group of related form fields with a caption (`legend`), like the native `<fieldset>`:
 * an address, the options of one question, the settings of one topic.
 *
 * ```html
 * <bk-fieldset legend="Delivery address" hint="We only ship within the EU." required>
 *   <bk-input-text name="street" label="Street" required></bk-input-text>
 *   <bk-input-text name="city" label="City" required></bk-input-text>
 * </bk-fieldset>
 * ```
 *
 * The fields stack with the flow rhythm (`--bk-space-flow`). Put a `<bk-grid>` or `<bk-columns>`
 * inside for fields side by side. The fieldset is content, not a container: it draws no surface.
 * For a boxed group, put it in a `<bk-card>`.
 *
 * The legend names the group (role="group"). `hint` and `error` describe it. Use
 * `error` for a message about the whole group (for example "Enter a date in the past"). The messages of a
 * single field stay on the field. `required` only marks the legend (each field has its own
 * `required`).
 *
 * `disabled` disables every form control inside, like a native disabled `<fieldset>`: native
 * controls and form-associated elements (for example `<bk-input-text>`, `<bk-checkbox>` and `<bk-button>`) get
 * `disabled` and do not submit. Controls added while the fieldset is disabled are disabled too.
 * Enabling the fieldset again enables only the controls it disabled.
 *
 * i18n key: required (announced text of the required marker).
 *
 * @slot - The fields.
 * @slot legend - Rich legend content instead of `legend`.
 * @slot actions - Content at the end of the legend row, for example a link button or a count. It is not part of the
 *   legend, so it does not change the name of the group.
 * @slot hint - Rich hint content instead of `hint`, for example with inline `<code>`. The group uses it as its description.
 * @csspart base - The `<fieldset>`.
 * @csspart legend - The legend.
 * @csspart actions - The wrapper of the `actions` slot, at the end of the legend row.
 * @csspart hint - The hint text.
 * @csspart error - The group's error message.
 * @csspart body - The element that stacks the fields.
 * @cssprop --bk-fieldset-gap - Space between the fields (default --bk-space-flow).
 * @cssprop --bk-fieldset-head-gap - Space between legend (with hint or error) and the fields (default --bk-space-3).
 * @cssprop --bk-fieldset-legend-font-size - Legend size (default --bk-type-body).
 * @cssprop --bk-fieldset-legend-font-weight - Legend weight (default --bk-weight-semibold).
 * @cssprop --bk-fieldset-legend-fg - Legend colour (default --bk-text).
 * @cssprop --bk-field-* - Shared hint, error and required marker tokens, see `<bk-input-text>`.
 *
 * @tag bk-fieldset
 * @a11y A `group` that the legend names; `hint` and `error` describe it. A disabled fieldset disables every field inside, as a native `<fieldset>` does.
 */
export declare class BkFieldset extends LitElement {
    static properties: {
        legend: {};
        hint: {};
        error: {};
        required: {
            type: BooleanConstructor;
            reflect: boolean;
        };
        disabled: {
            type: BooleanConstructor;
            reflect: boolean;
        };
    };
    /** Caption of the group; use the `legend` slot for rich content instead. */
    legend: string;
    /** Help text for the whole group, below the legend. */
    hint: string;
    /** Error message for the whole group, below the legend; replaces the hint. */
    error: string;
    /** Shows the required marker on the legend (announced, i18n `required`). */
    required: boolean;
    /** Disables every form control inside, like a native disabled `<fieldset>`. */
    disabled: boolean;
    private i18n;
    private slots;
    /** Controls that this fieldset disabled. It enables them again when it is enabled. */
    private claimed;
    private observer;
    constructor();
    static styles: import("lit").CSSResult[];
    connectedCallback(): void;
    disconnectedCallback(): void;
    protected updated(changed: PropertyValues): void;
    /** Undefined custom elements that the fieldset already waited for. */
    private waiting;
    private disableControls;
    private enableControls;
    render(): import("lit-html").TemplateResult<1>;
}
declare global {
    interface HTMLElementTagNameMap {
        "bk-fieldset": BkFieldset;
    }
}
//# sourceMappingURL=bk-fieldset.d.ts.map