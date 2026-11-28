import { css, html, nothing, type PropertyValues } from "lit";
import { ifDefined } from "lit/directives/if-defined.js";
import { live } from "lit/directives/live.js";
import { styleMap } from "lit/directives/style-map.js";
import { LocalizeController } from "../i18n.js";
import { anchorPopover, popupOffset } from "../internal/anchor.js";
import { announce } from "../internal/announcer.js";
import { edgeOption, optionStyles, renderOptions, stepOption, type ListboxOption } from "../internal/options.js";
import { define } from "../internal/define.js";
import { emit, emitDetail } from "../internal/events.js";
import { FormControl } from "../internal/form-control.js";
import { SlotController } from "../internal/slots.js";
import { base, controlBox, fieldStyles, popupSurface } from "../internal/styles.js";
import "./bk-button.js";
import { revealInside } from "../internal/scroll.js";

export interface ComposerSendDetail {
  /** The text to send, trimmed. */
  value: string;
}

/** What the user is typing a completion for: the trigger character, the text after it, and where it starts. */
export interface CompletionQuery {
  trigger: string;
  query: string;
  /** Index of the trigger character in the text (0: at the start of the message). */
  start: number;
}

/** A completion: an option row; `value` is the text that replaces the trigger and query. */
export type CompletionOption = ListboxOption;

export interface ComposerCompleteDetail extends CompletionQuery {
  option: CompletionOption;
}

export interface ComposerAttachDetail {
  files: File[];
}

let uid = 0;

