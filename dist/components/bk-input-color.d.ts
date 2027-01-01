import { type PropertyValues } from "lit";
import { TextField } from "../internal/text-field.js";
import { type ColorFormat, type ColorSwatch } from "./bk-color-panel.js";
import "./bk-color-panel.js";
import "./bk-icon.js";
import "./bk-swatch.js";
import "../icons/set/restart-alt.js";
import "#bk/i18n/parts/en/components/bk-input-color.js";
import "#bk/i18n/parts/de/components/bk-input-color.js";
/**
 * A colour field with a fully styled picker, in every browser. For a picker inline on the page
 * use `<bk-color-panel>`.
 *
 * The native colour input cannot be styled.
 *
 * The box shows a swatch and the value. The swatch fills the height of the box with the same gap on
 * every side and a concentric corner. The box opens a non-modal dialog with a `<bk-color-panel>`:
 * saturation/brightness area, hue slider, optional opacity slider (`alpha`), a format switch, a text
 * field that accepts any CSS colour, optional `swatches` and an eyedropper where the browser has one. The
 * picker is the behaviour (field, popup, focus, Esc); the panel is the content and works inline
 * too. The popup is in the top layer, so dialogs and cards never clip it.
 *
 * Keyboard: Enter, Space or ↓ on the box open the panel and focus its area. Esc closes it and
 * returns focus to the box. Tab moves through the panel, and leaving the panel closes the popup.
 *
 * It behaves like a form field: `value` is a CSS colour string in `format` (`hex` by default, also
 * `rgb`, `hsl` or `oklch`), "" for no colour. `formats` limits the formats that the user can select
 * in the panel: `formats="hex"` keeps the value in hex. Without `formats` the user can select every format.
 * It is form-associated (`name`, `required`, reset, disabled fieldsets, `<label for>`). It fires `input` while the
 * colour changes, and `change` when the user commits a change. The field normalises values that an app sets to
 * `format`. Text that is not a colour becomes "".
 *
 * `editable` puts a text field into the box: the user types a colour there (hex or any other CSS colour).
 * A hex colour can come without "#" (`abc`, `ff00aa`), as in the hex field of the panel.
 * Enter or leaving the field commits the text in `format`. Empty text sets no colour. Text that is not
 * a colour stays in the field, and the field shows "Enter a valid colour." and is invalid (`badInput`,
 * the `invalid` attribute) until the user corrects it. Leaving the field keeps the text and the error,
 * as a native field keeps a bad entry. Escape restores the last valid colour and removes the error.
 * The swatch is then the only button that opens the panel.
 *
 * `reference` is the colour that the user starts from (the colour of a preset, "" for no colour). While the value differs, a button
 * at the end of the box goes back to it with one press; it fires `input` and `change`. With `reference=""` this button replaces the
 * clear button. Select the field that differs with `:state(differs)`.
 *
 * Extras in the box (the shared text field extras of `bk-input-text`): `clearable` shows a clear
 * button while there is a colour; it sets the value to "" (no colour) and fires `input` and
 * `change`. It is not in the tab order. `prefix` and `suffix` show short fixed text next to the
 * value. The `icon` attribute puts an icon in the `start` slot.
 *
 * @slot start - Leading content inside the box, after the swatch.
 * @slot end - Trailing content at the end of the box, for example a `<bk-button variant="ghost">`.
 * @csspart field - Wrapper of label, box and hint.
 * @csspart label - The `<label>`.
 * @csspart box - The bordered box.
 * @csspart trigger - The `<button>` in the box that opens the panel. It covers the whole box, except the clear button and the `end` slot. With `editable` it is the swatch.
 * @csspart input - The text field of `editable`.
 * @csspart swatch - The swatch in the box.
 * @csspart value - The value text.
 * @csspart prefix - The `prefix` text.
 * @csspart suffix - The `suffix` text.
 * @csspart clear-button - The clear button of `clearable`.
 * @csspart reset - The button that goes back to `reference`.
 * @csspart popup - The popup dialog (the overlay surface).
 * @csspart panel - The `<bk-color-panel>` in the popup.
 * @csspart hint - Hint text.
 * @csspart error - Error text.
 * @cssprop --bk-input-color-swatch-gap - Gap around the swatch in the box, on every side (default 2px: a fixed gap that does not scale with --bk-space-scale). The swatch fills the rest of the height of the box.
 * @cssprop --bk-input-color-swatch-ring - Hairline at the edge of the swatch in the box (default --bk-line-ink: translucent, so the colour stays clean).
 * @cssprop --bk-input-color-swatch-radius - Corner radius of the swatch in the box (default: concentric with the corner of the box).
 * @cssprop --bk-input-color-popup-bg - Popup background (default --bk-layer-overlay-bg).
 * @cssprop --bk-input-color-popup-border - Popup border colour (default --bk-layer-overlay-border).
 * @cssprop --bk-input-color-popup-radius - Popup corner radius (default --bk-radius-md).
 * @cssprop --bk-input-color-popup-shadow - Popup shadow (default --bk-layer-overlay-shadow).
 * @cssprop --bk-input-color-popup-padding - Popup inner padding (default --bk-space-3).
 * @cssprop --bk-input-color-popup-offset - Gap between box and popup, read on open (default --bk-space-1).
 * @cssprop --bk-input-color-popup-width - Width of the popup (default --bk-popup-width-sm).
 * @cssprop --bk-color-panel-* - The panel tokens apply to the panel in the popup, see `<bk-color-panel>`.
 * @cssprop --bk-field-* - Shared field tokens, see `<bk-input-text>`.
 * @fires {Event} input - While the colour changes in the panel, when the user selects a format, and when the field is cleared.
 * @fires {Event} change - When the user commits a change in the panel, when the user selects a format, and when the field is cleared.
 *
 * @slot label-end - Content after the label in its row, for example a `<bk-popover-help>`.
 * @slot hint - Rich hint below the control, for example with inline `<code>`. It replaces the `hint` text. The control uses it as its description.
 * @tag bk-input-color
 * @keyboard ↓, ↑ - On the box: open the colour panel.
 * @keyboard ↓ - In the text field of `editable`: open the colour panel.
 * @keyboard Enter - In the text field of `editable`: commit the typed colour.
 * @keyboard Escape - In the text field of `editable`: restore the last valid colour and remove the error.
 * @keyboard Enter, Space - On the box: open or close the colour panel.
 * @keyboard Escape - Close the panel and return to the box. A dialog around the field stays open.
 * @keyboard Tab - Move through the parts of the panel. The panel closes when the focus leaves it.
 * @a11y The box is a button with `aria-haspopup="dialog"` and `aria-expanded`; its name is the label and the value. With `editable` the label names a native text `<input>`, and the swatch is the button (name: i18n `chooseColor`). The popup is a `dialog` that contains a `<bk-color-panel>` with the keyboard of that element.
 * @a11y The button of `reference` has the name "Reset to …" with the colour. After a press the focus is on the box.
 */
