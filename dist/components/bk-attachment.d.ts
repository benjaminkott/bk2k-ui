import { LitElement, type PropertyValues } from "lit";
import "./bk-icon.js";
import "./bk-button.js";
import "./bk-progress.js";
import "./bk-spinner.js";
import "../icons/set/close.js";
import "../icons/set/description.js";
import "../icons/set/error.js";
import "../icons/set/refresh.js";
import "../icons/set/remove.js";
import "#bk/i18n/parts/en/components/bk-attachment.js";
import "#bk/i18n/parts/de/components/bk-attachment.js";
import "#bk/i18n/parts/load/components/bk-attachment.js";
/**
 * One attached file before the app sends it. An image shows as a thumbnail. Any other file shows as an
 * icon and its name. A button removes the file.
 *
 * Put the attachments of a message in the `header` slot
 * of `<bk-composer>`: the header region puts them in a row that wraps.
 *
 * ```html
 * <bk-composer>
 *   <bk-attachment slot="header" name="screenshot.png" src="blob:…"></bk-attachment>
 *   <bk-attachment slot="header" name="notes.md" state="uploading"></bk-attachment>
 * </bk-composer>
 * ```
 *
 * - `name` is the file name. `src` makes the tile a thumbnail of that image.
 * - `state="uploading"` dims the thumbnail and shows a spinner. `state="failed"` shows the danger
 *   border and an error mark (it replaces the icon of a file). `error` is the tooltip and the text for
 *   screen readers.
 * - `progress` (0..1) with `state="uploading"` shows a progress bar along the bottom edge. A file also
 *   shows the percentage. Without `progress`, the spinner shows.
 * - `retryable` with `state="failed"` shows a retry button that fires `retry`.
 * - The thumbnail is a button that fires `select`. The app shows the image, for example in a `<bk-lightbox>`.
 *   The remove button fires `remove`. Both events bubble.
 *
 * The remove button is on top of the tile, so it stays readable over a photo.
 *
 * The element is a control, not a container: the tile is its control box, like the fill of a chip.
 *
 * @csspart base - The tile.
 * @csspart thumb - The thumbnail button (only with `src`).
 * @csspart remove - The remove button.
 * @csspart retry - The retry button (`retryable`, failed).
 * @csspart progress - The upload bar (`progress`).
 * @cssprop --bk-attachment-height - Height of the tile (default 2 × --bk-control-sm).
 * @cssprop --bk-attachment-bg - Background (default --bk-layer-sunken-bg).
 * @cssprop --bk-attachment-fg - Text colour of the name of a file (default --bk-text).
 * @cssprop --bk-attachment-border - Border colour (default --bk-line).
 * @cssprop --bk-attachment-failed-border - Border colour of `state="failed"` (default --bk-danger-solid).
 * @cssprop --bk-attachment-radius - Corner radius (default --bk-radius-md).
 * @cssprop --bk-attachment-gap - Space between the icon of a file and its name (default --bk-space-1-5).
 * @cssprop --bk-attachment-file-max-width - Maximum width of a file tile; the name ends in an ellipsis (default 3 × --bk-measure-min).
 * @cssprop --bk-attachment-image-max-width - Maximum width of a thumbnail (default 2.5 × the height).
 * @cssprop --bk-attachment-busy-bg - Veil on a tile while it uploads (default --bk-layer-base-bg at 60 %).
 * @cssprop --bk-attachment-progress-height - Height of the upload bar (default --bk-space-1).
 * @cssprop --bk-attachment-progress-pct-color - Colour of the percentage (default --bk-text-muted).
 * @fires {Event} retry - The user activates the retry button of a failed file (`retryable`).
 * @fires {Event} select - The user activates the thumbnail to view the image.
 * @fires {Event} remove - The user activates the remove button.
 *
 * @tag bk-attachment
 * @a11y The tile is a `group` that `name` names. An image is a button (i18n `viewItem`) that fires `select`. The remove and retry buttons name the file (i18n `removeItem`, `fileRetryItem`). During an upload a named spinner or progress bar shows the state. The error is text for screen readers.
 */
export declare class BkAttachment extends LitElement {
    static properties: {
        name: {};
        src: {};
        state: {
            reflect: boolean;
            useDefault: boolean;
        };
        error: {};
        progress: {
            type: NumberConstructor;
        };
        retryable: {
            type: BooleanConstructor;
            reflect: boolean;
        };
        retryLabel: {
            attribute: string;
        };
        removeLabel: {
            attribute: string;
        };
        viewLabel: {
            attribute: string;
        };
    };
    /** File name. */
    name: string;
    /** Image URL. The tile shows the image as a thumbnail. */
    src: string;
    /** `""` (attached), `uploading` or `failed`. */
    state: "" | "uploading" | "failed";
    /** Why the app could not attach the file. It is the tooltip and the screen reader text of `failed`. */
    error: string;
    /** Upload progress from 0 to 1 while `state="uploading"`. It shows a bar and the percentage. Without it, the spinner shows. */
    progress: number | undefined;
    /** Shows a retry button when `state="failed"`; it fires `retry`. */
    retryable: boolean;
    /** Accessible name of the retry button (default: i18n `fileRetryItem`, "Retry {item}"). */
    retryLabel: string;
    /** Accessible name of the remove button (default: i18n `removeItem`, "Remove {item}" with the name). */
    removeLabel: string;
    /** Accessible name of the thumbnail (default: i18n `viewItem`, "View {item}" with the name). */
    viewLabel: string;
    private i18n;
    private internals;
    constructor();
    static styles: import("lit").CSSResult[];
    protected willUpdate(changed: PropertyValues<this>): void;
    render(): import("lit-html").TemplateResult<1>;
}
declare global {
    interface HTMLElementTagNameMap {
        "bk-attachment": BkAttachment;
    }
}
//# sourceMappingURL=bk-attachment.d.ts.map