/**
 * The input box of a chat: a text field that grows with its content, a toolbar row under it and
 * a send button.
 *
 * ```html
 * <bk-composer placeholder="Write a message…" @send=${(e) => post(e.detail.value)}>
 *   <bk-button variant="ghost" slot="start" icon="attach-file" label="Attach files"></bk-button>
 *   <bk-select slot="end" aria-label="Model" size="sm" value="large">…</bk-select>
 * </bk-composer>
 * ```
 *
 * - Enter sends, Shift+Enter starts a new line. With `send-on="mod-enter"`, Ctrl+Enter (⌘+Enter
 *   on Apple devices) sends and Enter starts a new line (for long texts). Input methods that are
 *   composing (IME) keep their Enter.
 * - Sending fires a cancelable `send` event with `{ value }` (trimmed). If no listener cancels it,
 *   the field empties and keeps focus. Cancel it to keep the text (e.g. when sending is not
 *   possible now). The send button is disabled while the text is empty or only spaces. Set
 *   `attached` while the message has attachments: then it also sends without text (`value` is "").
 *   With `optional` the text may stay empty: it always sends (a first message that can be left out).
 * - `busy` means a reply is being written: a stop button shows before the send button and fires
 *   `stop`. The user can still send (a message added to the running turn); cancel `send` if the
 *   app does not allow that.
 * - `sending` means the app saves the message now: the send button shows a spinner and nothing
 *   sends a second time. The user can still edit the text. To keep the text until it is saved,
 *   cancel `send`, set `sending`, and empty `value` when the save is done.
 * - `maxlength` limits the text as on a `<textarea>`: the field takes no more characters.
 * - The field grows from `rows` lines (default 1) to `max-rows` (default 12) lines, then scrolls.
 * - Slots: `header` above the field (attachment chips), `start` at the start of the toolbar
 *   (attach, mode), `end` at the end before the buttons (model select, context meter).
 * - **A region above the field**: the `above` slot is a strip at the top of the box, with a surface
 *   of its own from edge to edge. Use it for what belongs to the box but not to the draft: the
 *   state of the running turn, a queue, a notice. The strip is a tray under the field: the field
 *   keeps its round top corners and its border on it, and the strip shows in the corners.
 * - **A narrow box**: the toolbar is a size container, so its controls give way by its width:
 *   `<bk-button collapse>` shows only its icon, and a control's own container queries apply. When
 *   the controls still need more room, the `end` group moves to a row of its own; nothing overlaps.
 * - **Completion**: `triggers` lists characters that start one at the start of a word (`/@`:
 *   commands and mentions). While the user types `/re`, the `completions` function gets
 *   `{ trigger: "/", query: "re", start }` and returns option rows (sync or a promise; `group`,
 *   `icon` and `description` as in `<bk-listbox>`). They show in a popup above the box; the field keeps
 *   focus (`aria-activedescendant`, `aria-haspopup="listbox"`; a polite announcement says how many
 *   suggestions show, because a textarea takes no combobox role and no `aria-expanded`). ↑/↓ move, Enter or Tab choose, Esc closes. When the word is
 *   typed out already (`/compact` and the highlighted option's value is `/compact`), Enter sends. Choosing fires a
 *   cancelable `complete`; not cancelled, the option's `value` and a space replace what was typed.
 *   With `inline` the completions show in the box, under the field, and the box grows with them.
 *   Use it where a popup has no room: a composer in a frame that is as large as its content.
 * - **Attachments**: files pasted into the field or dropped on the box fire `attach` with
 *   `{ files }`; the box shows a drop target while files are dragged over it. A paste that also
 *   holds text (some screenshot tools copy both) pastes the text too. Show them as chips
 *   (`<bk-chip removable>`, a thumbnail or spinner in its `start`) in the `header` slot.
 *
 * The caret works as in a `<textarea>`: `selectionStart`, `selectionEnd`, `setSelectionRange()`, `select()`.
 * Form-associated, like a text field: `name`, `value`, `required`, `disabled` (also from a
 * disabled fieldset), `<label for>`, form reset and state restore (a draft comes back on back
 * navigation) all work. Enter does not submit the form: a composer sends with `send`. `disabled`
 * disables the field and the built-in buttons, not the controls in the slots: disable them too.
 *
 * The box is the field box (border, radius, focus halo of the shared field tokens): the composer
 * is a control, not a container. Put it where the app needs it (under a `bk-message-list`).
 *
 * @slot above - A strip at the top of the box with its own surface: the state of the running turn, a notice.
 * @slot header - Content above the field, e.g. chips of attached files.
 * @slot start - Toolbar items at the start (attach button, mode menu).
 * @slot end - Toolbar items at the end, before the stop and send buttons (model select, meter).
 * @csspart box - The bordered box.
 * @csspart above - The strip of the `above` slot.
 * @csspart header - Wrapper of the `header` slot.
 * @csspart input - The native `<textarea>`.
 * @csspart toolbar - The row under the field.
 * @csspart send-button - The send button (`bk-button`).
 * @csspart stop-button - The stop button of `busy` (`bk-button`).
 * @cssprop --bk-composer-bg - Background of the box (default --bk-field-bg, else --bk-field-surface).
 * @cssprop --bk-composer-border - Border colour of the box (default --bk-field-border, else --bk-line-strong).
 * @cssprop --bk-composer-radius - Corner radius of the box (default --bk-radius-lg).
 * @cssprop --bk-composer-shadow - Shadow of the box (default --bk-field-shadow, else --bk-shadow-control).
 * @cssprop --bk-composer-padding - Space between the box and its content (default --bk-space-2).
 * @cssprop --bk-composer-gap - Space between header, field and toolbar (default --bk-space-1).
 * @cssprop --bk-composer-above-bg - Background of the `above` strip (default --bk-layer-sunken-bg).
 * @cssprop --bk-composer-above-fg - Text colour of the `above` strip (default --bk-text-muted).
 * @cssprop --bk-composer-above-padding-block - Block padding of the `above` strip (default --bk-space-1-5).
 * @cssprop --bk-composer-above-padding-inline - Inline padding of the `above` strip (default: its text starts where the text of the field starts, and a control at its end stands above the send button).
 * @cssprop --bk-composer-input-padding-block - Block padding of the field (default --bk-space-1).
 * @cssprop --bk-composer-input-padding-inline - Inline padding of the field (default --bk-space-2).
 * @cssprop --bk-composer-font-size - Size of the text (default --bk-type-body).
 * @cssprop --bk-composer-toolbar-gap - Gap between toolbar items (default --bk-space-1).
 * @cssprop --bk-composer-drop-border - Border of the box while files are dragged over it (default --bk-accent-solid).
 * @cssprop --bk-composer-drop-bg - Background of the box while files are dragged over it (default --bk-accent-soft).
 * @cssprop --bk-composer-completions-max-height - Height of the completions before they scroll (default --bk-popup-height-md).
 * @cssprop --bk-composer-completions-max-width - Widest the completions get (default --bk-popup-width-lg).
 * @cssprop --bk-field-* - Shared field tokens: border-hover, border-focus, focus-ring, placeholder, disabled-bg.
 * @cssprop --bk-composer-completions-border - Line between the field and the completions of `inline` (default --bk-line).
 * @csspart completions - The completions (role=listbox): a popup, or a list in the box with `inline`.
 * @fires complete - The user chose a completion; `detail` is `{ option, trigger, query, start }`. Cancelable: cancelled, the text stays as typed. Bubbles.
 * @fires attach - Files were pasted into the field or dropped on the box; `detail.files`. Bubbles.
 * @fires send - The user sends the text (Enter or the send button). Cancelable; `detail.value` is the trimmed text. Not cancelled: the field empties.
 * @fires stop - The stop button of `busy` was pressed.
 * @fires input - On every edit.
 * @fires change - When an edit is committed (blur).
 *
 * @tag bk-composer
 */