export declare class BkInputColor extends TextField {
    static properties: {
        name: {
            reflect: boolean;
            useDefault: boolean;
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
            useDefault: boolean;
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
        labelPosition: {
            attribute: string;
            reflect: boolean;
            useDefault: boolean;
        };
        value: {};
        format: {
            reflect: boolean;
            useDefault: boolean;
        };
        formats: {};
        alpha: {
            type: BooleanConstructor;
            reflect: boolean;
        };
        swatches: {
            attribute: boolean;
        };
        placeholder: {};
        editable: {
            type: BooleanConstructor;
            reflect: boolean;
            useDefault: boolean;
        };
        reference: {};
        open: {
            type: BooleanConstructor;
            reflect: boolean;
        };
        draft: {
            state: boolean;
        };
        badText: {
            state: boolean;
        };
    };
    /** The colour as a CSS string in `format`; "" for no colour. */
    value: string;
    /** Format of `value`: `hex` (default; `#rrggbb`, `#rrggbbaa` with opacity), `rgb`, `hsl` or `oklch`. */
    format: ColorFormat;
    /** The formats that the user can select in the panel, separated by spaces (`"hex rgb"`). Empty: every format. One format: no switch. */
    formats: string;
    /** Offers an opacity slider; the value then has an alpha channel. */
    alpha: boolean;
    /** Colours to pick from: CSS colours, or `{ color, label }` with a name for the button. */
    swatches: ColorSwatch[];
    /** Text shown while there is no colour (default: i18n `noColor`). */
    placeholder: string | undefined;
    /** Puts a text field into the box: the user types the colour there. The swatch opens the panel. */
    editable: boolean;
    /** The colour that the user starts from: a button goes back to it while the value differs. "" means no colour. */
    reference: string | undefined;
    /** Whether the colour panel is open. Set it to open or close the panel, as on `bk-select`. */
    open: boolean;
    /** Text in the field of `editable` that is not committed yet. */
    private draft;
    /** The committed text of `editable` is not a colour. */
    private badText;
    /** Initial value, restored on form reset. Defaults to the `value` attribute. */
    defaultValue: string;
    private readonly key;
    private stopAnchor?;
    /** The component renders the panel from the first open on, so the close transition still shows the content. */
    private opened;
    private focusPending;
    private triggerWasOpen;
    constructor();
    connectedCallback(): void;
    static styles: import("lit").CSSResultGroup[];
    /** The button of the box, or the text field of `editable`. */
    protected get control(): HTMLElement | null;
    /** The button that opens the panel: the box, or the swatch of `editable`. */
    private get opener();
    protected get filled(): boolean;
    protected emptyValue(): false | undefined;
    protected formValue(): string | null;
    protected resetValue(): void;
    protected restoreValue(state: string): void;
    protected computeValidity(): {
        flags: ValidityStateFlags;
        message: string;
    };
    protected willUpdate(changed: PropertyValues): void;
    /** The colour of `reference` in `format`. */
    private get home();
    private get differs();
    protected get hasClear(): boolean;
    /** Goes back to `reference`. */
    private goHome;
    private renderReset;
    focus(options?: FocusOptions): void;
    blur(): void;
    /** Opens the panel and focuses its area (like the native `showPicker()`). */
    showPicker(): void;
    /** Closes the panel. */
    hidePicker(): void;
    private get panel();
    private get popup();
    /** Also waits for the panel, so `await picker.updateComplete` sees its state. */
    protected settling(): Promise<void>;
    protected updated(changed: PropertyValues): void;
    /** Shows the panel under the box, or above when there is no room. */
    private openPopup;
    disconnectedCallback(): void;
    private close;
    private onBoxPointerdown;
    private onBoxClick;
    private onBoxKeydown;
    private onToggle;
    private onPopupKeydown;
    /** Escape while the panel is open and the focus is outside it (after a click on its surface): it closes the panel too. */
    private onOutsideKeydown;
    /** Focus that leaves the popup (Tab past its last part, Shift+Tab back to the box) closes it. */
    private onPopupFocusout;
    /** Typing in the field of `editable`: the text waits for the commit. */
    private onTextInput;
    /** Enter or leaving the field of `editable` commits the text: a colour in `format`, "" for empty text. */
    private onTextChange;
    private onTextKeydown;
    /** The panel's events stay inside; the picker sets the value and fires its own events. */
    private onPanelInput;
    private onPanelChange;
    render(): import("lit-html").TemplateResult<1>;
    /** The box of `editable`: the swatch opens the panel, the text field contains the colour as text. */
    private renderEditableBox;
}
declare global {
    interface HTMLElementTagNameMap {
        "bk-input-color": BkInputColor;
    }
}
//# sourceMappingURL=bk-input-color.d.ts.map