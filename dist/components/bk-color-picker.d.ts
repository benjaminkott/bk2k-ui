import { type PropertyValues } from "lit";
import { TextField } from "../internal/text-field.js";
import { type ColorFormat, type ColorSwatch } from "./bk-color-panel.js";
import "./bk-color-panel.js";
import "./bk-icon.js";
import "./bk-swatch.js";
/**
 * A colour field with a fully styled picker, in every browser (the native colour input can not
 * be styled).
 *
 * The box shows a swatch and the value; it opens a non-modal dialog with a `<bk-color-panel>`:
 * saturation/brightness area, hue slider, optional opacity slider (`alpha`), a text field that
 * takes any CSS colour, optional `swatches` and an eyedropper where the browser has one. The
 * picker is the behaviour (field, popup, focus, Esc); the panel is the content and works inline
 * too. The popup lives in the top layer, so dialogs and cards never clip it.
 *
 * Keyboard: Enter, Space or ↓ on the box open the panel and focus its area; Esc closes it and
 * returns focus to the box; Tab moves through the panel and leaving it closes the popup.
 *
 * Behaves like a form field: `value` is a CSS colour string in `format` (`hex` by default, also
 * `rgb` or `oklch`), "" for no colour. Form-associated (`name`, `required`, reset, disabled
 * fieldsets, `<label for>`). Fires `input` while the colour changes and `change` when a change is
 * committed. Values set from outside are normalised to `format`; text that is not a colour gives "".
 *
 * Extras in the box (the shared text field extras of `bk-input`): `clearable` shows a clear
 * button while there is a colour; it sets the value to "" (no colour) and fires `input` and
 * `change`. It is not in the tab order. `prefix` and `suffix` show short fixed text next to the
 * value. The `icon` attribute puts an icon in the `start` slot.
 *
 * @slot start - Leading content inside the box, before the swatch.
 * @slot end - Trailing content inside the box, before the chevron, e.g. a `<bk-icon-button>`.
 * @csspart field - Wrapper of label, box and hint.
 * @csspart label - The `<label>`.
 * @csspart box - The bordered box.
 * @csspart trigger - The `<button>` in the box that opens the panel. It covers the whole box, except the clear button and the `end` slot.
 * @csspart swatch - The swatch in the box.
 * @csspart value - The value text.
 * @csspart prefix - The `prefix` text.
 * @csspart suffix - The `suffix` text.
 * @csspart clear-button - The clear button of `clearable`.
 * @csspart chevron - The dropdown icon.
 * @csspart popup - The popup dialog (the overlay surface).
 * @csspart panel - The `<bk-color-panel>` in the popup.
 * @csspart hint - Hint text.
 * @csspart error - Error text.
 * @cssprop --bk-color-picker-swatch-size - Size of the swatch in the box (default from `size`: --bk-control-icon-sm|md|lg).
 * @cssprop --bk-color-picker-chevron-color - Chevron colour (default --bk-text-muted).
 * @cssprop --bk-color-picker-popup-bg - Popup background (default --bk-layer-overlay-bg).
 * @cssprop --bk-color-picker-popup-border - Popup border colour (default --bk-layer-overlay-border).
 * @cssprop --bk-color-picker-popup-radius - Popup corner radius (default --bk-radius-md).
 * @cssprop --bk-color-picker-popup-shadow - Popup shadow (default --bk-layer-overlay-shadow).
 * @cssprop --bk-color-picker-popup-padding - Popup inner padding (default --bk-space-3).
 * @cssprop --bk-color-picker-popup-offset - Gap between box and popup, read on open (default --bk-space-1).
 * @cssprop --bk-color-picker-popup-width - Width of the popup (default --bk-popup-width-sm).
 * @cssprop --bk-color-panel-* - The panel tokens apply to the panel in the popup, see `<bk-color-panel>`.
 * @cssprop --bk-field-* - Shared field tokens, see `<bk-input>`.
 * @fires input - While the colour changes in the panel, and when the field is cleared.
 * @fires change - When a change in the panel is committed, and when the field is cleared.
 *
 * @tag bk-color-picker
 */