export class BkComposer extends FormControl {
  static properties = {
    ...FormControl.properties,
    value: {},
    placeholder: {},
    label: {},
    busy: { type: Boolean, reflect: true },
    sending: { type: Boolean, reflect: true },
    attached: { type: Boolean, reflect: true },
    optional: { type: Boolean, reflect: true },
    sendOn: { attribute: "send-on", reflect: true },
    rows: { type: Number },
    maxRows: { type: Number, attribute: "max-rows" },
    maxlength: { type: Number },
    sendLabel: { attribute: "send-label" },
    stopLabel: { attribute: "stop-label" },
    triggers: {},
    inline: { type: Boolean, reflect: true },
    completions: { attribute: false },
    suggestions: { state: true },
    active: { state: true },
    dropping: { state: true },
  };

  /** The current text. */
  declare value: string;
  /** Hint text that shows while the field is empty. */
  declare placeholder: string | undefined;
  /** Accessible name of the field when no `<label for>` names it (default: i18n `composerLabel`). */
  declare label: string | undefined;
  /** A reply is being written: shows the stop button. */
  declare busy: boolean;
  /** The app saves the message: the send button shows a spinner and nothing sends. */
  declare sending: boolean;
  /** The message has attachments: it sends without text too. */
  declare attached: boolean;
  /** The text may stay empty: it sends without one too. */
  declare optional: boolean;
  /** `enter` (default): Enter sends, Shift+Enter is a new line. `mod-enter`: Ctrl/⌘+Enter sends, Enter is a new line. */
  declare sendOn: "enter" | "mod-enter";
  /** Lines the field shows when empty (default 1). */
  declare rows: number;
  /** Most lines before the field scrolls (default 12). */
  declare maxRows: number;
  /** Most characters the field takes, like `maxlength` of a `<textarea>`. */
  declare maxlength: number | undefined;
  /** Accessible name and tooltip of the send button (default: i18n `composerSend`). */
  declare sendLabel: string | undefined;
  /** Accessible name and tooltip of the stop button (default: i18n `composerStop`). */
  declare stopLabel: string | undefined;

  /** Characters that start a completion at the start of a word, e.g. `/@`. */
  declare triggers: string;
  /** The completions show in the box under the field, not in a popup. */
  declare inline: boolean;
  /** Returns the completions for what the user types after a trigger (sync or async). */
  declare completions: ((q: CompletionQuery) => CompletionOption[] | Promise<CompletionOption[]>) | undefined;
  private declare suggestions: CompletionOption[];
  private declare active: number;
  private declare dropping: boolean;
  /** The trigger and query the suggestions are for. */
  private token: CompletionQuery | null = null;
  /** Answers of earlier queries that come in late are dropped. */
  private ask = 0;
  /** The number of suggestions announced last (0: none showed). */
  private announced = 0;
  private stopAnchor?: () => void;
  /** The next update scrolls the active option into view (set by the arrow keys). */
  private reveal = false;
  private readonly key = `bk-composer-${++uid}`;

