import { type PropertyValues } from "lit";
import { FormControl } from "../internal/form-control.js";
import { BkSegmentedItem } from "./bk-segmented-item.js";
import "#bk/i18n/parts/en/components/bk-segmented.js";
import "#bk/i18n/parts/de/components/bk-segmented.js";
/**
 * A segmented control: a compact, always-visible choice of one option, for example a view switcher.
 *
 * ```html
 * <bk-segmented name="view" value="list" aria-label="View">
 *   <bk-segmented-item value="list" icon="menu">List</bk-segmented-item>
 *   <bk-segmented-item value="grid" icon="image">Grid</bk-segmented-item>
 * </bk-segmented>
 * ```
 *
 * The element behaves like a group of native radio buttons (the host is the role="radiogroup", each
 * segment a role="radio"). Tab moves the focus to the selected segment. The arrow keys move and
 * select (wrapping, skipping disabled segments). Space selects. The element is form-associated:
 * `name`, `value`, `required`, reset, disabled fieldsets and state restore work as on a native
 * control. It fires native-style `input` and `change`.
 *
 * Name it with `label` (visible), an outer `<label for>`, or `aria-label`.
 *
 * Link mode: when the segments have `href`, the group is a navigation of links instead (Tab moves
 * between them, the selected one has `aria-current="page"`). Set `value` from your route.
 *
 * **Rows.** With `block` or `wrap`, segments that do not fit in one row stand in several rows of equal columns, for
 * example in a narrow panel. The widest label gives the width of a column, so no label is cut off. Labels of
 * different lengths line up at the start of their column. Labels of about the same length (numbers, icons) are in the
 * middle of it. The rows have as
 * equal a number of segments as possible, and the last row starts at the start edge. Segments that fit in one row keep
 * the width of their labels and share the space that is left.
 *
 * **One row that scrolls.** `nowrap` keeps one row in every width: the row scrolls sideways, fades out at an edge that hides
 * segments, and brings the selected segment into view. Use it for a filter on a phone, where two rows take too much height. `nowrap` has
 * priority over `wrap`; with `block` the segments fill a wide row. For labels that an icon or a status dot can replace, `collapse` on
 * the segments shows all of them at once.
 *
 * @slot - `<bk-segmented-item>` elements.
 * @csspart field - Wrapper of label, group and hint.
 * @csspart label - The visible label.
 * @csspart group - The track that contains the segments.
 * @csspart thumb - The sliding highlight behind the selected segment.
 * @cssprop --bk-segmented-bg - Track background (default --bk-surface-3 in light and --bk-bg, the page colour, in dark: the track is below the thumb).
 * @cssprop --bk-segmented-border - Track border colour (default --bk-line-strong, the border of a field).
 * @cssprop --bk-segmented-radius - Track corner radius; segments follow it (default --bk-radius-md).
 * @cssprop --bk-segmented-padding - Space between track and segments, and between the segments, so a hovered segment does not touch the selected one (default --bk-field-button-inset, else --bk-space-0, --bk-space-1 or --bk-space-1-5 by size: the gap of a button inside a field).
 * @cssprop --bk-segmented-height-{sm|md|lg} - Total height per size (default --bk-control-sm / --bk-control-md / --bk-control-lg).
 * @cssprop --bk-segmented-segment-padding-{sm|md|lg} - Inline padding of a segment per size (default --bk-space-2 / --bk-space-3 / --bk-space-4).
 * @cssprop --bk-segmented-font-size-{sm|md|lg} - Text size per size (default --bk-type-small / --bk-type-body / --bk-type-lead).
 * @cssprop --bk-segmented-font-weight - Text weight (default --bk-control-weight, else --bk-weight-medium).
 * @cssprop --bk-segmented-gap - Space between icon and label (default --bk-space-2).
 * @cssprop --bk-segmented-fg - Segment text colour (default --bk-text-muted).
 * @cssprop --bk-segmented-icon-color - Segment icon colour (default: the text colour).
 * @cssprop --bk-segmented-hover-fg - Segment text colour on hover (default --bk-text).
 * @cssprop --bk-segmented-hover-bg - Segment hover background (default --bk-hover).
 * @cssprop --bk-segmented-pressed-bg - Segment background while pressed (default --bk-pressed).
 * @cssprop --bk-segmented-selected-fg - Selected segment text colour (default --bk-text).
 * @cssprop --bk-segmented-thumb-bg - Thumb background (default --bk-layer-raised-bg in light, --bk-surface-3 in dark so it is lighter than the track; --bk-accent-soft is over it by --bk-current-tint, so the thumb stays opaque).
 * @cssprop --bk-segmented-thumb-border - Thumb border colour (default --bk-layer-raised-border, accent with --bk-current-tint).
 * @cssprop --bk-segmented-thumb-shadow - Thumb shadow (default --bk-layer-raised-shadow).
 * @cssprop --bk-segmented-count-bg - Count badge background (default --bk-count-bg).
 * @cssprop --bk-segmented-count-fg - Count badge text colour (default --bk-count-fg).
 * @cssprop --bk-segmented-count-selected-bg - Count badge background on the selected segment (default --bk-count-selected-bg).
 * @cssprop --bk-segmented-count-selected-fg - Count badge text colour on the selected segment (default --bk-count-selected-fg).
 * @cssprop --bk-segmented-fade-size - Length of the fade at an edge that hides segments, with `nowrap` (default --bk-space-8).
 * @cssprop --bk-field-* - Shared label/hint tokens, see `<bk-input-text>`.
 * @fires {Event} input - When the user chooses another segment.
 * @fires {Event} change - When the user chooses another segment.
 *
 * @keyboard Tab - Move the focus into the group, to the selected segment, and out of it.
 * @keyboard ←, →, ↑, ↓ - Move to the previous or next segment and select it (wrapping, skipping disabled ones).
 * @keyboard Space - Select the focused segment.
 * @a11y Like native radio buttons: the host is a `radiogroup`, each segment a `radio`. Name it with `label`, an outer `<label for>` or `aria-label`. Link segments are links with `aria-current="page"`.
 * @slot label-end - Content after the label in its row, for example a `<bk-popover-help>`.
 * @slot hint - Rich hint below the control, for example with inline `<code>`. Replaces the `hint` text. The control uses it as its description.
 * @tag bk-segmented
 */
