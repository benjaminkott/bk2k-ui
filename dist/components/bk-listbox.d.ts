import { type PropertyValues } from "lit";
import { FormControl } from "../internal/form-control.js";
import { type ListboxOption, type OptionTemplate } from "../internal/options.js";
import "./bk-icon.js";
import "#bk/i18n/parts/en/components/bk-listbox.js";
import "#bk/i18n/parts/de/components/bk-listbox.js";
export { edgeOption, optionStyles, readOptions, renderOptions, stepOption, type ListboxOption, type OptionRenderContext, type OptionTemplate } from "../internal/options.js";
export type { LoadMoreDetail } from "../internal/virtual.js";
/**
 * An inline list from which the user chooses one or several options.
 *
 * It follows the WAI-ARIA APG "Listbox" pattern. It is content, not a container. It draws no surface, so put it in a
 * `<bk-surface>`, a card or a panel. `<bk-select>` shows the same option rows in its popup.
 *
 * ```html
 * <bk-listbox label="Role" name="role" value="viewer">
 *   <option value="viewer" data-icon="visibility" data-description="Can open and read">Viewer</option>
 *   <option value="editor" data-description="Can change content">Editor</option>
 *   <optgroup label="Admin"><option value="owner" disabled>Owner</option></optgroup>
 * </bk-listbox>
 * ```
 *
 * - **Options** are `<option>`/`<optgroup>` children (read as data) or the `options` property.
 *   `data-icon` adds an icon, `data-description` a second line (`description` in the data);
 *   the list skips disabled options.
 *   `data-meta` adds quiet text at the end of the row (for example the location of an item),
 *   `data-badge` adds a short tag (the kind of an item), `data-status` adds a status dot in that
 *   tone before the label. The dot
 *   only adds colour: say the status in the label or description too.
 * - **Select all**: `select-all` with `multiple` adds a "Select all" row on top. Its check shows
 *   whether all, some (a dash, `aria-checked="mixed"`) or none of the enabled options are chosen.
 *   Space, Enter or a click chooses all or none.
 * - **Long lists**: above 100 options the list renders only the rows in view (fixed row height,
 *   `--bk-listbox-virtual-row-height`) and scrolls inside `--bk-listbox-max-height` (default
 *   --bk-popup-height-md). The group headings are then rows of their own. Each option has its place
 *   in the list (`aria-posinset`/`aria-setsize`). The keyboard can move to every option.
 * - **Custom rows**: `renderOption` draws the label part of each row, `(option, label) => html\`…\``, for example each
 *   font of a font picker in its own face. `label` is the default content. The row still has its
 *   role, id, icon, description, selection mark and keyboard model. Typing still matches the
 *   `label` text. Keep the label text in the result, because the option uses it as its accessible
 *   name. A long list has a fixed row height, so the content must fit.
 * - **Load more**: when the end of the list becomes visible, the list fires a cancelable `loadmore`
 *   (`{ count }`). Set `loading` while you fetch the next options and append them. `loading` shows
 *   a skeleton row at the end, sets `aria-busy` and announces "Loading more…". Cancel the event
 *   when there is nothing more.
 * - **Keyboard** (the focus stays on the list, `aria-activedescendant` marks the option): ↑/↓ move.
 *   Home/End and PageUp/PageDown move to the ends or by a page. Typing moves to a matching option.
 *   Space/Enter select. With `multiple`: Space/Enter toggle. Shift+↑/↓/Home/End/PageUp/PageDown
 *   select the range from the last toggled option (Ctrl/⌘ adds the range to the selection).
 *   Ctrl/⌘+A selects all (a second press: none). Mouse: a click selects (toggles with `multiple`).
 *   Shift+click selects a range.
 * - **Forms**: form-associated like a native `<select size>`: `name`, `value` (or `values` with
 *   `multiple`, submitted as one entry per value), `required`, reset, disabled fieldsets,
 *   `<label for>`. It fires `input` and `change` when the user changes the selection.
 *
 * i18n keys: `options` (list name without label), `selectRequired` (valueMissing message),
 * `selectAll` (`select-all-label` overrides it), `loadingMore`.
 *
 * @keyboard ↑, ↓ - Move the active option.
 * @keyboard Home, End, PageUp, PageDown - Jump to the ends or by a page.
 * @keyboard Any letter - Jump to the next option that starts with the typed text.
 * @keyboard Space, Enter - Select the active option (`multiple`: toggle it).
 * @keyboard Shift + ↑, Shift + ↓ - Extend the selection (`multiple`).
 * @a11y WAI-ARIA APG listbox. The focus stays on the list. `aria-activedescendant` marks the active option. Name it with `label` or `aria-label`.
 * @slot label-end - Content after the label in its row, for example a `<bk-popover-help>`.
 * @tag bk-listbox
 * @slot - `<option>` and `<optgroup>` elements (read as data, not rendered).
 * @slot hint - Rich hint below the control, for example with inline `<code>`. Replaces the `hint` text. The control uses it as its description.
 * @csspart field - Wrapper of label, list and hint.
 * @csspart label - The label.
 * @csspart listbox - The list (role=listbox).
 * @csspart option - Each option (role=option). It has the value of the option in `data-value`.
 * @csspart group - Each group heading.
 * @csspart hint - The hint under the list.
 * @csspart description - The `data-description` line of an option.
 * @csspart loading - The skeleton row at the end while `loading`.
 * @csspart meta - The `data-meta` text at the end of an option.
 * @csspart badge - The `data-badge` tag of an option.
 * @csspart check - The check mark at the end of an option.
 * @csspart error - Error text.
 * @cssprop --bk-listbox-max-height - Height after which the list scrolls (default none).
 * @cssprop --bk-listbox-row-pad - Block padding of the options (default --bk-row-pad).
 * @cssprop --bk-listbox-option-height - Minimum option height (default from `size`: --bk-control-sm, --bk-row-height, --bk-control-lg).
 * @cssprop --bk-listbox-option-padding-inline - Inline padding of the options (default --bk-row-pad-inline).
 * @cssprop --bk-listbox-option-gap - Gap between icon, text and check (default --bk-row-gap).
 * @cssprop --bk-listbox-option-spacing - Space between options (default --bk-row-spacing).
 * @cssprop --bk-listbox-option-radius - Option corner radius (default --bk-row-radius).
 * @cssprop --bk-listbox-option-font-size - Option text size (default from `size`: --bk-type-small, --bk-type-body, --bk-type-lead).
 * @cssprop --bk-listbox-option-icon-color - Option icon colour (default --bk-text-muted).
 * @cssprop --bk-listbox-option-description-color - Colour of the `data-description` line (default --bk-text-muted).
 * @cssprop --bk-listbox-option-meta-color - Colour of the `data-meta` text (default --bk-text-muted).
 * @cssprop --bk-listbox-option-badge-fg - Text colour of the `data-badge` tag (default --bk-text-muted).
 * @cssprop --bk-listbox-option-badge-bg - Background of the `data-badge` tag (default --bk-neutral-soft).
 * @cssprop --bk-listbox-option-status-size - Size of the `data-status` dot (default --bk-space-2).
 * @cssprop --bk-listbox-option-hover-bg - Hovered and keyboard-highlighted option background (default --bk-hover).
 * @cssprop --bk-listbox-option-pressed-bg - Option background while pressed (default --bk-pressed).
 * @cssprop --bk-listbox-option-selected-bg - Selected option background (default --bk-selected).
 * @cssprop --bk-listbox-option-selected-fg - Selected option text and check colour (default --bk-accent-text).
 * @cssprop --bk-listbox-virtual-row-height - Height of every row of a long (virtual) list (default the option height; with descriptions one line more).
 * @cssprop --bk-listbox-select-all-font-weight - Weight of the "Select all" row (default --bk-weight-medium).
 * @cssprop --bk-listbox-loading-width - Width of the skeleton in the loading row (default 60%).
 * @cssprop --bk-listbox-loadmore-distance - How near the end the list fires `loadmore` (default --bk-space-16).
 * @cssprop --bk-listbox-group-color - Group heading colour (default --bk-group-label-color, else --bk-text-muted).
 * @cssprop --bk-group-label-* - Global group heading knobs (transform, tracking, weight, size, colour), see `tokens.ts`.
 * @cssprop --bk-field-* - Shared field tokens (label, hint, error), see `<bk-input-text>`.
 * @fires {Event} input - When the user changes the selection.
 * @fires {Event} change - When the user changes the selection.
 * @fires {CustomEvent<LoadMoreDetail>} loadmore - `CustomEvent<{ count }>` when the end of the list becomes visible. Cancelable. Cancel it when there is nothing more to load.
 */
