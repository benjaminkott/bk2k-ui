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
import { StateController } from "../internal/state.js";
import { base, controlBox, fieldStyles, popupSurface } from "../internal/styles.js";
import "./bk-button.js";
import { revealInside } from "../internal/scroll.js";
// icons: the core icons that this module draws (scripts/icon-imports.mjs, `make icons`)
import "../icons/set/send.js";
import "../icons/set/stop.js";
// end of icons

export interface ComposerSendDetail {
  /** The text to send, trimmed. */
  value: string;
  /** The tokens in the text (mentions, files, commands), in order; `start` and `end` count in `value`. */
  tokens: ComposerToken[];
}

/** A chosen completion that stays one unit in the text: a mention, a file, a command. */
export interface ComposerToken {
  /** The trigger character it was chosen with ("@"). */
  trigger: string;
  /** The `value` of the option: the text in the field. */
  value: string;
  /** The `label` of the option ("Mina Okafor"). */
  label: string;
  /** Where the token starts in the text. */
  start: number;
  /** Where the token ends in the text (exclusive). */
  end: number;
}

/** What the user is typing a completion for: the trigger character, the text after it, and where it starts. */
export interface CompletionQuery {
  trigger: string;
  query: string;
  /** Index of the trigger character in the text (0: at the start of the message). */
  start: number;
}

/** A completion: an option row; `value` is the text that replaces the trigger and query. `token` keeps it as one unit in the text. */
export type CompletionOption = ListboxOption & { token?: boolean };

/** How many sent messages `history` keeps. */
const HISTORY_SIZE = 50;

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
 *   the field empties and keeps focus. Cancel it to keep the text (for example when sending is not
 *   possible now). The send button is disabled while the text is empty or only spaces. Set
 *   `attached` while the message has attachments: then it also sends without text (`value` is "").
 *   With `optional` the text may stay empty: it always sends (a first message that can be left out).
 * - `busy` means a reply is being written: a stop button shows before the send button and fires
 *   `stop`. The user can still send (a message added to the running turn); cancel `send` if the
 *   app does not allow that.
 * - `sending` means the app saves the message now: the send button shows a spinner and nothing
 *   sends a second time. The user can still edit the text. To keep the text until the app saves it,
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
 * - **Tokens**: a completion with `token: true` (`{ value: "@mina", label: "Mina Okafor", token: true }`)
 *   stays one unit in the text: it shows tinted like a mention, Backspace or Delete next to it
 *   removes it whole, ← and → step over it, and the caret does not go into it. `tokens` lists them
 *   (`{ trigger, value, label, start, end }`), and `send` gives them in `detail.tokens`. An edit
 *   inside a token (a paste over it) turns it into plain text. The field stays a textarea: the form value
 *   is the plain text, paste and input methods work as usual. Screen readers hear "Mina Okafor
 *   added" and "Mina Okafor removed" (i18n `composerTokenAdded`, `composerTokenRemoved`).
 * - **History**: with `history`, ↑ in an empty field or on the first line recalls the messages sent
 *   before, ↓ on the last line goes forward again and back to the draft; Esc goes back to the
 *   draft. `history-key` keeps the history in the app state (entry `composer-history:<key>`, see
 *   `<bk-app-state>`); without it the history lasts as long as the element.
 * - **Attachments**: files pasted into the field or dropped on the box fire `attach` with
 *   `{ files }`; the box shows a drop target while the user drags files over it. A paste that also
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
 * @slot header - Content above the field, for example chips of attached files.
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
 * @cssprop --bk-composer-token-bg - Background of a token (default --bk-prose-mention-bg, else --bk-accent-soft).
 * @cssprop --bk-composer-token-fg - Text colour of a token (default --bk-prose-mention-fg, else --bk-accent-text).
 * @csspart token - A token in the text.
 * @csspart completions - The completions (role=listbox): a popup, or a list in the box with `inline`.
 * @fires {CustomEvent<ComposerCompleteDetail>} complete - The user chose a completion; `detail` is `{ option, trigger, query, start }`. Cancelable: cancelled, the text stays as typed. Bubbles.
 * @fires {CustomEvent<ComposerAttachDetail>} attach - Files were pasted into the field or dropped on the box; `detail.files`. Bubbles.
 * @fires {CustomEvent<ComposerSendDetail>} send - The user sends the text (Enter or the send button). Cancelable; `detail.value` is the trimmed text, `detail.tokens` the tokens in it. Not cancelled: the field empties.
 * @fires {Event} stop - The stop button of `busy` was pressed.
 * @fires {Event} input - On every edit.
 * @fires {Event} change - When an edit is committed (blur).
 *
 * @tag bk-composer
 * @keyboard Enter - Send the message. With `send-on="mod-enter"`: a new line.
 * @keyboard Shift + Enter - A new line.
 * @keyboard Ctrl + Enter - With `send-on="mod-enter"`: send the message (⌘ + Enter on a Mac).
 * @keyboard ↓, ↑ - In the suggestions: move down or up. With `history` at the edge of the text: the previous or next sent message.
 * @keyboard Enter, Tab - Take the highlighted suggestion.
 * @keyboard Escape - Close the suggestions; after a walk through the history, restore the draft.
 * @keyboard Backspace, Delete - Next to a token: remove the whole token.
 * @keyboard ←, → - Next to a token: jump over it.
 * @a11y The text area takes its name from an outer `<label for>`, the `aria-label` of the host, `label` or i18n `composerLabel`. With `triggers` it points to the `listbox` of suggestions through `aria-controls` and `aria-activedescendant`. A screen reader announces the number of suggestions and each added or removed token.
 */
