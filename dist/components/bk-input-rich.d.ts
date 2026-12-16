import { type PropertyValues } from "lit";
import { FormControl } from "../internal/form-control.js";
import "./bk-button.js";
import "./bk-divider.js";
import "./bk-input-text.js";
import "./bk-select.js";
import "./bk-toolbar.js";
import "../icons/set/code.js";
import "../icons/set/format-bold.js";
import "../icons/set/format-italic.js";
import "../icons/set/format-list-bulleted.js";
import "../icons/set/format-list-numbered.js";
import "../icons/set/format-quote.js";
import "../icons/set/link.js";
import "#bk/i18n/parts/en/components/bk-input-rich.js";
import "#bk/i18n/parts/de/components/bk-input-rich.js";
import "#bk/i18n/parts/load/components/bk-input-rich.js";
export { isSafeHref, normalizeHref, sanitizeRichText } from "../internal/rich-text.js";
export { markdownToRichHtml, richHtmlToMarkdown } from "../internal/markdown.js";
/** The formats of `bk-input-rich`: the values of `data-command` and of `execCommand()`. */
export type RichCommand = "bold" | "italic" | "code" | "link" | "p" | "h2" | "h3" | "quote" | "ul" | "ol";
/** The values of the block type select: a paragraph or a heading. */
export type RichBlock = "p" | "h2" | "h3";
/**
 * A light editor for formatted text: a description, a comment, a note, release notes. The user
 * formats the text with a toolbar, with the shortcuts or with Markdown at the start of a line.
 *
 * ```html
 * <bk-input-rich name="description" label="Description"></bk-input-rich>
 * ```
 *
 * - **Formats**: bold, italic, inline code, links, headings 2 and 3, quotes, bulleted and numbered
 *   lists. Nothing else: no colours, fonts, sizes, tables or images.
 * - **Value**: `value` is HTML with only these formats (`p`, `h2`, `h3`, `ul`, `ol`, `li`,
 *   `blockquote`, `strong`, `em`, `code`, `a href`, `br`). The component cleans every value: the
 *   value that the app sets, the text that the user pastes or drops, and the text that it reads
 *   back. Links can only use `http`, `https`, `mailto`, `tel` and relative addresses. Text without
 *   content gives an empty value (""). Show the value with `bk-prose`: the editor uses the same
 *   styles, so the
 *   text looks the same.
 * - **Form**: the component is form-associated. `name`, `required`, reset, disabled fieldsets
 *   and state restore work as on a `<textarea>`. It fires `input` on each edit and `change` when
 *   the focus leaves the field after a change.
 * - **Toolbar**: the built-in toolbar is a `bk-toolbar`. A select sets the type of the block
 *   (paragraph, heading 2, heading 3), and toggle buttons set the other formats. Replace it in the
 *   `toolbar` slot. Any element with `data-command="bold"` (and the other values of `RichCommand`)
 *   runs the command on a click. The component sets `pressed` on it while the format is active at
 *   the caret. A `bk-select` with `data-command="block"` and the options `p`, `h2` and `h3` is the
 *   block type select. The component sets its `value` and keeps its `input` and `change` events
 *   inside. Leave out the commands that the app does not need.
 * - **Links**: the link command opens a row in the field for the address. `example.com` becomes
 *   `https://example.com`, an e-mail address becomes `mailto:`. Escape closes the row.
 * - **Markdown**: at the start of a paragraph, `## ` and `### ` make a heading, `- ` or `* ` a
 *   bulleted list, `1. ` a numbered list and `> ` a quote.
 * - **Markdown as the value**: with `format="markdown"`, `value`, the form value and a value
 *   that the app sets are Markdown. The field shows the text formatted and writes Markdown back
 *   (`**bold**`, `*italic*`, `` `code` ``, `[text](href)`, `##`, `-`, `1.`, `>`). The field shows
 *   syntax that it does not know, and HTML in the Markdown, as text. A value that the app sets
 *   stays as it is until the user edits the text. `markdownToRichHtml` turns the Markdown into
 *   HTML for `bk-prose` (`prose.parse = markdownToRichHtml`).
 * - **Length**: `maxlength` limits the number of characters of the text (without the markup). The
 *   field does not stop the user. The text can grow over the limit. The field is then invalid
 *   (`validity.tooLong`) and the counter turns red. `counter` shows `12 / 80` below the box, at the
 *   end, or only the count without `maxlength`. The counter
 *   turns to the warning colour from 90 % of `maxlength`. Screen readers read the count in the
 *   description and announce "N characters left" once at 90 % and once at the limit.
 * - The browser has the undo history: Ctrl+Z (⌘+Z) undoes a format too.
 *
 * ```html
 * <bk-input-rich label="Comment">
 *   <bk-toolbar slot="toolbar" label="Formatting">
 *     <bk-button variant="ghost" size="sm" icon="format-bold" label="Bold" data-command="bold"></bk-button>
 *     <bk-button variant="ghost" size="sm" icon="link" label="Link" data-command="link"></bk-button>
 *   </bk-toolbar>
 * </bk-input-rich>
 * ```
 *
 * @slot toolbar - Replaces the built-in toolbar. Elements with `data-command` run a command.
 * @slot label-end - Content after the label in its row, for example a `<bk-popover-help>`.
 * @slot hint - Rich hint below the control, for example with inline `<code>`. Replaces the `hint` text. The control uses it as its description.
 * @csspart field - Wrapper of label, box and hint.
 * @csspart label - The `<label>`.
 * @csspart box - The bordered box around the toolbar and the text.
 * @csspart toolbar - The row of the toolbar.
 * @csspart link - The row for the address of a link.
 * @csspart editor - The editable text.
 * @csspart placeholder - The placeholder text.
 * @csspart counter - The character counter of `counter`.
 * @csspart hint - Hint text.
 * @csspart error - Error text.
 * @cssprop --bk-input-rich-font-size - Text size (default from `size`: --bk-type-small, --bk-type-body, --bk-type-lead).
 * @cssprop --bk-input-rich-min-height - Lowest height of the text (default 4 lines).
 * @cssprop --bk-input-rich-max-height - Highest height of the text before it scrolls (default none).
 * @cssprop --bk-input-rich-padding-block - Space above and below the text (default --bk-space-2).
 * @cssprop --bk-input-rich-padding-inline - Space at the sides of the text (default --bk-field-padding-md, else --bk-space-3).
 * @cssprop --bk-input-rich-toolbar-padding - Space around the toolbar (default --bk-field-button-inset, else --bk-space-1).
 * @cssprop --bk-input-rich-toolbar-bg - Background of the toolbar row (default transparent).
 * @cssprop --bk-input-rich-divider - The line under the toolbar and the link row (default --bk-line).
 * @cssprop --bk-input-rich-counter-color - Colour of the character counter (default --bk-input-counter-color, else --bk-text-muted).
 * @cssprop --bk-input-rich-counter-warning-color - Colour of the counter from 90 % of `maxlength` (default --bk-input-counter-warning-color, else --bk-warning-text).
 * @cssprop --bk-input-rich-counter-limit-color - Colour of the counter at or over `maxlength` (default --bk-input-counter-limit-color, else --bk-danger-text).
 * @cssprop --bk-prose-* - The look of the text (see `bk-prose`).
 * @cssprop --bk-field-* - Shared field tokens: bg, fg, border, border-hover, border-focus, focus-ring, radius, border-width, placeholder, disabled-bg, label-*, hint-color, error-color.
 * @fires {InputEvent} input - On every edit.
 * @fires {Event} change - When the focus leaves the field after a change.
 *
 * @keyboard Ctrl+B - Bold (⌘+B on Apple devices).
 * @keyboard Ctrl+I - Italic (⌘+I on Apple devices).
 * @keyboard Ctrl+K - Open the row for the address of a link (⌘+K on Apple devices).
 * @keyboard Ctrl+Shift+7 - Numbered list (⌘+Shift+7 on Apple devices).
 * @keyboard Ctrl+Shift+8 - Bulleted list (⌘+Shift+8 on Apple devices).
 * @keyboard Escape - Close the row for the address of a link.
 * @a11y The text is a `textbox` with `aria-multiline`, named by the label. The toolbar is a WAI-ARIA toolbar (one Tab stop) of toggle buttons with `aria-pressed`. Tab moves the focus out of the text. It does not indent.
 * @tag bk-input-rich
 */