  private i18n = new LocalizeController(this);
  private slots = new SlotController(this);

  /** Initial value, restored on form reset. Defaults to the `value` attribute. */
  defaultValue = "";

  constructor() {
    super();
    this.value = "";
    this.busy = false;
    this.sending = false;
    this.inline = false;
    this.attached = false;
    this.optional = false;
    this.sendOn = "enter";
    this.rows = 1;
    this.maxRows = 12;
    this.triggers = "";
    this.suggestions = [];
    this.active = -1;
    this.dropping = false;
  }

  disconnectedCallback() {
    super.disconnectedCallback();
    this.stopAnchor?.();
    this.stopAnchor = undefined;
  }

  connectedCallback() {
    super.connectedCallback();
    if (!this.defaultValue) this.defaultValue = this.getAttribute("value") ?? "";
  }

  static styles = [base, fieldStyles, controlBox, popupSurface, optionStyles, css`
    :host { display: block; min-width: 0; }
    .box {
      display: grid; grid-template-columns: minmax(0, 1fr); align-items: stretch; gap: var(--bk-composer-gap, var(--bk-space-1));
      min-height: 0; padding: var(--bk-composer-padding, var(--bk-space-2));
      background: var(--bk-composer-bg, var(--bk-field-bg, var(--bk-field-surface)));
      border-color: var(--bk-composer-border, var(--bk-field-border, var(--bk-line-strong)));
      border-radius: var(--bk-composer-radius, var(--bk-radius-lg));
      box-shadow: var(--bk-composer-shadow, var(--bk-field-shadow, var(--bk-shadow-control)));
      cursor: text;
    }
    .box:focus-within {
      box-shadow: var(--bk-field-focus-ring, var(--bk-ring-focus)), var(--bk-composer-shadow, var(--bk-field-shadow, var(--bk-shadow-control)));
    }
    /* Focus shows once: the box shows it while the field has focus; a focused button in the toolbar rings itself. */
    .box:focus-within:not(:has(textarea:focus)) {
      border-color: var(--bk-composer-border, var(--bk-field-border, var(--bk-line-strong)));
      box-shadow: var(--bk-composer-shadow, var(--bk-field-shadow, var(--bk-shadow-control)));
    }
    textarea {
      display: block; width: 100%; min-width: 0; margin: 0; border: 0; outline: 0; background: none; resize: none;
      padding: var(--bk-composer-input-padding-block, var(--bk-space-1)) var(--bk-composer-input-padding-inline, var(--bk-space-2));
      color: inherit; font: inherit; font-size: var(--bk-composer-font-size, var(--bk-type-body)); line-height: var(--bk-leading);
      field-sizing: content; overflow-y: auto;
      min-height: calc(var(--_rows) * 1lh + 2 * var(--bk-composer-input-padding-block, var(--bk-space-1)));
      max-height: calc(var(--_max-rows) * 1lh + 2 * var(--bk-composer-input-padding-block, var(--bk-space-1)));
    }
    textarea:disabled { cursor: not-allowed; }
    /* The strip above the field: a tray under the field. It fills the box to its edges, so it takes back the padding
       of the box and follows the corners of the box inside the border. The field lies on it like a card: the cap at
       the end of the strip has the surface of the box, its border in each state (inherit) and its top corners. */
    .above {
      --_bk-composer-pad: var(--bk-composer-padding, var(--bk-space-2));
      --_bk-composer-line: var(--bk-field-border-width, var(--bk-border-width));
      --_bk-composer-r: var(--bk-composer-radius, var(--bk-radius-lg));
      position: relative;
      /* The cap is the top padding of the field: no gap comes on top of it. */
      margin: calc(-1 * var(--_bk-composer-pad)) calc(-1 * var(--_bk-composer-pad)) calc(-1 * var(--bk-composer-gap, var(--bk-space-1)));
      /* Text at the start stands above the text of the field; a control at the end stands above the send button. */
      padding-block: var(--bk-composer-above-padding-block, var(--bk-space-1-5)) calc(var(--bk-composer-above-padding-block, var(--bk-space-1-5)) + var(--_bk-composer-r));
      padding-inline: var(--bk-composer-above-padding-inline, calc(var(--_bk-composer-pad) + var(--bk-composer-input-padding-inline, var(--bk-space-2))))
        var(--bk-composer-above-padding-inline, var(--_bk-composer-pad));
      background: var(--bk-composer-above-bg, var(--bk-layer-sunken-bg)); color: var(--bk-composer-above-fg, var(--bk-text-muted));
      border: 0 solid; border-color: inherit;
      border-start-start-radius: calc(var(--_bk-composer-r) - var(--_bk-composer-line)); border-start-end-radius: calc(var(--_bk-composer-r) - var(--_bk-composer-line));
      font-size: var(--bk-type-small); cursor: default; min-width: 0;
    }
    .above::after {
      content: ""; position: absolute; inset-block-end: 0; inset-inline: calc(-1 * var(--_bk-composer-line));
      box-sizing: border-box; block-size: var(--_bk-composer-r);
      border: var(--_bk-composer-line) solid; border-color: inherit; border-block-end-width: 0;
      border-start-start-radius: var(--_bk-composer-r); border-start-end-radius: var(--_bk-composer-r);
      background: var(--bk-composer-bg, var(--bk-field-bg, var(--bk-field-surface)));
      pointer-events: none;
    }
    .box.dropping .above::after { background: var(--bk-composer-drop-bg, var(--bk-accent-soft)); }
    :host([disabled]) .above::after { background: var(--bk-field-disabled-bg, var(--bk-layer-sunken-bg)); }
    .header { display: flex; flex-wrap: wrap; gap: var(--bk-composer-toolbar-gap, var(--bk-space-1)); cursor: default; }
    /* A size container, so the controls in it give way by its width; still too wide, the end group wraps to a row of its own. */
    .toolbar { container-type: inline-size; display: flex; flex-wrap: wrap; align-items: center; gap: var(--bk-composer-toolbar-gap, var(--bk-space-1)); min-width: 0; cursor: default; }
    .start, .end { display: flex; align-items: center; gap: var(--bk-composer-toolbar-gap, var(--bk-space-1)); min-width: 0; }
    .start { flex: 1 1 auto; }
    .end { flex: 1 0 auto; justify-content: flex-end; }
    ::slotted([slot="start"]), ::slotted([slot="end"]) { color: inherit; }
    /* Files dragged over the box: it is the drop target. */
    .box.dropping { border-color: var(--bk-composer-drop-border, var(--bk-accent-solid)); background: var(--bk-composer-drop-bg, var(--bk-accent-soft)); }
    .completions {
      --_popup-max-height: var(--bk-composer-completions-max-height, var(--bk-popup-height-md));
      --_popup-max-width: var(--bk-composer-completions-max-width, var(--bk-popup-width-lg));
      --_popup-offset: var(--bk-space-1);
      min-width: max(var(--bk-popup-min-width), min(var(--_box-width, 0px), var(--bk-composer-completions-max-width, var(--bk-popup-width-lg))));
    }
    /* In the box: rows under the field, no surface of their own; a line parts them from the text. */
    .completions.inline {
      min-width: 0; max-height: var(--bk-composer-completions-max-height, var(--bk-popup-height-md));
      overflow: auto; overscroll-behavior: contain; cursor: default;
      padding-block-start: var(--bk-composer-gap, var(--bk-space-1));
      border-block-start: var(--bk-border-width) solid var(--bk-composer-completions-border, var(--bk-line));
    }
    .completions [role="option"].active { background: var(--bk-listbox-option-active-bg, var(--bk-hover)); }
    .completions .check { display: none; }
  `];

