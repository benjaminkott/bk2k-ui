import { BkElement } from "../internal/element.js";
import "./bk-icon.js";
import "../icons/set/arrow-right.js";
import "../icons/set/chevron-down.js";
/**
 * A line that shows and hides more content below it (WAI-ARIA APG disclosure): a step of a job ("Ran
 * git log ▸") that opens to its input and result, a thought, the details of a log entry.
 *
 * ```html
 * <bk-disclosure label="Ran 2 commands"><bk-spinner slot="end" variant="pulse"></bk-spinner>…</bk-disclosure>
 * ```
 *
 * - `variant="inline"` (default): a quiet line as wide as its text, with the triangle after it, for steps
 *   between paragraphs. `variant="row"`: a row over the full width with the hover of a row and a
 *   hairline above every row but the first, for a list of steps in a `<bk-surface>`. The `end`
 *   content and a chevron are at the end of the row, as in `<bk-accordion>` (the chevron turns up when open).
 *   `variant="thread"`: a line over the full width that ends with the `end` content and a chevron,
 *   as a `row` does, without the hairline of a row. The open content is indented on a guide line that runs
 *   down from the middle of the `start` icon, for a thought or a thread of messages. Its icon and text
 *   align with the text around it. The hover extends past them by the padding on both sides.
 * - The `start` slot puts an icon before the text. The text shortens with an ellipsis, and the icon
 *   stays whole. The text also shortens before the `end` content.
 * - `label` or the `summary` slot is the text of the button. The `end` slot is after the
 *   triangle, in the button: a status (a spinner, an error count), not interactive.
 * - The content shows under the line while `open`. Click, Enter or Space toggles it.
 * - `size="sm"` sets the line in small text. `faint` sets the quietest text level, for steps
 *   that are less important than the answer around them.
 *
 * With `persist-key` the element saves the open state that the user chose in the app state (entry
 * `disclosure:<persist-key>`, see `<bk-app-state>`). A new element with the same key opens in that state. So a page that
 * replaces a region with new markup (a live dashboard) keeps the disclosures that the user opened.
 *
 * Closed content uses `hidden="until-found"`. Ctrl+F and `#fragment` links find text in it and open it (a `toggle` event fires).
 *
 * It is a content component and draws no surface. In a list of rows, the surface around the list draws it.
 *
 * @slot - The content shown when open.
 * @slot start - An icon before the text.
 * @slot summary - Rich text of the button instead of `label`.
 * @slot end - A status after the triangle (spinner, count). Not interactive. A `<bk-text overflow="ellipsis">` in it shortens
 *   before the label and before the rest of the end content.
 * @csspart button - The disclosure button.
 * @csspart caret - The triangle (a chevron at the end of a `row` and a `thread`).
 * @csspart content - The content wrapper.
 * @cssprop --bk-disclosure-fg - Text colour of the line (default --bk-text-muted; `faint`: --bk-text-faint).
 * @cssprop --bk-disclosure-hover-fg - Text colour of the line on hover (default --bk-text; `faint`: --bk-text-muted).
 * @cssprop --bk-disclosure-font-size - Font size of the line (default inherited; `size="sm"`: --bk-text-sm, `lg`: --bk-text-lg).
 * @cssprop --bk-disclosure-gap - Space between text, triangle and end content (default --bk-space-1).
 * @cssprop --bk-disclosure-padding-inline - Inline padding of the line (default --bk-space-1; `row`: --bk-space-3).
 * @cssprop --bk-disclosure-padding-block - Block padding of the line (default --bk-space-1; `row`: --bk-space-2).
 * @cssprop --bk-disclosure-radius - Corner radius of the hover (default --bk-radius-sm; `row`: 0).
 * @cssprop --bk-disclosure-content-gap - Space between the line and the content (default --bk-space-1).
 * @cssprop --bk-disclosure-icon-size - Size of the `start` icon (default --bk-icon-sm).
 * @cssprop --bk-disclosure-guide - Colour of the guide line of `thread` (default --bk-line-strong).
 * @cssprop --bk-disclosure-divider - Hairline above a `row` that follows another one (default --bk-line).
 * @cssprop --bk-disclosure-hover-bg - Background of the line on hover (default --bk-hover; `transparent` where a frame around it shows the hover).
 * @cssprop --bk-disclosure-focus-ring - Focus ring of the line (default --bk-focus-ring; `none` where a frame around it shows the focus).
 * @fires {ToggleEvent} toggle - The element fires a `ToggleEvent` (`oldState` / `newState`: "open" | "closed") when the user opens or closes it. It does not bubble, like the native `toggle` of `<details>`.
 *
 * @tag bk-disclosure
 * @a11y WAI-ARIA APG disclosure: the line is a native button with `aria-expanded` that controls the content. Enter and Space toggle it.
 */
export declare class BkDisclosure extends BkElement {
    static shadowRootOptions: ShadowRootInit;
    static properties: {
        label: {};
        open: {
            type: BooleanConstructor;
            reflect: boolean;
        };
        variant: {
            reflect: boolean;
            useDefault: boolean;
        };
        size: {
            reflect: boolean;
            useDefault: boolean;
        };
        faint: {
            type: BooleanConstructor;
            reflect: boolean;
        };
        disabled: {
            type: BooleanConstructor;
            reflect: boolean;
        };
        persistKey: {
            attribute: string;
        };
    };
    /** Text of the button. */
    label: string;
    /** Shows the content. */
    open: boolean;
    /** `inline`: a quiet line as wide as its text. `row`: a row over the full width. `thread`: inline, the content on a guide line. */
    variant: "inline" | "row" | "thread";
    /** Text size of the line: `md` the size of the text around it (default), `sm` --bk-text-sm, `lg` --bk-text-lg. */
    size: "sm" | "md" | "lg";
    /** The quietest text level for the line (--bk-text-faint, --bk-text-muted on hover): a step that is less important than the content that matters. */
    faint: boolean;
    /** The button cannot be used. The content keeps its state. */
    disabled: boolean;
    /** Remembers `open` in the app state (entry `disclosure:<persist-key>`, see `<bk-app-state>`). */
    persistKey: string | undefined;
    private slots;
    /** `open` as the markup sets it. The element returns to this value when the app removes the stored entry. */
    private authored?;
    private stored;
    constructor();
    static styles: import("lit").CSSResult[];
    /** Opens or closes it (default: toggles the state) as the user does. It saves the state and fires `toggle`. */
    toggle(open?: boolean): void;
    /** Find-in-page or a #fragment found text in the closed content: open it. */
    private onFound;
    /** An end content with a text that can be cut (`truncate`) shortens before the label. */
    private onEnd;
    render(): import("lit-html").TemplateResult<1>;
}
declare global {
    interface HTMLElementTagNameMap {
        "bk-disclosure": BkDisclosure;
    }
}
//# sourceMappingURL=bk-disclosure.d.ts.map