export class BkComposer extends FormControl {
  static properties = {
    ...FormControl.properties,
    value: {},
    placeholder: {},
    enterKeyHint: { attribute: "enterkeyhint" },
    label: {},
    busy: { type: Boolean, reflect: true },
    sending: { type: Boolean, reflect: true },
    attached: { type: Boolean, reflect: true },
    optional: { type: Boolean, reflect: true },
    sendOn: { attribute: "send-on", reflect: true, useDefault: true },
    rows: { type: Number },
    maxRows: { type: Number, attribute: "max-rows" },
    maxlength: { type: Number },
    sendLabel: { attribute: "send-label" },
    stopLabel: { attribute: "stop-label" },
    triggers: {},
    inline: { type: Boolean, reflect: true },
    completions: { attribute: false },
    history: { type: Boolean, reflect: true },
    historyKey: { attribute: "history-key" },
    suggestions: { state: true },
    tokenList: { state: true },
    active: { state: true },
    dropping: { state: true },
  };

  /** The current text. */
  declare value: string;
  /** Hint text that shows while the field is empty. */
  declare placeholder: string | undefined;
  /** Label of the Enter key on a phone keyboard, like the native `enterkeyhint`: `enter`, `done`, `go`, `next`, `previous`, `search`, `send` (default `send`). */
  declare enterKeyHint: string;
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