export declare class BkListbox extends FormControl {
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
        value: {
            noAccessor: boolean;
        };
        values: {
            attribute: boolean;
            noAccessor: boolean;
        };
        multiple: {
            type: BooleanConstructor;
            reflect: boolean;
        };
        options: {
            attribute: boolean;
            hasChanged: (value: unknown, oldValue: unknown) => boolean;
        };
        label: {};
        hint: {};
        error: {};
        size: {
            reflect: boolean;
            useDefault: boolean;
        };
        selectAll: {
            type: BooleanConstructor;
            reflect: boolean;
            attribute: string;
        };
        selectAllLabel: {
            attribute: string;
        };
        loading: {
            type: BooleanConstructor;
            reflect: boolean;
        };
        renderOption: {
            attribute: boolean;
        };
        childOptions: {
            state: boolean;
            hasChanged: (value: unknown, oldValue: unknown) => boolean;
        };
        activeIndex: {
            state: boolean;
        };
        hasFocus: {
            state: boolean;
        };
    };
    /** Allows selecting several options; read them from `values`. */
    multiple: boolean;
    /** Options as data; used when there are no `<option>` children. */
    options: ListboxOption[];
    /** Visible label of the list. Also its accessible name. */
    label: string;
    /** Help text below the list. */
    hint: string;
    /** Marks the field as one that may stay empty: "(optional)" after the label. A `required` field does not show it. */
    optional: boolean;
    /** Error text below the list; also marks it invalid. */
    error: string;
    /** Text size and option height: `sm`, `md` (default), `lg`. */
    size: "sm" | "md" | "lg";
    /** With `multiple`: a "Select all" row on top that chooses all or none of the enabled options. */
    selectAll: boolean;
    /** Text of the "Select all" row (default: i18n `selectAll`). */
    selectAllLabel: string;
    /** The list is loading more options. It shows a skeleton row at the end, sets `aria-busy` and announces the state. */
    loading: boolean;
    /** Draws the label part of each option row, for example each font in its own face: `(option, label) => html\`…\``. See "Custom rows". */
    renderOption: OptionTemplate | undefined;
    private childOptions;
    /** Index in `rows` of the highlighted option, -1 for none. */
    private activeIndex;
    private hasFocus;
    /** Initial selection, restored on form reset. */
    defaultValues: string[];
    private selection;
    /** Where Shift ranges start: the option toggled last. */
    private anchor;
    private readonly key;
    private observer;
    private typeahead;
    private i18n;
    private virtual;
    /** The rows of a virtual list (`optionRows`), set in `willUpdate`. */
    private layout;
    private rowCache?;
    private chosenCache?;
    constructor();
    /** The selected value (the first one with `multiple`), or "". */
    get value(): string;
    set value(v: string);
    /** All selected values, in option order. */
    get values(): string[];
    set values(v: string[]);
    /** The `value` of the option that has the active descendant (the highlighted row while the list has focus), else `undefined`. Read-only. */
    get activeValue(): string | undefined;
    /** All options, from children if present, else from the `options` property. */
    get allOptions(): ListboxOption[];
    /** Index of the (first) selected option, -1 if none. */
    get selectedIndex(): number;
    /** The rows in list order: the "Select all" row (with `select-all` and `multiple`), then the options. */
    private get rows();
    /** The selected values as a set (for the rows of long lists). */
    private get chosen();
    /** All, some or none of the enabled options are selected (the check of "Select all"). */
    private get allState();
    connectedCallback(): void;
    disconnectedCallback(): void;
    static styles: import("lit").CSSResult[];
    protected get control(): HTMLElement | null;
    protected formValue(): string | FormData | null;
    protected resetValue(): void;
    protected restoreValue(state: string): void;
    protected computeValidity(): {
        flags: ValidityStateFlags;
        message: string;
    };
    focus(options?: FocusOptions): void;
    blur(): void;
    protected willUpdate(changed: PropertyValues): void;
    protected updated(changed: PropertyValues): void;
    private isSelected;
    /** The content of a label: the app's `renderOption`, or none (the label text). */
    private get optionLabel();
    private commit;
    private choose;
    private toggle;
    /** Selects all enabled options, or none when all are selected. Disabled options do not change. */
    private toggleAll;
    /** Selects the enabled options between the anchor and `to`; With `add`, the current selection stays. */
    private selectRange;
    private pick;
    private onFocus;
    private onKeydown;
    private findTyped;
    private onLabelClick;
    render(): import("lit-html").TemplateResult<1>;
}
declare global {
    interface HTMLElementTagNameMap {
        "bk-listbox": BkListbox;
    }
}
//# sourceMappingURL=bk-listbox.d.ts.map