export declare class BkInputRich extends FormControl {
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
        value: {};
        label: {};
        hint: {};
        error: {};
        optional: {
            type: BooleanConstructor;
            reflect: boolean;
        };
        placeholder: {};
        readonly: {
            type: BooleanConstructor;
            reflect: boolean;
        };
        size: {
            reflect: boolean;
            useDefault: boolean;
        };
        format: {
            reflect: boolean;
            useDefault: boolean;
        };
        maxlength: {
            type: NumberConstructor;
        };
        counter: {
            type: BooleanConstructor;
            reflect: boolean;
        };
        toolbarLabel: {
            attribute: string;
        };
        active: {
            state: boolean;
        };
        linking: {
            state: boolean;
        };
        linkHref: {
            state: boolean;
        };
        linkError: {
            state: boolean;
        };
    };
    /** The text: clean HTML, or Markdown with `format="markdown"` (see the class description). */
    value: string;
    /** The format of `value` and of the form value: `html` (default) or `markdown`. */
    format: "html" | "markdown";
    /** The most characters of the text (without the markup). A longer text is invalid (`tooLong`). */
    maxlength: number | undefined;
    /** Shows the character count below the box (`12 / 80` with `maxlength`). */
    counter: boolean;
    /** Visible label of the field. Also its accessible name. */
    label: string;
    /** Help text below the box. */
    hint: string;
    /** Error text below the box; also marks the field invalid. */
    error: string;
    /** Marks the field as one that may stay empty: "(optional)" after the label. */
    optional: boolean;
    /** Hint text that shows while the field is empty. */
    placeholder: string | undefined;
    /** The user cannot change the text, but can still focus and select it. */
    readonly: boolean;
    /** Text size and the size of the toolbar: `sm`, `md` (default), `lg`. */
    size: "sm" | "md" | "lg";
    /** Accessible name of the built-in toolbar (default: i18n `richTextToolbar`). */
    toolbarLabel: string | undefined;
    /** The commands that are active at the caret. */
    private active;
    /** The row for the address of a link is open. */
    private linking;
    private linkHref;
    private linkError;
    /** Initial value, restored on form reset. Defaults to the `value` attribute. */
    defaultValue: string;
    private i18n;
    /** The value in the editor. A new `value` that is different from it goes into the editor. */
    private shown;
    /** The selection in the editor. The component saves it while the focus is in the toolbar or in the link row. */
    private saved;
    /** The value when the focus entered the field. `change` fires when the focus leaves and the value is different. */
    private focusValue;
    private focused;
    private textLength;
    private counterState;
    constructor();
    protected createRenderRoot(): DocumentFragment | HTMLElement;
    static styles: import("lit").CSSResult[];
    /** The editable element. */
    private get editor();
    protected get control(): HTMLElement | null;
    protected formValue(): string;
    protected resetValue(): void;
    protected restoreValue(state: string): void;
    protected computeValidity(): {
        flags: ValidityStateFlags;
        message: string;
    };
    /** The number of characters of the text, without the markup. */
    get length(): number;
    private get editable();
    connectedCallback(): void;
    disconnectedCallback(): void;
    /** Focuses the text. */
    focus(options?: FocusOptions): void;
    blur(): void;
    protected willUpdate(changed: PropertyValues): void;
    protected updated(changed: PropertyValues): void;
    /** Sets `pressed` on the elements with `data-command` in a toolbar of the app. */
    private syncSlottedToolbar;
    /** The characters of a value, without the markup. */
    private measure;
    /** Reads the clean text from the editor. */
    private readValue;
    /** The selection in the editor, or null. Chromium has one selection for each shadow root. Safari and Firefox read the selection through the document. */
    private currentRange;
    /** Moves the focus into the editor and restores the saved selection. */
    private restoreSelection;
    private onSelectionchange;
    /** The commands that are active at the start of the selection. */
    private syncActive;
    /** The nearest element `tag` around the start of the selection, inside the editor. */
    private around;
    /** The block type at the caret: a heading, else a paragraph. */
    get block(): RichBlock;
    /** The command is active at the caret (like the native `queryCommandState`). */
    queryCommandState(command: RichCommand): boolean;
    /**
     * Runs a format command at the selection, like the native `execCommand`. A second run of a toggle
     * turns the format off. `link` uses the address as `value`. An empty string removes the link. No
     * value opens the row for the address. Returns false when the field cannot change.
     */
    execCommand(command: RichCommand, value?: string): boolean;
    /** Selects the content of an element in the editor. */
    private select;
    private openLink;
    private closeLink;
    private onLinkSubmit;
    private onLinkRemove;
    private onLinkKeydown;
    /** The fields of the link row are not the value of this field. Their events stay inside. */
    private stopEvent;
    /** A command element (built-in or slotted) leaves the focus and the selection in the text. */
    private commandOf;
    /** The element of the block type select (built-in or slotted) that an event comes from. */
    private blockSelectOf;
    /** The block type select is part of the field: its events stay inside, and its `change` formats the block. */
    private onBlockEvent;
    private onCommandPointerdown;
    private onCommandClick;
    private onFocusin;
    private onFocusout;
    private onInput;
    /** Markdown at the start of a paragraph: `## ` → heading, `- ` → list, `> ` → quote. */
    private inputRule;
    /** Removes what a drop adds: attributes other than `href`, media and scripts. */
    private tidy;
    private onPaste;
    private onKeydown;
    /** A click on the label focuses the text, as on a native field. */
    private onLabelClick;
    private renderToolbar;
    private renderLink;
    render(): import("lit-html").TemplateResult<1>;
}
declare global {
    interface HTMLElementTagNameMap {
        "bk-input-rich": BkInputRich;
    }
}
//# sourceMappingURL=bk-input-rich.d.ts.map