export declare class BkSegmented extends FormControl {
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
        value: {};
        label: {};
        hint: {};
        size: {
            reflect: boolean;
            useDefault: boolean;
        };
        block: {
            type: BooleanConstructor;
            reflect: boolean;
        };
        wrap: {
            type: BooleanConstructor;
            reflect: boolean;
        };
        nowrap: {
            type: BooleanConstructor;
            reflect: boolean;
        };
    };
    /** Value of the selected segment; empty when none is selected. */
    value: string;
    /** Visible label above the control. */
    label: string;
    /** Help text below the control. */
    hint: string;
    /** Marks the field as one that may stay empty: "(optional)" after the label. A `required` field does not show it. */
    optional: boolean;
    /** `sm`, `md` (default) or `lg`. */
    size: "sm" | "md" | "lg";
    /** Stretches to the width of the container. The segments share the space. Segments that do not fit in one row stand in equal columns. */
    block: boolean;
    /** Lets segments that do not fit in one row stand in several rows of equal columns. */
    wrap: boolean;
    /** Keeps one row that scrolls sideways when the segments do not fit. The selected segment scrolls into view. */
    nowrap: boolean;
    /** Initial value, restored on form reset. Defaults to the `value` attribute. */
    defaultValue: string;
    private segments;
    private placed;
    private observer;
    /** Finds the number of columns again in the next frame, after a change of a size. */
    private rows;
    /** The host and the segments, watched for their size. */
    private watched;
    private watch;
    constructor();
    connectedCallback(): void;
    disconnectedCallback(): void;
    static styles: import("lit").CSSResult[];
    protected get control(): HTMLElement | null;
    protected formValue(): string | null;
    protected resetValue(): void;
    protected restoreValue(state: string): void;
    protected computeValidity(): {
        flags: ValidityStateFlags;
        message: string;
    };
    /**
     * The selected segment, if any. A radio segment with `value=""` is the choice for the empty value
     * (a "Default" choice). Links need a value.
     */
    get selected(): BkSegmentedItem | undefined;
    /** True when the segments are links (router-driven) rather than radios. */
    private get linkMode();
    /** Focuses the selected segment, or the first enabled one. */
    focus(options?: FocusOptions): void;
    protected willUpdate(changed: PropertyValues): void;
    protected updated(changed: PropertyValues): void;
    private readSize;
    /** The segments stand in several rows when they do not fit in one. */
    private get columns();
    /** The value that `nowrap` showed last: a later update does not scroll back to it. */
    private revealed?;
    /** `nowrap`: a new choice scrolls into the view. */
    private revealSelected;
    /**
     * The columns of segments that do not fit in one row. The widest segment gives the width of a column. Then the number
     * of columns is the smallest one with the same number of rows: 4 and 3 segments, not 6 and 1.
     */
    private readColumns;
    /** Moves the thumb under the selected segment (layout read only on change or resize). */
    private readThumb;
    private segmentFrom;
    private pick;
    private onClick;
    private onKeydown;
    render(): import("lit-html").TemplateResult<1>;
}
declare global {
    interface HTMLElementTagNameMap {
        "bk-segmented": BkSegmented;
    }
}
//# sourceMappingURL=bk-segmented.d.ts.map