  protected get control() {
    return this.renderRoot?.querySelector<HTMLTextAreaElement>("textarea") ?? null;
  }

  protected formValue() {
    return this.value;
  }

  protected resetValue() {
    this.value = this.defaultValue;
  }

  protected restoreValue(state: string) {
    this.value = state;
  }

  /** Focuses the field. */
  focus(options?: FocusOptions) {
    this.control?.focus(options);
  }

  blur() {
    this.control?.blur();
  }

  /** Start of the selection in the text, like `HTMLTextAreaElement.selectionStart`. */
  get selectionStart() { return this.control?.selectionStart ?? null; }
  /** End of the selection in the text, like `HTMLTextAreaElement.selectionEnd`. */
  get selectionEnd() { return this.control?.selectionEnd ?? null; }

  /** Selects a range of the text or puts the caret, like `HTMLTextAreaElement.setSelectionRange()`. */
  setSelectionRange(start: number, end: number, direction?: "forward" | "backward" | "none") {
    this.control?.setSelectionRange(start, end, direction);
  }

  /** Selects all of the text. */
  select() {
    this.control?.select();
  }

  /** Sends the text like Enter: fires `send`, then empties the field unless the event was cancelled. Returns false if nothing was sent. */
  send() {
    const value = this.value.trim();
    if ((!value && !this.attached && !this.optional) || this.isDisabled || this.sending) return false;
    if (!emitDetail<ComposerSendDetail>(this, "send", { value }, true)) return false;
    this.value = "";
    this.growFallback();
    return true;
  }

