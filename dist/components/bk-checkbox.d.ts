import { type PropertyValues, type TemplateResult } from "lit";
import { ToggleControl } from "../internal/toggle-control.js";
import "./bk-icon.js";
import "../icons/set/check.js";
import "../icons/set/remove.js";
/**
 * A checkbox with a label and an optional description, for a yes or no choice.
 *
 * It is form-associated and supports `indeterminate`. It fires native-style `input` and `change` events:
 * read `event.target.checked`. Put several boxes that belong together in a `<bk-checkbox-group>`.
 *
 * `variant="card"` (on the box or on its `<bk-checkbox-group>`) shows it as a choice card: a
 * bordered box with an optional leading visual (`start`), the label, the description,
 * trailing content (`end`) and the check at the end.
 *
 * The `media` slot puts a picture at the top of a card, from edge to edge: an `<img>`, an SVG or an element of the app. The control is
 * then in the corner of the picture. A card can also be only a picture: name it with `aria-label` on the option, or with the `alt`
 * of the image. Under a text, an image that only repeats it has `alt=""`.
 *
 * @slot - Label content (alternative to the `label` attribute).
 * @slot start - Leading content of a card: an icon, an icon tile, a key.
 * @slot end - Trailing content of a card: a price, a chip.
 * @slot media - The picture of a card, at its top from edge to edge.
 * @csspart base - The `<label>` around all parts.
 * @csspart box - The check box.
 * @csspart media - The wrapper of the picture of a card.
 * @csspart label - The label text.
 * @csspart description - The second line under the label.
 * @csspart error - The validation message.
 * @cssprop --bk-checkbox-size - Box size at every size (overrides the per-size tokens). `<bk-radio>` reads it too.
 * @cssprop --bk-checkbox-size-{sm|md|lg} - Box size per size (default --bk-icon-sm / halfway between --bk-icon-sm and --bk-icon-md / --bk-icon-md: 16 / 18 / 20px at text scale 1). `<bk-radio>` reads them too.
 * @cssprop --bk-checkbox-radius - Box radius (default --bk-radius-xs).
 * @cssprop --bk-checkbox-card-padding - Padding of a card (default --bk-space-3).
 * @cssprop --bk-checkbox-card-gap - Space between the parts of a card (default --bk-space-3).
 * @cssprop --bk-checkbox-card-bg - Background of a card (default --bk-surface).
 * @cssprop --bk-checkbox-card-border - Border of a card (default --bk-line).
 * @cssprop --bk-checkbox-card-radius - Corner radius of a card (default --bk-radius-container, else --bk-radius-lg).
 * @cssprop --bk-checkbox-card-hover - Background of a hovered card (default --bk-hover).
 * @cssprop --bk-checkbox-card-pressed - Background of a pressed card (default --bk-pressed).
 * @cssprop --bk-checkbox-card-selected-bg - Background of a checked card (default --bk-accent-soft).
 * @cssprop --bk-checkbox-card-selected-border - Border of a checked card (default --bk-accent-solid).
 * @cssprop --bk-checkbox-card-label-weight - Weight of a card's label (default --bk-weight-medium).
 * @cssprop --bk-checkbox-bg - Box background when unchecked (default --bk-surface).
 * @cssprop --bk-checkbox-border - Box border when unchecked (default --bk-line-strong).
 * @cssprop --bk-checkbox-border-hover - Box border on hover when unchecked (default --bk-line-hover).
 * @cssprop --bk-checkbox-pressed-bg - Box background while pressed when unchecked (default --bk-pressed).
 * @cssprop --bk-checkbox-checked-bg - Box background when checked (default --bk-accent-solid).
 * @cssprop --bk-checkbox-checked-hover-bg - Box background on hover when checked (default --bk-accent-hover).
 * @cssprop --bk-checkbox-checked-pressed-bg - Box background while pressed when checked (default --bk-accent-active).
 * @cssprop --bk-checkbox-checked-fg - Check mark colour (default --bk-on-accent).
 * @cssprop --bk-checkbox-media-ratio - Aspect ratio of the picture of a card (default auto). The picture covers it.
 * @cssprop --bk-checkbox-media-fit - `object-fit` of the picture in a fixed ratio (default cover; contain shows all of it).
 * @cssprop --bk-checkbox-media-bg - Background behind the picture (default transparent).
 * @cssprop --bk-checkbox-media-inset - Distance of the control from the edges of the picture (default --bk-space-2).
 * @fires {Event} input - When toggled.
 * @fires {Event} change - When toggled.
 *
 * @tag bk-checkbox
 * @keyboard Space - Check or uncheck the box.
 * @a11y A native checkbox in its `<label>`. The label part names it. The description and the error message describe it. `indeterminate` is the mixed state. The whole card of `variant="card"` is the target. A card with a text hides its picture from assistive technology. A card without a text needs `aria-label` or an image with `alt`.
 */
export declare class BkCheckbox extends ToggleControl {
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
        checked: {
            type: BooleanConstructor;
            reflect: boolean;
        };
        value: {};
        label: {};
        description: {};
        size: {
            reflect: boolean;
            useDefault: boolean;
        };
        labelPosition: {
            attribute: string;
            reflect: boolean;
            useDefault: boolean;
        };
        variant: {
            reflect: boolean;
        };
        indeterminate: {
            type: BooleanConstructor;
            reflect: boolean;
        };
    };
    /** Mixed state, for example for a "select all" box; the next click of the user clears it. */
    indeterminate: boolean;
    constructor();
    static styles: import("lit").CSSResult[];
    protected willUpdate(changed: PropertyValues): void;
    /** The picture of a card. A text names the box: the picture beside it is decoration. */
    protected renderMedia(labelled: boolean): TemplateResult<1>;
    protected updated(changed: PropertyValues): void;
    protected onInput(e: Event): void;
    protected onChange(e: Event): void;
    protected renderIndicator(input: TemplateResult): TemplateResult<1>;
}
declare global {
    interface HTMLElementTagNameMap {
        "bk-checkbox": BkCheckbox;
    }
}
//# sourceMappingURL=bk-checkbox.d.ts.map