  /** Characters that start a completion at the start of a word, for example `/@`. */
  declare triggers: string;
  /** The completions show in the box under the field, not in a popup. */
  declare inline: boolean;
  /** Returns the completions for what the user types after a trigger (sync or async). */
  declare completions: ((q: CompletionQuery) => CompletionOption[] | Promise<CompletionOption[]>) | undefined;
  /** ↑ and ↓ recall the messages sent before. */
  declare history: boolean;
  /** Keeps the history in the app state (entry `composer-history:<history-key>`). */
  declare historyKey: string | undefined;
  private declare suggestions: CompletionOption[];
  private declare tokenList: ComposerToken[];
  /** The text the token positions are for. */
  private tokenText = "";
  /** The history without `history-key`. */
  private sent: string[] = [];
  private stored = new StateController<string[]>(this, () => this.historyKey && `composer-history:${this.historyKey}`);
  /** Where the user is in the history (-1: at the draft), and the draft. */
  private recall = -1;
  private draft = "";
  private declare active: number;
  private declare dropping: boolean;
  /** The trigger and query the suggestions are for. */
  private token: CompletionQuery | null = null;
  /** The composer drops answers of earlier queries that come in late. */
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
    this.enterKeyHint = "";
    this.sending = false;
    this.inline = false;
    this.attached = false;
    this.optional = false;
    this.sendOn = "enter";
    this.rows = 1;
    this.maxRows = 12;
    this.triggers = "";
    this.suggestions = [];
    this.tokenList = [];
    this.active = -1;
    this.dropping = false;
    this.history = false;
  }

  /** The tokens in the text (mentions, files, commands), in order. */
  get tokens(): ComposerToken[] {
    return this.tokenList.map((t) => ({ ...t }));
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
      color: inherit; font: inherit; font-size: var(--bk-composer-font-size, var(--bk-type-body)); line-height: var(--bk-line-height-body);
      field-sizing: content; overflow-y: auto;
      min-height: calc(var(--_bk-composer-rows) * 1lh + 2 * var(--bk-composer-input-padding-block, var(--bk-space-1)));
      max-height: calc(var(--_bk-composer-max-rows) * 1lh + 2 * var(--bk-composer-input-padding-block, var(--bk-space-1)));
    }
    textarea:disabled { cursor: not-allowed; }
    /* Tokens: the text shows in a mirror under the field, with the tokens tinted; the field keeps the caret and the
       selection on top. Both have the same box, font and gutter, so the lines break at the same places. */
    .field { position: relative; display: grid; min-width: 0; }
    textarea, .mirror { scrollbar-gutter: stable; }
    .mirror {
      position: absolute; inset: 0; margin: 0; overflow: hidden; pointer-events: none;
      padding: var(--bk-composer-input-padding-block, var(--bk-space-1)) var(--bk-composer-input-padding-inline, var(--bk-space-2));
      font: inherit; font-size: var(--bk-composer-font-size, var(--bk-type-body)); line-height: var(--bk-line-height-body);
      white-space: pre-wrap; overflow-wrap: break-word; color: inherit;
    }
    .mirror[hidden] { display: none; }
    textarea.tokens { color: transparent; caret-color: var(--bk-field-fg, var(--bk-text)); }
    textarea.tokens::selection { color: transparent; background: color-mix(in oklch, var(--bk-accent-solid) 30%, transparent); }
    .token {
      border-radius: var(--bk-radius-xs); box-decoration-break: clone; -webkit-box-decoration-break: clone;
      background: var(--bk-composer-token-bg, var(--bk-prose-mention-bg, var(--bk-accent-soft)));
      color: var(--bk-composer-token-fg, var(--bk-prose-mention-fg, var(--bk-accent-text)));
    }
    @media (forced-colors: active) { textarea.tokens { color: CanvasText; } .mirror { display: none; } .token { background: Mark; } }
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
      --_bk-popup-max-height: var(--bk-composer-completions-max-height, var(--bk-popup-height-md));
      --_bk-popup-max-width: var(--bk-composer-completions-max-width, var(--bk-popup-width-lg));
      --_bk-popup-offset: var(--bk-space-1);
      min-width: max(var(--bk-popup-min-width), min(var(--_bk-composer-box-width, 0px), var(--bk-composer-completions-max-width, var(--bk-popup-width-lg))));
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
    const lead = this.value.length - this.value.trimStart().length;
    const tokens = this.tokenList.map((t) => ({ ...t, start: t.start - lead, end: t.end - lead })).filter((t) => t.start >= 0 && t.end <= value.length);
    if (!emitDetail<ComposerSendDetail>(this, "send", { value, tokens }, true)) return false;
    if (this.history && value) this.remember(value);
    this.recall = -1;
    this.value = "";
    this.growFallback();
    return true;
  }

  private onInput(e: Event) {
    // The native input event is composed and reaches outside listeners itself; this runs first.
    const el = e.target as HTMLTextAreaElement;
    this.moveTokens(this.value, el.value);
    this.value = el.value;
    this.recall = -1;
    this.growFallback();
    this.findToken(el);
  }

  /** Keeps the tokens on their text after an edit: tokens after the edit move, a token the edit touches becomes text. */
  private moveTokens(before: string, after: string) {
    if (!this.tokenList.length || before === after) return;
    let p = 0;
    while (p < before.length && p < after.length && before[p] === after[p]) p++;
    let q = 0;
    while (q < before.length - p && q < after.length - p && before[before.length - 1 - q] === after[after.length - 1 - q]) q++;
    const editEnd = before.length - q;
    const delta = after.length - before.length;
    const kept: ComposerToken[] = [];
    for (const t of this.tokenList) {
      if (t.end <= p) kept.push(t);
      else if (t.start >= editEnd) kept.push({ ...t, start: t.start + delta, end: t.end + delta });
      else announce(this.i18n.t("composerTokenRemoved", { label: t.label }));
    }
    this.tokenList = kept;
    this.tokenText = after;
  }

  /** The token at the caret: one that ends at it (`before`), starts at it (`after`) or holds it (`inside`). */
  private tokenAt(caret: number, side: "before" | "after" | "inside") {
    return this.tokenList.find((t) => (side === "before" ? t.end === caret : side === "after" ? t.start === caret : t.start < caret && caret < t.end));
  }

  /** Removes a token as one unit, as an edit of the user (undo works where the browser allows it). */
  private removeToken(el: HTMLTextAreaElement, t: ComposerToken) {
    el.setSelectionRange(t.start, t.end);
    // execCommand keeps the edit in the undo history of the field; setRangeText where it is gone.
    if (!document.execCommand?.("delete")) {
      el.setRangeText("", t.start, t.end, "end");
      el.dispatchEvent(new InputEvent("input", { bubbles: true, composed: true, inputType: "deleteContentBackward" }));
    }
  }

  /** A caret inside a token goes to its nearest end. */
  private snapCaret() {
    const el = this.control;
    if (!el || !this.tokenList.length || el.selectionStart !== el.selectionEnd) return;
    const t = this.tokenAt(el.selectionStart, "inside");
    if (!t) return;
    const to = el.selectionStart - t.start < t.end - el.selectionStart ? t.start : t.end;
    el.setSelectionRange(to, to);
  }

  /** The history: newest last. */
  private get past(): string[] {
    return (this.historyKey ? this.stored.value : this.sent) ?? [];
  }

  private remember(value: string) {
    const list = this.past.filter((v) => v !== value);
    list.push(value);
    const next = list.slice(-HISTORY_SIZE);
    if (this.historyKey) this.stored.set(next);
    else this.sent = next;
  }

  /** Shows an entry of the history (or the draft) as if the user typed it. */
  private showRecall(el: HTMLTextAreaElement, text: string) {
    const recall = this.recall;
    this.value = text;
    this.tokenList = [];
    el.value = text;
    el.setSelectionRange(text.length, text.length);
    el.dispatchEvent(new Event("input", { bubbles: true, composed: true }));
    // The input above is no edit of the user: the place in the history stays.
    this.recall = recall;
  }

  /** ↑ / ↓ in the history. Returns true when it handled the key. */
  private walkHistory(el: HTMLTextAreaElement, dir: -1 | 1) {
    const past = this.past;
    if (!this.history || !past.length || el.selectionStart !== el.selectionEnd) return false;
    const caret = el.selectionStart;
    const text = el.value;
    if (dir === -1) {
      // Only on the first line: elsewhere ↑ moves the caret.
      if (caret > 0 && text.lastIndexOf("\n", caret - 1) !== -1) return false;
      if (this.recall < 0) {
        this.draft = text;
        this.recall = past.length;
      }
      if (this.recall === 0) return true;
      this.recall--;
      this.showRecall(el, past[this.recall]);
      return true;
    }
    if (this.recall < 0 || text.indexOf("\n", caret) !== -1) return false;
    const next = this.recall + 1;
    this.showRecall(el, next >= past.length ? this.draft : past[next]);
    this.recall = next >= past.length ? -1 : next;
    return true;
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
    const before = this.value;
    this.value = text.slice(0, max);
    this.moveTokens(before, this.value);
    if (option.token && token.start + option.value.length <= this.value.length) {
      const t = { trigger: token.trigger, value: option.value, label: option.label, start: token.start, end: token.start + option.value.length };
      this.tokenList = [...this.tokenList, t].sort((a, b) => a.start - b.start);
      this.tokenText = this.value;
      announce(this.i18n.t("composerTokenAdded", { label: option.label }));
    }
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
    const el = e.target as HTMLTextAreaElement;
    const plain = !e.isComposing && !e.defaultPrevented && !e.altKey && !e.ctrlKey && !e.metaKey;
    if (plain && this.tokenList.length && el.selectionStart === el.selectionEnd) {
      const caret = el.selectionStart;
      const rtl = getComputedStyle(el).direction === "rtl";
      const back = rtl ? "ArrowRight" : "ArrowLeft";
      const fwd = rtl ? "ArrowLeft" : "ArrowRight";
      const hit = e.key === "Backspace" ? this.tokenAt(caret, "before") ?? this.tokenAt(caret, "inside")
        : e.key === "Delete" ? this.tokenAt(caret, "after") ?? this.tokenAt(caret, "inside") : undefined;
      if (hit) {
        e.preventDefault();
        this.removeToken(el, hit);
        return;
      }
      const over = !e.shiftKey && (e.key === back ? this.tokenAt(caret, "before") : e.key === fwd ? this.tokenAt(caret, "after") : undefined);
      if (over) {
        e.preventDefault();
        const to = e.key === back ? over.start : over.end;
        el.setSelectionRange(to, to);
        return;
      }
    }
    if (plain && !e.shiftKey && this.history && (e.key === "ArrowUp" || e.key === "ArrowDown")) {
      if (this.walkHistory(el, e.key === "ArrowUp" ? -1 : 1)) {
        e.preventDefault();
        return;
      }
    }
    if (e.key === "Escape" && this.recall >= 0 && !e.isComposing) {
      e.preventDefault();
      e.stopPropagation();
      this.showRecall(el, this.draft);
      this.recall = -1;
      return;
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
      panel.style.setProperty("--_bk-composer-box-width", `${box.offsetWidth}px`);
      this.stopAnchor = anchorPopover(panel, box, { placement: "top-start", offset: popupOffset(panel) });
    } else if (!this.suggesting && panel.matches(":popover-open")) {
      panel.hidePopover();
      this.stopAnchor?.();
      this.stopAnchor = undefined;
    }
    if (this.suggesting) revealInside(panel.querySelector(".active"), this);
  }

  /** The text with the tokens marked, for the mirror under the field. */
  private renderMirror() {
    if (!this.tokenList.length) return nothing;
    const parts: unknown[] = [];
    let at = 0;
    for (const t of this.tokenList) {
      parts.push(this.value.slice(at, t.start), html`<span class="token" part="token">${this.value.slice(t.start, t.end)}</span>`);
      at = t.end;
    }
    // A last empty line needs a character to take its height.
    parts.push(`${this.value.slice(at)}\u200b`);
    return parts;
  }

  private onScroll(e: Event) {
    const mirror = this.renderRoot.querySelector<HTMLElement>(".mirror");
    if (mirror) mirror.scrollTop = (e.target as HTMLElement).scrollTop;
  }

  protected willUpdate(changed: PropertyValues) {
    super.willUpdate?.(changed);
    // A value set from outside (send, reset, the app): the tokens whose text is gone are gone.
    if (changed.has("value") && this.value !== this.tokenText && this.tokenList.length) {
      this.tokenList = this.tokenList.filter((t) => this.value.slice(t.start, t.end) === t.value);
      this.tokenText = this.value;
    }
  }

  render() {
    const empty = !this.value.trim() && !this.attached && !this.optional;
    const disabled = this.isDisabled;
    const rows = styleMap({ "--_bk-composer-rows": String(this.rows || 1), "--_bk-composer-max-rows": String(this.maxRows || 12) });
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
      <div class="field">
      <div class="mirror" aria-hidden="true" ?hidden=${!this.tokenList.length}>${this.renderMirror()}</div>
      <textarea part="input" id="control" class=${this.tokenList.length ? "tokens" : ""} .value=${live(this.value)} name=${ifDefined(this.name || undefined)}
        rows=${this.rows || 1} style=${rows} placeholder=${ifDefined(this.placeholder)} ?disabled=${disabled} ?required=${this.required}
        maxlength=${ifDefined(this.maxlength)}
        aria-label=${name} enterkeyhint=${this.enterKeyHint || "send"}
        aria-autocomplete=${this.triggers ? "list" : nothing} aria-controls=${this.triggers ? listId : nothing}
        aria-haspopup=${this.triggers && !this.inline ? "listbox" : nothing}
        aria-activedescendant=${ifDefined(activeId)}
        @input=${this.onInput} @change=${this.onChange} @keydown=${this.onKeydown} @paste=${this.onPaste}
        @click=${this.snapCaret} @keyup=${this.snapCaret} @scroll=${this.onScroll}
        @blur=${() => this.closeSuggestions()}></textarea>
      </div>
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