  private onInput(e: Event) {
    // The native input event is composed and reaches outside listeners itself; this runs first.
    const el = e.target as HTMLTextAreaElement;
    this.value = el.value;
    this.growFallback();
    this.findToken(el);
  }

  /** The trigger word the caret is in, if any: a trigger at the start of the text or after a space, then no spaces. */
  private findToken(el: HTMLTextAreaElement) {
    if (!this.triggers || !this.completions || el.selectionStart !== el.selectionEnd) return this.closeSuggestions();
    const caret = el.selectionStart ?? el.value.length;
    const before = el.value.slice(0, caret);
    const start = Math.max(before.lastIndexOf(" "), before.lastIndexOf("\n"), before.lastIndexOf("\t")) + 1;
    const word = before.slice(start);
    if (!word || !this.triggers.includes(word[0])) return this.closeSuggestions();
    const token = { trigger: word[0], query: word.slice(1), start };
    this.token = token;
    const ask = ++this.ask;
    Promise.resolve(this.completions(token)).then((list) => {
      if (ask !== this.ask) return;
      this.suggestions = list ?? [];
      this.active = edgeOption(this.suggestions, 1);
    }, () => {
      if (ask === this.ask) this.closeSuggestions();
    });
  }

  private closeSuggestions() {
    this.ask++;
    this.token = null;
    this.suggestions = [];
    this.active = -1;
  }

  private get suggesting() {
    return this.suggestions.length > 0;
  }

  /** Chooses a completion: fires `complete`, then puts its value in place of the trigger word. */
  private choose(i: number) {
    const option = this.suggestions[i];
    const token = this.token;
    const el = this.control;
    if (!option || option.disabled || !token || !el) return;
    this.closeSuggestions();
    if (!emitDetail<ComposerCompleteDetail>(this, "complete", { ...token, option }, true)) return;
    const end = token.start + 1 + token.query.length;
    const insert = `${option.value} `;
    const text = this.value.slice(0, token.start) + insert + this.value.slice(end);
    // Like a paste: text over the limit is cut.
    const max = this.maxlength !== undefined && this.maxlength >= 0 ? this.maxlength : Infinity;
    this.value = text.slice(0, max);
    el.value = this.value;
    const caret = Math.min(token.start + insert.length, this.value.length);
    el.setSelectionRange(caret, caret);
    el.focus();
    el.dispatchEvent(new Event("input", { bubbles: true, composed: true }));
  }

  private onPaste(e: ClipboardEvent) {
    const files = [...(e.clipboardData?.files ?? [])];
    if (!files.length) return;
    // A pasted picture is an attachment, not text. Text that comes with it pastes as usual.
    if (!e.clipboardData?.getData("text/plain")) e.preventDefault();
    emitDetail<ComposerAttachDetail>(this, "attach", { files });
  }

  private hasFiles(e: DragEvent) {
    return [...(e.dataTransfer?.types ?? [])].includes("Files");
  }

  private onDragOver(e: DragEvent) {
    if (!this.hasFiles(e) || this.isDisabled) return;
    e.preventDefault();
    if (e.dataTransfer) e.dataTransfer.dropEffect = "copy";
    this.dropping = true;
  }

