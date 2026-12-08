import { css, html, isServer, nothing, type PropertyValues } from "lit";
import { ifDefined } from "lit/directives/if-defined.js";
import { LocalizeController, type MessageKey } from "../i18n.js";
import { define } from "../internal/define.js";
import { CounterState } from "../internal/counter.js";
import { emit } from "../internal/events.js";
import { describedBy, fieldTemplate } from "../internal/field.js";
import { FormControl } from "../internal/form-control.js";
import { proseStyles } from "../internal/prose.js";
import { markdownToRichHtml, richHtmlToMarkdown } from "../internal/markdown.js";
import { escapeHtml, normalizeHref, sanitizeRichText, textToRichHtml } from "../internal/rich-text.js";
import { base, controlBox, fieldStyles } from "../internal/styles.js";
import "./bk-button.js";
import "./bk-divider.js";
import "./bk-input-text.js";
import "./bk-select.js";
import "./bk-toolbar.js";
// icons: the core icons that this module draws (scripts/icon-imports.mjs, `make icons`)
import "../icons/set/code.js";
import "../icons/set/format-bold.js";
import "../icons/set/format-italic.js";
import "../icons/set/format-list-bulleted.js";
import "../icons/set/format-list-numbered.js";
import "../icons/set/format-quote.js";
import "../icons/set/link.js";
// end of icons
// texts: the texts that this module uses (scripts/text-parts.mjs, `make texts`)
import "#bk/i18n/parts/en/components/bk-input-rich.js";
import "#bk/i18n/parts/de/components/bk-input-rich.js";
import "#bk/i18n/parts/load/components/bk-input-rich.js";
// end of texts

export { isSafeHref, normalizeHref, sanitizeRichText } from "../internal/rich-text.js";
export { markdownToRichHtml, richHtmlToMarkdown } from "../internal/markdown.js";

/** The formats of `bk-input-rich`: the values of `data-command` and of `execCommand()`. */
export type RichCommand = "bold" | "italic" | "code" | "link" | "p" | "h2" | "h3" | "quote" | "ul" | "ol";

/** The values of the block type select: a paragraph or a heading. */
export type RichBlock = "p" | "h2" | "h3";

const COMMANDS = new Set<string>(["bold", "italic", "code", "link", "p", "h2", "h3", "quote", "ul", "ol"]);
const BLOCKS = new Set<string>(["p", "h2", "h3"]);

/** The buttons of the built-in toolbar, in groups. */
const TOOLBAR: { command: RichCommand; icon: string; label: MessageKey }[][] = [
  [
    { command: "bold", icon: "format-bold", label: "richTextBold" },
    { command: "italic", icon: "format-italic", label: "richTextItalic" },
    { command: "code", icon: "code", label: "richTextCode" },
    { command: "link", icon: "link", label: "richTextLink" },
  ],
  [
    { command: "quote", icon: "format-quote", label: "richTextQuote" },
    { command: "ul", icon: "format-list-bulleted", label: "richTextBulletedList" },
    { command: "ol", icon: "format-list-numbered", label: "richTextNumberedList" },
  ],
];

/** The tags that make a command active at the caret. */
const ACTIVE_TAGS: Record<string, RichCommand> = {
  strong: "bold", b: "bold", em: "italic", i: "italic", code: "code", a: "link", h2: "h2", h3: "h3", blockquote: "quote",
};

