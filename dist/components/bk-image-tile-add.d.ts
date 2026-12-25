import { LitElement } from "lit";
import "./bk-icon.js";
import "../icons/set/add.js";
import "../icons/set/label.js";
import "#bk/i18n/parts/en/components/bk-image-tile-add.js";
import "#bk/i18n/parts/de/components/bk-image-tile-add.js";
import "#bk/i18n/parts/load/components/bk-image-tile-add.js";
/**
 * The tile that adds a picture to a grid of `bk-image-tile`. It is a button with a dashed edge and has the size of the
 * picture of a tile: the same ratio, the same corners. Put it first or last in the grid.
 *
 * ```html
 * <bk-image-tile-add @add=${openFilePicker}></bk-image-tile-add>
 * ```
 *
 * The app decides what `add` does: it opens a file picker, a dialog or an editor. To also accept files that the user drops, put the
 * tile in a `<bk-drop-target accept="Files" effect="copy">`. A form field with a list of its files is `bk-input-file`.
 *
 * @slot - The text, instead of `label`: a label and a short hint. It names the button, so put no control in it.
 * @csspart base - The button.
 * @csspart icon - The icon.
 * @csspart label - The text.
 * @cssprop --bk-image-tile-ratio - Aspect ratio when `ratio` is not set (default 1). The tiles of the grid read it too.
 * @cssprop --bk-image-tile-radius - Corner radius (default --bk-radius-container, else --bk-radius-lg). The tiles of the grid read it too.
 * @cssprop --bk-image-tile-add-bg - Background (default transparent).
 * @cssprop --bk-image-tile-add-hover-bg - Background on hover (default --bk-hover).
 * @cssprop --bk-image-tile-add-pressed-bg - Background while it is pressed (default --bk-pressed).
 * @cssprop --bk-image-tile-add-border - Colour of the dashed edge (default --bk-line-strong).
 * @cssprop --bk-image-tile-add-hover-border - Colour of the dashed edge on hover (default --bk-line-hover).
 * @cssprop --bk-image-tile-add-fg - Colour of the text and the icon (default --bk-text-muted).
 * @cssprop --bk-image-tile-add-hover-fg - Colour of the text and the icon on hover (default --bk-text).
 * @cssprop --bk-image-tile-add-font-size - Text size (default --bk-type-small).
 * @cssprop --bk-image-tile-add-icon-size - Size of the icon (default --bk-icon-lg).
 * @cssprop --bk-image-tile-add-padding - Padding (default --bk-space-3).
 * @fires {Event} add - The user activates the tile (click, Enter, Space). Bubbles, composed.
 * @keyboard Enter, Space - Fires `add`.
 * @a11y A native button that its text names. The icon is decoration.
 * @tag bk-image-tile-add
 */
export declare class BkImageTileAdd extends LitElement {
    static shadowRootOptions: {
        clonable?: boolean;
        customElementRegistry?: CustomElementRegistry | null;
        mode: ShadowRootMode;
        serializable?: boolean;
        slotAssignment?: SlotAssignmentMode;
        delegatesFocus: boolean;
    };
    static properties: {
        label: {};
        icon: {};
        ratio: {
            reflect: boolean;
        };
        disabled: {
            type: BooleanConstructor;
            reflect: boolean;
        };
    };
    /** The text (default: i18n `addPicture`). The default slot takes rich content instead. */
    label: string;
    /** Name of the icon above the text (default `add`). */
    icon: string;
    /** Aspect ratio, as in CSS (`4/3`; `4:3` also works). Unset: `--bk-image-tile-ratio`, else a square. */
    ratio: string | undefined;
    /** The user cannot add a picture now. */
    disabled: boolean;
    private slots;
    private i18n;
    constructor();
    static styles: import("lit").CSSResult[];
    render(): import("lit-html").TemplateResult<1>;
}
declare global {
    interface HTMLElementTagNameMap {
        "bk-image-tile-add": BkImageTileAdd;
    }
}
//# sourceMappingURL=bk-image-tile-add.d.ts.map