  private onDragLeave(e: DragEvent) {
    if (!(e.currentTarget as Element).contains(e.relatedTarget as Node | null)) this.dropping = false;
  }

  private onDrop(e: DragEvent) {
    this.dropping = false;
    const files = [...(e.dataTransfer?.files ?? [])];
    if (!files.length || this.isDisabled) return;
    e.preventDefault();
    emitDetail<ComposerAttachDetail>(this, "attach", { files });
  }

  private onChange() {
    emit(this, "change");
  }

  private onKeydown(e: KeyboardEvent) {
    if (this.suggesting && !e.isComposing) {
      const step = (dir: 1 | -1) => {
        e.preventDefault();
        const next = stepOption(this.suggestions, this.active, dir);
        this.active = next === this.active ? edgeOption(this.suggestions, dir === 1 ? 1 : -1) : next;
        this.reveal = true;
      };
      if (e.key === "ArrowDown") return step(1);
      if (e.key === "ArrowUp") return step(-1);
      if ((e.key === "Enter" || e.key === "Tab") && this.active >= 0 && !e.shiftKey) {
        // The word is typed out already: Enter sends it (Tab still completes, with a space).
        const t = this.token;
        if (e.key === "Enter" && t && t.trigger + t.query === this.suggestions[this.active]?.value) {
          this.closeSuggestions();
        } else {
          e.preventDefault();
          this.choose(this.active);
          return;
        }
      }
      if (e.key === "Escape") {
        e.preventDefault();
        e.stopPropagation(); // don't also close a surrounding dialog
        this.closeSuggestions();
        return;
      }
    }
    if (e.key !== "Enter" || e.isComposing || e.defaultPrevented) return;
    const mod = e.ctrlKey || e.metaKey;
    const sends = this.sendOn === "mod-enter" ? mod : !e.shiftKey && !mod && !e.altKey;
    if (!sends) return;
    e.preventDefault();
    this.send();
  }

  /** The send button: after sending, the caret goes back to the (now empty) field. */
  private onSendClick() {
    if (this.send()) this.focus();
  }

  private onStop() {
    emit(this, "stop");
  }

  /** A click on the empty parts of the box puts the caret into the field. */
  private onBoxPointerDown(e: PointerEvent) {
    if (e.target !== e.currentTarget) return;
    e.preventDefault();
    this.control?.focus();
  }

  /** Browsers without `field-sizing` (Firefox): set the height from the content. */
  private growFallback() {
    if (BkComposer.fieldSizing) return;
    this.updateComplete.then(() => {
      const el = this.control;
      if (!el) return;
      el.style.height = "auto";
      el.style.height = `${el.scrollHeight}px`;
    });
  }
  private static fieldSizing = typeof CSS !== "undefined" && CSS.supports("field-sizing", "content");

  protected firstUpdated(changed: PropertyValues) {
    super.firstUpdated(changed);
    this.growFallback();
  }

  /**
   * A textarea takes no combobox role (ARIA in HTML), so it cannot say `aria-expanded`. A polite
   * announcement tells that suggestions show and how many, each time the number changes.
   */
  private announceCount() {
    const count = this.suggestions.length;
    if (count && count !== this.announced) announce(this.i18n.t("comboboxResults", { count }));
    this.announced = count;
  }

  protected updated(changed: PropertyValues) {
    super.updated(changed);
    const panel = this.renderRoot.querySelector<HTMLElement>(".completions");
    const box = this.renderRoot.querySelector<HTMLElement>(".box");
    if (!panel || !box) return;
    if (!changed.has("suggestions") && !changed.has("inline")) {
      // An arrow key moved the active option: keep it in view. The pointer does not scroll the list.
      if (this.reveal) revealInside(panel.querySelector(".active"), this);
      this.reveal = false;
      return;
    }
    this.reveal = false;
    this.announceCount();
    if (this.inline) {
      // The popup is gone with its element: only its anchoring is left to stop.
      this.stopAnchor?.();
      this.stopAnchor = undefined;
    } else if (this.suggesting && !panel.matches(":popover-open")) {
      panel.showPopover();
      // As wide as the box, up to the popup's largest width (read once on open, not per key).
      panel.style.setProperty("--_box-width", `${box.offsetWidth}px`);
      this.stopAnchor = anchorPopover(panel, box, { placement: "top-start", offset: popupOffset(panel) });
    } else if (!this.suggesting && panel.matches(":popover-open")) {
      panel.hidePopover();
      this.stopAnchor?.();
      this.stopAnchor = undefined;
    }
    if (this.suggesting) revealInside(panel.querySelector(".active"), this);
  }