export declare class BkColorPicker extends TextField {
    static properties: {
        name: {
            reflect: boolean;
        };
        disabled: {
            type: BooleanConstructor;
            reflect: boolean;
        };
        required: {
            type: BooleanConstructor;
            reflect: boolean;
        };
        invalid: {
            type: BooleanConstructor;
            reflect: boolean;
        };
        validationText: {
            state: boolean;
        };
        externalLabel: {
            state: boolean;
        };
        optional: {
            type: BooleanConstructor;
            reflect: boolean;
        };
        label: {};
        hint: {};
        error: {};
        icon: {};
        size: {
            reflect: boolean;
        };
        prefixText: {
            attribute: string;
        };
        suffixText: {
            attribute: string;
        };
        clearable: {
            type: BooleanConstructor;
            reflect: boolean;
        };
        clearLabel: {
            attribute: string;
        };
        value: {};
        format: {
            reflect: boolean;
        };
        alpha: {
            type: BooleanConstructor;
            reflect: boolean;
        };
        swatches: {
            attribute: boolean;
        };
        placeholder: {};
        expanded: {
            state: boolean;
        };
    };
    /** The colour as a CSS string in `format`; "" for no colour. */
    value: string;
    /** Format of `value`: `hex` (default; `#rrggbb`, `#rrggbbaa` with opacity), `rgb` or `oklch`. */
    format: ColorFormat;
    /** Offers an opacity slider; the value then keeps an alpha channel. */
    alpha: boolean;
    /** Colours to pick from: CSS colours, or `{ color, label }` with a name for the button. */
    swatches: ColorSwatch[];
    /** Text shown while there is no colour (default: i18n `noColor`). */
    placeholder: string | undefined;
    private expanded;
    /** Initial value, restored on form reset. Defaults to the `value` attribute. */
    defaultValue: string;
    private readonly key;
    private stopAnchor?;
    /** The panel is rendered from the first open on, so the close transition keeps its content. */
    private opened;
    private focusPending;
    private triggerWasOpen;
    constructor();
    connectedCallback(): void;
    static styles: import("lit").CSSResultGroup[];
    protected get control(): HTMLElement | null;
    protected get filled(): boolean;
    protected emptyValue(): void;
    protected formValue(): string | null;
    protected resetValue(): void;
    protected restoreValue(state: string): void;
    protected computeValidity(): {
        flags: ValidityStateFlags;
        message: string;
    };
    protected willUpdate(changed: PropertyValues): void;
    focus(options?: FocusOptions): void;
    blur(): void;
    /** Opens the panel and focuses its area (like the native `showPicker()`). */
    showPicker(): void;
    /** Closes the panel. */
    hidePicker(): void;
    private get panel();
    private get popup();
    /** Also waits for the panel, so `await picker.updateComplete` sees its state. */
    protected getUpdateComplete(): Promise<boolean>;
    protected updated(changed: PropertyValues): void;
    /** Shows the panel under the box, flipping above when there is no room. */
    private openPopup;
    disconnectedCallback(): void;
    private close;
    private onBoxPointerdown;
    private onBoxClick;
    private onBoxKeydown;
    private onToggle;
    private onPopupKeydown;
    /** Focus that leaves the popup (Tab past its last part, Shift+Tab back to the box) closes it. */
    private onPopupFocusout;
    /** The panel's events stay inside; the picker owns the value and fires its own. */
    private onPanelInput;
    private onPanelChange;
    render(): import("lit-html").TemplateResult<1>;
}
declare global {
    interface HTMLElementTagNameMap {
        "bk-color-picker": BkColorPicker;
    }
}
//# sourceMappingURL=bk-color-picker.d.ts.map