/** Markdown at the start of a block, typed with the space after it. */
const INPUT_RULES: [RegExp, RichCommand][] = [
  [/^##$/, "h2"], [/^###$/, "h3"], [/^[-*]$/, "ul"], [/^1[.)]$/, "ol"], [/^>$/, "quote"],
];

const isMac = typeof navigator !== "undefined" && /Mac|iPhone|iPad/.test(navigator.platform);

type ShadowWithSelection = ShadowRoot & { getSelection?: () => Selection | null };
type SelectionWithComposed = Selection & { getComposedRanges?: (o: { shadowRoots: ShadowRoot[] }) => StaticRange[] };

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
export class BkInputRich extends FormControl {
  static properties = {
    ...FormControl.properties,
    value: {},
    label: {},
    hint: {},
    error: {},
    optional: { type: Boolean, reflect: true },
    placeholder: {},
    readonly: { type: Boolean, reflect: true },
    size: { reflect: true, useDefault: true },
    format: { reflect: true, useDefault: true },
    maxlength: { type: Number },
    counter: { type: Boolean, reflect: true },
    toolbarLabel: { attribute: "toolbar-label" },
    active: { state: true },
    linking: { state: true },
    linkHref: { state: true },
    linkError: { state: true },
  };

  /** The text: clean HTML, or Markdown with `format="markdown"` (see the class description). */
  declare value: string;
  /** The format of `value` and of the form value: `html` (default) or `markdown`. */
  declare format: "html" | "markdown";
  /** The most characters of the text (without the markup). A longer text is invalid (`tooLong`). */
  declare maxlength: number | undefined;
  /** Shows the character count below the box (`12 / 80` with `maxlength`). */
  declare counter: boolean;
  /** Visible label of the field. Also its accessible name. */
  declare label: string;
  /** Help text below the box. */
  declare hint: string;
  /** Error text below the box; also marks the field invalid. */
  declare error: string;
  /** Marks the field as one that may stay empty: "(optional)" after the label. */
  declare optional: boolean;
  /** Hint text that shows while the field is empty. */
  declare placeholder: string | undefined;
  /** The user cannot change the text, but can still focus and select it. */
  declare readonly: boolean;
  /** Text size and the size of the toolbar: `sm`, `md` (default), `lg`. */
  declare size: "sm" | "md" | "lg";
  /** Accessible name of the built-in toolbar (default: i18n `richTextToolbar`). */
  declare toolbarLabel: string | undefined;
  /** The commands that are active at the caret. */
  private declare active: ReadonlySet<RichCommand>;
  /** The row for the address of a link is open. */
  private declare linking: boolean;
  private declare linkHref: string;
  private declare linkError: string;

  /** Initial value, restored on form reset. Defaults to the `value` attribute. */
  defaultValue = "";

  private i18n = new LocalizeController(this);
  /** The value in the editor. A new `value` that is different from it goes into the editor. */
  private shown: string | undefined;
  /** The selection in the editor. The component saves it while the focus is in the toolbar or in the link row. */
  private saved: Range | null = null;
  /** The value when the focus entered the field. `change` fires when the focus leaves and the value is different. */
  private focusValue = "";
  private focused = false;
  private textLength = 0;
  private counterState = new CounterState();

  constructor() {
    super();
    this.value = "";
    this.label = "";
    this.hint = "";
    this.error = "";
    this.optional = false;
    this.readonly = false;
    this.counter = false;
    this.size = "md";
    this.format = "html";
    this.active = new Set();
    this.linking = false;
    this.linkHref = "";
    this.linkError = "";
    this.addEventListener("focusin", this.onFocusin);
    this.addEventListener("focusout", this.onFocusout);
    this.addEventListener("pointerdown", this.onCommandPointerdown);
    this.addEventListener("click", this.onCommandClick);
    this.addEventListener("input", this.onBlockEvent);
  }

  protected createRenderRoot() {
    const root = super.createRenderRoot();
    // The `change` of the block type select stays in the shadow root (a `change` does not cross it).
    root.addEventListener("change", this.onBlockEvent);
    return root;
  }

  static styles = [base, fieldStyles, controlBox, proseStyles, css`
    .foot-end { color: var(--bk-input-rich-counter-color, var(--bk-input-counter-color, var(--bk-field-hint-color, var(--bk-text-muted)))); font-variant-numeric: tabular-nums; }
    .foot-end .warn { color: var(--bk-input-rich-counter-warning-color, var(--bk-input-counter-warning-color, var(--bk-warning-text))); }
    .foot-end .limit { color: var(--bk-input-rich-counter-limit-color, var(--bk-input-counter-limit-color, var(--bk-danger-text))); }
    :host {
      display: block;
      --_bk-input-rich-fs: var(--bk-input-rich-font-size, var(--bk-type-body));
      --_bk-input-rich-pad-inline: var(--bk-input-rich-padding-inline, var(--bk-field-padding-md, var(--bk-space-3)));
    }
    :host([size="sm"]) {
      --_bk-input-rich-fs: var(--bk-input-rich-font-size, var(--bk-type-small));
      --_bk-input-rich-pad-inline: var(--bk-input-rich-padding-inline, var(--bk-field-padding-sm, var(--bk-space-2)));
    }
    :host([size="lg"]) {
      --_bk-input-rich-fs: var(--bk-input-rich-font-size, var(--bk-type-lead));
      --_bk-input-rich-pad-inline: var(--bk-input-rich-padding-inline, var(--bk-field-padding-lg, var(--bk-space-4)));
    }
    /* The box holds rows: the toolbar, the link row and the text. Its corners stay at most large, as on a text area. */
    .box, :host([size]) .box {
      flex-direction: column; align-items: stretch; gap: 0; padding: 0; overflow: hidden;
      border-radius: var(--bk-field-multiline-radius, min(var(--bk-field-radius, var(--bk-radius-control, var(--bk-radius-md))), var(--bk-radius-lg)));
    }
    /* Focus shows once: a focused button in the toolbar or the link row rings itself, the box stays calm. */
    :host([data-tool-focus]) .box {
      border-color: var(--bk-field-border, var(--bk-line-strong)); box-shadow: var(--bk-field-shadow, var(--bk-shadow-control));
    }
    .toolbar, .link {
      padding: var(--bk-input-rich-toolbar-padding, var(--bk-field-button-inset, var(--bk-space-1)));
      border-block-end: var(--bk-border-width) solid var(--bk-input-rich-divider, var(--bk-line));
      background: var(--bk-input-rich-toolbar-bg, transparent);
    }
    .link { padding-inline-start: var(--_bk-input-rich-pad-inline); }
    .link form { display: flex; align-items: flex-start; gap: var(--bk-space-inline); }
    .link bk-input-text { flex: 1; min-width: 0; }
    .area { position: relative; display: grid; }
    .content, .placeholder {
      grid-area: 1 / 1; padding: var(--bk-input-rich-padding-block, var(--bk-space-2)) var(--_bk-input-rich-pad-inline);
      font-size: max(var(--_bk-input-rich-fs), var(--bk-field-font-min, 0px)); line-height: var(--bk-line-height-body);
    }
    .content {
      min-height: var(--bk-input-rich-min-height, calc(4lh + 2 * var(--bk-input-rich-padding-block, var(--bk-space-2))));
      max-height: var(--bk-input-rich-max-height, none); overflow-y: auto;
      outline: none; white-space: pre-wrap; cursor: text;
    }
    /* Chromium makes a div for a new line: it looks like a paragraph. */
    .content > div { margin: 0 0 var(--_bk-prose-gap); }
    .content a { cursor: text; }
    .placeholder { color: var(--bk-field-placeholder, var(--bk-text-faint)); pointer-events: none; user-select: none; }
    :host([disabled]) .content { cursor: not-allowed; }
    @media (forced-colors: active) { .toolbar, .link { border-color: CanvasText; } }
  `];

  /** The editable element. */
  private get editor() {
    return this.renderRoot?.querySelector<HTMLElement>(".content") ?? null;
  }

  protected get control() {
    return this.editor;
  }

  protected formValue() {
    return this.value;
  }

  protected resetValue() {
    this.value = this.defaultValue;
    this.linking = false;
  }

  protected restoreValue(state: string) {
    this.value = state;
  }

  protected computeValidity() {
    if (this.required && !this.value) return { flags: { valueMissing: true } as ValidityStateFlags, message: this.i18n.t("richTextRequired") };
    if (this.maxlength !== undefined && this.maxlength >= 0 && this.length > this.maxlength) {
      return { flags: { tooLong: true } as ValidityStateFlags, message: this.i18n.t("richTextTooLong", { max: this.maxlength }) };
    }
    return { flags: {}, message: "" };
  }

  /** The number of characters of the text, without the markup. */
  get length() {
    return this.textLength;
  }

  private get editable() {
    return !this.isDisabled && !this.readonly;
  }

  connectedCallback() {
    super.connectedCallback();
    if (!this.defaultValue) this.defaultValue = this.getAttribute("value") ?? "";
    document.addEventListener("selectionchange", this.onSelectionchange);
  }

  disconnectedCallback() {
    super.disconnectedCallback();
    document.removeEventListener("selectionchange", this.onSelectionchange);
  }

  /** Focuses the text. */
  focus(options?: FocusOptions) {
    this.editor?.focus(options);
  }

  blur() {
    this.editor?.blur();
  }

  protected willUpdate(changed: PropertyValues) {
    super.willUpdate(changed);
    // The length is read before the check of the value: a value that the app sets counts at once.
    if (changed.has("value") || changed.has("format") || !this.hasUpdated) this.textLength = this.measure(this.value ?? "");
    if (this.counter) this.counterState.update(this.i18n, this.textLength, this.maxlength, this.hasUpdated);
    // The value in the other format: the editor shows it again.
    if (changed.has("format") && this.hasUpdated) this.shown = undefined;
    // A value of HTML from the app is cleaned once; the editor shows it in updated().
    if ((changed.has("value") || changed.has("format")) && this.value !== this.shown && this.format !== "markdown" && !isServer) {
      const clean = sanitizeRichText(this.value ?? "");
      if (clean !== this.value) this.value = clean;
    }
  }

  protected updated(changed: PropertyValues) {
    super.updated(changed);
    const editor = this.editor;
    if (editor && this.value !== this.shown) {
      editor.innerHTML = this.format === "markdown" ? sanitizeRichText(markdownToRichHtml(this.value ?? "")) : this.value;
      this.shown = this.value;
    }
    this.syncSlottedToolbar();
  }

  /** Sets `pressed` on the elements with `data-command` in a toolbar of the app. */
  private syncSlottedToolbar() {
    for (const el of this.querySelectorAll<HTMLElement & { value: string }>("[slot='toolbar'][data-command='block'], [slot='toolbar'] [data-command='block']")) {
      if (el.value !== this.block) el.value = this.block;
    }
    for (const el of this.querySelectorAll<HTMLElement & { pressed?: boolean; disabled?: boolean }>("[slot='toolbar'][data-command], [slot='toolbar'] [data-command]")) {
      const cmd = el.dataset.command as RichCommand;
      if (!COMMANDS.has(cmd)) continue;
      const on = this.active.has(cmd);
      if ("pressed" in el) el.pressed = on;
      else el.setAttribute("aria-pressed", String(on));
    }
  }

  /** The characters of a value, without the markup. */
  private measure(value: string) {
    const html = this.format === "markdown" ? markdownToRichHtml(value) : value;
    if (isServer) return html.replace(/<[^>]*>/g, "").length;
    const holder = document.createElement("template");
    holder.innerHTML = sanitizeRichText(html);
    return (holder.content.textContent ?? "").length;
  }

  /** Reads the clean text from the editor. */
  private readValue() {
    const editor = this.editor;
    if (!editor) return;
    const clean = sanitizeRichText(editor.innerHTML);
    const value = this.format === "markdown" ? richHtmlToMarkdown(clean) : clean;
    this.shown = value;
    this.value = value;
  }

  // Selection

  /** The selection in the editor, or null. Chromium has one selection for each shadow root. Safari and Firefox read the selection through the document. */
  private currentRange(): Range | null {
    const editor = this.editor;
    if (!editor) return null;
    const root = this.shadowRoot as ShadowWithSelection;
    let range: Range | null = null;
    const own = root.getSelection?.();
    if (own && own.rangeCount) range = own.getRangeAt(0);
    else {
      const sel = document.getSelection() as SelectionWithComposed | null;
      if (sel?.getComposedRanges) {
        const [r] = sel.getComposedRanges({ shadowRoots: [root] });
        if (r) {
          range = document.createRange();
          range.setStart(r.startContainer, r.startOffset);
          range.setEnd(r.endContainer, r.endOffset);
        }
      } else if (sel?.rangeCount) range = sel.getRangeAt(0);
    }
    return range && editor.contains(range.commonAncestorContainer) ? range : null;
  }

  /** Moves the focus into the editor and restores the saved selection. */
  private restoreSelection() {
    const editor = this.editor;
    if (!editor) return;
    if (!this.focused || this.shadowRoot!.activeElement !== editor) editor.focus({ preventScroll: true });
    const r = this.saved;
    if (!r || !editor.contains(r.commonAncestorContainer)) return;
    const sel = (this.shadowRoot as ShadowWithSelection).getSelection?.() ?? document.getSelection();
    sel?.setBaseAndExtent(r.startContainer, r.startOffset, r.endContainer, r.endOffset);
  }

  private onSelectionchange = () => {
    if (!this.focused) return;
    const range = this.currentRange();
    if (!range) return;
    this.saved = range.cloneRange();
    this.syncActive(range);
  };

  /** The commands that are active at the start of the selection. */
  private syncActive(range: Range | null = this.saved) {
    const editor = this.editor;
    const next = new Set<RichCommand>();
    for (let n: Node | null = range?.startContainer ?? null; n && n !== editor; n = n.parentNode) {
      if (n.nodeType !== 1) continue;
      const tag = (n as Element).localName;
      const cmd = ACTIVE_TAGS[tag];
      if (cmd) next.add(cmd);
      if ((tag === "ul" || tag === "ol") && !next.has("ul") && !next.has("ol")) next.add(tag);
    }
    const same = next.size === this.active.size && [...next].every((c) => this.active.has(c));
    if (!same) this.active = next;
  }

  /** The nearest element `tag` around the start of the selection, inside the editor. */
  private around(tag: string, range: Range | null = this.saved): Element | null {
    const editor = this.editor;
    for (let n: Node | null = range?.startContainer ?? null; n && n !== editor; n = n.parentNode) {
      if (n.nodeType === 1 && (n as Element).localName === tag) return n as Element;
    }
    return null;
  }

  // Commands

  /** The block type at the caret: a heading, else a paragraph. */
  get block(): RichBlock {
    return this.active.has("h2") ? "h2" : this.active.has("h3") ? "h3" : "p";
  }

  /** The command is active at the caret (like the native `queryCommandState`). */
  queryCommandState(command: RichCommand): boolean {
    return this.active.has(command);
  }

  /**
   * Runs a format command at the selection, like the native `execCommand`. A second run of a toggle
   * turns the format off. `link` uses the address as `value`. An empty string removes the link. No
   * value opens the row for the address. Returns false when the field cannot change.
   */
  execCommand(command: RichCommand, value?: string): boolean {
    if (!this.editable || !this.editor) return false;
    if (command === "link" && value === undefined) {
      this.openLink();
      return true;
    }
    this.restoreSelection();
    const range = this.currentRange();
    const exec = (name: string, arg?: string) => document.execCommand(name, false, arg);
    const on = this.queryCommandState(command);
    switch (command) {
      case "bold":
      case "italic":
        exec(command);
        break;
      case "ul":
        exec("insertUnorderedList");
        break;
      case "ol":
        exec("insertOrderedList");
        break;
      case "p":
        exec("formatBlock", "p");
        break;
      case "h2":
      case "h3":
        exec("formatBlock", on ? "p" : command);
        break;
      case "quote":
        if (on) exec("outdent");
        else exec("formatBlock", "blockquote");
        break;
      case "code": {
        const code = this.around("code", range);
        if (code) {
          this.select(code);
          exec("insertText", code.textContent ?? "");
        } else if (range && !range.collapsed) exec("insertHTML", `<code>${escapeHtml(range.toString())}</code>`);
        break;
      }
      case "link": {
        const href = value ? normalizeHref(value) : "";
        const link = this.around("a", range);
        if (link && range?.collapsed) this.select(link);
        if (!href) exec("unlink");
        else if (!link && range?.collapsed) exec("insertHTML", `<a href="${escapeHtml(href)}">${escapeHtml(value!.trim())}</a>`);
        else exec("createLink", href);
        break;
      }
    }
    this.readValue();
    this.onSelectionchange();
    return true;
  }

  /** Selects the content of an element in the editor. */
  private select(el: Element) {
    const sel = (this.shadowRoot as ShadowWithSelection).getSelection?.() ?? document.getSelection();
    sel?.setBaseAndExtent(el, 0, el, el.childNodes.length);
  }

  // Link row

  private openLink() {
    if (!this.editable) return;
    const link = this.around("a");
    this.linkHref = link?.getAttribute("href") ?? "";
    this.linkError = "";
    this.linking = true;
    this.updateComplete.then(() => {
      const input = this.renderRoot.querySelector<HTMLElement & { select(): void }>(".link bk-input-text");
      input?.focus();
      input?.select();
    });
  }

  private closeLink() {
    this.linking = false;
    this.restoreSelection();
  }

  private onLinkSubmit(e: SubmitEvent) {
    e.preventDefault();
    const input = this.renderRoot.querySelector<HTMLElement & { value: string }>(".link bk-input-text")!;
    const text = input.value.trim();
    const href = normalizeHref(text);
    if (text && !href) {
      this.linkError = this.i18n.t("richTextLinkInvalid");
      return;
    }
    this.linking = false;
    this.execCommand("link", href ? text : "");
  }

  private onLinkRemove() {
    this.linking = false;
    this.execCommand("link", "");
  }

  private onLinkKeydown(e: KeyboardEvent) {
    if (e.key !== "Escape" || e.defaultPrevented) return;
    e.preventDefault();
    e.stopPropagation();
    this.closeLink();
  }

  /** The fields of the link row are not the value of this field. Their events stay inside. */
  private stopEvent(e: Event) {
    e.stopPropagation();
  }

  // Events

  /** A command element (built-in or slotted) leaves the focus and the selection in the text. */
  private commandOf(e: Event): RichCommand | null {
    for (const n of e.composedPath()) {
      if (n === this) return null;
      if (n instanceof HTMLElement && n.dataset.command && COMMANDS.has(n.dataset.command)) {
        if ((n as HTMLElement & { disabled?: boolean }).disabled) return null;
        return n.dataset.command as RichCommand;
      }
    }
    return null;
  }

  /** The element of the block type select (built-in or slotted) that an event comes from. */
  private blockSelectOf(e: Event): (HTMLElement & { value: string }) | null {
    for (const n of e.composedPath()) {
      if (n === this) return null;
      if (n instanceof HTMLElement && n.dataset.command === "block") return n as HTMLElement & { value: string };
    }
    return null;
  }

  /** The block type select is part of the field: its events stay inside, and its `change` formats the block. */
  private onBlockEvent = (e: Event) => {
    const select = this.blockSelectOf(e);
    if (!select) return;
    e.stopImmediatePropagation();
    if (e.type !== "change" || !BLOCKS.has(select.value)) return;
    this.execCommand(select.value as RichBlock);
    // The select gives the focus back to itself when its list closes: the caret goes back into the text after that.
    setTimeout(() => this.restoreSelection());
  };

  private onCommandPointerdown = (e: PointerEvent) => {
    if (this.commandOf(e)) e.preventDefault();
  };

  private onCommandClick = (e: MouseEvent) => {
    const cmd = this.commandOf(e);
    if (cmd) this.execCommand(cmd);
  };

  private onFocusin = (e: FocusEvent) => {
    const editor = this.editor;
    const from = e.relatedTarget as Node | null;
    if (!from || !(this.contains(from) || this.shadowRoot!.contains(from))) this.focusValue = this.value;
    const inEditor = e.composedPath()[0] === editor;
    this.focused = inEditor;
    this.toggleAttribute("data-tool-focus", !inEditor);
    if (inEditor && editor && this.editable && !editor.firstChild) {
      // A paragraph from the start: the block commands need one.
      editor.innerHTML = "<p><br></p>";
      const sel = (this.shadowRoot as ShadowWithSelection).getSelection?.() ?? document.getSelection();
      sel?.setBaseAndExtent(editor.firstChild!, 0, editor.firstChild!, 0);
    }
  };

  private onFocusout = (e: FocusEvent) => {
    const to = e.relatedTarget as Node | null;
    if (e.composedPath()[0] === this.editor) this.focused = false;
    if (to && (this.contains(to) || this.shadowRoot!.contains(to))) return;
    this.focused = false;
    this.removeAttribute("data-tool-focus");
    if (this.value !== this.focusValue) {
      this.focusValue = this.value;
      emit(this, "change");
    }
  };

  private onInput(e: InputEvent) {
    if (e.inputType === "insertText" && (e.data === " " || e.data === "\u00a0")) this.inputRule();
    if (e.inputType?.startsWith("insertFrom")) this.tidy();
    this.readValue();
  }

  /** Markdown at the start of a paragraph: `## ` → heading, `- ` → list, `> ` → quote. */
  private inputRule() {
    const range = this.currentRange();
    const node = range?.startContainer;
    if (!range?.collapsed || node?.nodeType !== 3) return;
    const block = (node.parentNode as Element | null)?.closest?.("p, div, li, h2, h3, blockquote");
    if (!block || block === this.editor || !/^(p|div)$/.test(block.localName) || block.closest("li, blockquote")) return;
    if (block.firstChild !== node) return;
    const before = (node as Text).data.slice(0, range.startOffset).replace(/[\s\u00a0]$/, "");
    const rule = INPUT_RULES.find(([re]) => re.test(before));
    if (!rule) return;
    const sel = (this.shadowRoot as ShadowWithSelection).getSelection?.() ?? document.getSelection();
    sel?.setBaseAndExtent(node, 0, node, range.startOffset);
    document.execCommand("delete");
    this.saved = this.currentRange()?.cloneRange() ?? null;
    this.execCommand(rule[1]);
  }

  /** Removes what a drop adds: attributes other than `href`, media and scripts. */
  private tidy() {
    const editor = this.editor;
    if (!editor) return;
    for (const el of editor.querySelectorAll("*")) {
      for (const a of [...el.attributes]) if (!(el.localName === "a" && a.name === "href")) el.removeAttribute(a.name);
    }
    for (const el of editor.querySelectorAll("img, picture, video, audio, iframe, object, embed, script, style, svg, table")) el.remove();
  }

  private onPaste(e: ClipboardEvent) {
    if (!this.editable || !e.clipboardData) return;
    e.preventDefault();
    const htmlData = e.clipboardData.getData("text/html");
    const text = e.clipboardData.getData("text/plain");
    if (!htmlData && !/\n/.test(text)) {
      document.execCommand("insertText", false, text);
      return;
    }
    const clean = htmlData ? sanitizeRichText(htmlData) : textToRichHtml(text);
    // One paragraph goes into the line at the caret, not as a block of its own.
    const inline = /^<p>((?:(?!<\/?p>).)*)<\/p>$/s.exec(clean)?.[1];
    if (clean) document.execCommand("insertHTML", false, inline ?? clean);
    this.tidy();
    this.readValue();
  }

  private onKeydown(e: KeyboardEvent) {
    const mod = isMac ? e.metaKey && !e.ctrlKey : e.ctrlKey && !e.metaKey;
    if (!mod || e.altKey || e.isComposing) return;
    const key = e.key.toLowerCase();
    let cmd: RichCommand | undefined;
    if (!e.shiftKey && key === "b") cmd = "bold";
    else if (!e.shiftKey && key === "i") cmd = "italic";
    else if (!e.shiftKey && key === "k") cmd = "link";
    else if (e.shiftKey && e.code === "Digit7") cmd = "ol";
    else if (e.shiftKey && e.code === "Digit8") cmd = "ul";
    if (!cmd) return;
    e.preventDefault();
    if (!this.editable) return;
    this.saved = this.currentRange()?.cloneRange() ?? this.saved;
    this.execCommand(cmd);
  }

  /** A click on the label focuses the text, as on a native field. */
  private onLabelClick = (e: MouseEvent) => {
    if ((e.composedPath()[0] as Element).closest?.("label")) this.focus();
  };

  // Render

  private renderToolbar() {
    const off = !this.editable;
    const size = this.size === "lg" ? "md" : "sm";
    return html`<bk-toolbar label=${this.toolbarLabel || this.i18n.t("richTextToolbar")}>
      <bk-select size=${size} aria-label=${this.i18n.t("richTextBlock")} data-command="block" .value=${this.block} ?disabled=${off}>
        <option value="p">${this.i18n.t("richTextParagraph")}</option>
        <option value="h2">${this.i18n.t("richTextHeading2")}</option>
        <option value="h3">${this.i18n.t("richTextHeading3")}</option>
      </bk-select>
      ${TOOLBAR.map((group) => html`<bk-divider></bk-divider>${group.map((b) => html`<bk-button
        variant="ghost" size=${size} icon=${b.icon} label=${this.i18n.t(b.label)} data-command=${b.command}
        .pressed=${this.active.has(b.command)} ?disabled=${off}></bk-button>`)}`)}
    </bk-toolbar>`;
  }

  private renderLink() {
    if (!this.linking) return nothing;
    const size = this.size === "lg" ? "md" : "sm";
    return html`<div class="link" part="link" @keydown=${this.onLinkKeydown} @input=${this.stopEvent} @change=${this.stopEvent}>
      <form @submit=${this.onLinkSubmit} novalidate>
        <bk-input-text size=${size} aria-label=${this.i18n.t("richTextLinkAddress")} placeholder="https://"
          inputmode="url" value=${this.linkHref} error=${this.linkError} @input=${() => { this.linkError = ""; }}></bk-input-text>
        <bk-button size=${size} type="submit" variant="solid" tone="accent">${this.i18n.t("richTextLinkApply")}</bk-button>
        ${this.linkHref ? html`<bk-button size=${size} variant="ghost" @click=${this.onLinkRemove}>${this.i18n.t("richTextLinkRemove")}</bk-button>` : nothing}
        <bk-button size=${size} variant="ghost" @click=${this.closeLink}>${this.i18n.t("cancel")}</bk-button>
      </form>
    </div>`;
  }

  render() {
    const errorText = this.error || this.validationText;
    const invalid = this.invalid || !!this.error;
    const counter = this.counter ? this.counterState : undefined;
    const desc = [describedBy(this.fieldHint(this.hint), errorText), counter ? "counter" : undefined].filter(Boolean).join(" ") || undefined;
    const disabled = this.isDisabled;
    const box = html`<div class=${invalid ? "box has-error" : "box"} part="box">
      <div class="toolbar" part="toolbar"><slot name="toolbar">${this.renderToolbar()}</slot></div>
      ${this.renderLink()}
      <div class="area">
        ${this.placeholder && !this.value ? html`<div class="placeholder" part="placeholder" aria-hidden="true">${this.placeholder}</div>` : nothing}
        <div class="content" part="editor" id="control" role="textbox" aria-multiline="true"
          contenteditable=${this.editable ? "true" : "false"} tabindex=${disabled ? "-1" : "0"}
          aria-labelledby=${ifDefined(this.label ? "label" : undefined)} aria-label=${ifDefined(this.label ? undefined : this.forwardedName)}
          aria-describedby=${ifDefined(desc)} aria-placeholder=${ifDefined(this.placeholder || undefined)}
          aria-required=${this.required ? "true" : "false"} aria-invalid=${invalid ? "true" : "false"}
          aria-readonly=${this.readonly ? "true" : "false"} aria-disabled=${disabled ? "true" : "false"}
          @input=${this.onInput} @paste=${this.onPaste} @keydown=${this.onKeydown}></div>
      </div>
    </div>`;
    return html`<div @click=${this.onLabelClick}>${fieldTemplate({
      label: this.label, hint: this.fieldHint(this.hint), error: errorText, required: this.required, requiredText: this.requiredText,
      optional: this.optional, optionalText: this.optionalText, labelFor: "control", control: box,
      footEnd: counter ? html`<span class=${counter.level === 2 ? "limit" : counter.level === 1 ? "warn" : ""} part="counter" aria-hidden="true">${counter.visible}</span>
        <span class="sr-only" id="counter">${counter.label}</span><span class="sr-only" aria-live="polite">${counter.live}</span>` : undefined,
    })}</div>`;
  }
}

define("bk-input-rich", BkInputRich);

declare global {
  interface HTMLElementTagNameMap { "bk-input-rich": BkInputRich; }
}