  render() {
    const empty = !this.value.trim() && !this.attached && !this.optional;
    const disabled = this.isDisabled;
    const rows = styleMap({ "--_rows": String(this.rows || 1), "--_max-rows": String(this.maxRows || 12) });
    const name = this.forwardedName || this.label || this.i18n.t("composerLabel");
    const listId = `${this.key}-completions`;
    const activeId = this.suggesting && this.active >= 0 ? `${this.key}-opt-${this.active}` : undefined;
    const options = () => renderOptions(this.suggestions, {
      prefix: this.key, active: this.active, selected: () => false,
      pick: (i) => this.choose(i), hover: (i) => { if (!this.suggestions[i]?.disabled) this.active = i; },
    });
    const keepFocus = (e: PointerEvent) => e.preventDefault();
    return html`<div class="box ${this.dropping ? "dropping" : ""}" part="box" @pointerdown=${this.onBoxPointerDown}
        @dragover=${this.onDragOver} @dragleave=${this.onDragLeave} @drop=${this.onDrop}>
      <div class="above" part="above" ?hidden=${!this.slots.has("above")}><slot name="above"></slot></div>
      <div class="header" part="header" ?hidden=${!this.slots.has("header")}><slot name="header"></slot></div>
      <textarea part="input" id="control" .value=${live(this.value)} name=${ifDefined(this.name || undefined)}
        rows=${this.rows || 1} style=${rows} placeholder=${ifDefined(this.placeholder)} ?disabled=${disabled} ?required=${this.required}
        maxlength=${ifDefined(this.maxlength)}
        aria-label=${name} enterkeyhint="send"
        aria-autocomplete=${this.triggers ? "list" : nothing} aria-controls=${this.triggers ? listId : nothing}
        aria-haspopup=${this.triggers && !this.inline ? "listbox" : nothing}
        aria-activedescendant=${ifDefined(activeId)}
        @input=${this.onInput} @change=${this.onChange} @keydown=${this.onKeydown} @paste=${this.onPaste}
        @blur=${() => this.closeSuggestions()}></textarea>
      ${this.triggers && this.inline ? html`<div class="completions inline" part="completions" id=${listId} role="listbox"
        aria-label=${this.i18n.t("composerCompletions")} ?hidden=${!this.suggesting} @pointerdown=${keepFocus}>${options()}</div>` : nothing}
      <div class="toolbar" part="toolbar" @pointerdown=${this.onBoxPointerDown}>
        <div class="start" @pointerdown=${this.onBoxPointerDown}><slot name="start"></slot></div>
        <div class="end" @pointerdown=${this.onBoxPointerDown}>
          <slot name="end"></slot>
          ${this.busy ? html`<bk-button part="stop-button" class="stop" icon="stop" variant="outline" size="sm"
            label=${this.stopLabel || this.i18n.t("composerStop")} ?disabled=${disabled} @click=${this.onStop}></bk-button>` : ""}
          <bk-button part="send-button" class="send" icon="send" variant="solid" tone="accent" size="sm"
            label=${this.sendLabel || this.i18n.t("composerSend")} ?disabled=${disabled || (empty && !this.sending)} ?loading=${this.sending} @click=${this.onSendClick}></bk-button>
        </div>
      </div>
    </div>
    ${this.triggers && !this.inline ? html`<div class="completions" part="completions" id=${listId} popover="manual" role="listbox"
        aria-label=${this.i18n.t("composerCompletions")} @pointerdown=${keepFocus}>${options()}</div>` : nothing}`;
  }
}

define("bk-composer", BkComposer);

declare global {
  interface HTMLElementTagNameMap { "bk-composer": BkComposer; }
}
