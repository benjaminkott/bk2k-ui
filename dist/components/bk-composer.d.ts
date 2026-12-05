import { type PropertyValues } from "lit";
import { type ListboxOption } from "../internal/options.js";
import { FormControl } from "../internal/form-control.js";
import "./bk-button.js";
import "../icons/set/send.js";
import "../icons/set/stop.js";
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
export type CompletionOption = ListboxOption & {
    token?: boolean;
};
export interface ComposerCompleteDetail extends CompletionQuery {
    option: CompletionOption;
}
export interface ComposerAttachDetail {
    files: File[];
}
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
export declare class BkComposer extends FormControl {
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
        placeholder: {};
        enterKeyHint: {
            attribute: string;
        };
        label: {};
        busy: {
            type: BooleanConstructor;
            reflect: boolean;
        };
        sending: {
            type: BooleanConstructor;
            reflect: boolean;
        };
        attached: {
            type: BooleanConstructor;
            reflect: boolean;
        };
        optional: {
            type: BooleanConstructor;
            reflect: boolean;
        };
        sendOn: {
            attribute: string;
            reflect: boolean;
            useDefault: boolean;
        };
        rows: {
            type: NumberConstructor;
        };
        maxRows: {
            type: NumberConstructor;
            attribute: string;
        };
        maxlength: {
            type: NumberConstructor;
        };
        sendLabel: {
            attribute: string;
        };
        stopLabel: {
            attribute: string;
        };
        triggers: {};
        inline: {
            type: BooleanConstructor;
            reflect: boolean;
        };
        completions: {
            attribute: boolean;
        };
        history: {
            type: BooleanConstructor;
            reflect: boolean;
        };
        historyKey: {
            attribute: string;
        };
        suggestions: {
            state: boolean;
        };
        tokenList: {
            state: boolean;
        };
        active: {
            state: boolean;
        };
        dropping: {
            state: boolean;
        };
    };
    /** The current text. */
    value: string;
    /** Hint text that shows while the field is empty. */
    placeholder: string | undefined;
    /** Label of the Enter key on a phone keyboard, like the native `enterkeyhint`: `enter`, `done`, `go`, `next`, `previous`, `search`, `send` (default `send`). */
    enterKeyHint: string;
    /** Accessible name of the field when no `<label for>` names it (default: i18n `composerLabel`). */
    label: string | undefined;
    /** A reply is being written: shows the stop button. */
    busy: boolean;
    /** The app saves the message: the send button shows a spinner and nothing sends. */
    sending: boolean;
    /** The message has attachments: it sends without text too. */
    attached: boolean;
    /** The text may stay empty: it sends without one too. */
    optional: boolean;
    /** `enter` (default): Enter sends, Shift+Enter is a new line. `mod-enter`: Ctrl/⌘+Enter sends, Enter is a new line. */
    sendOn: "enter" | "mod-enter";
    /** Lines the field shows when empty (default 1). */
    rows: number;
    /** Most lines before the field scrolls (default 12). */
    maxRows: number;
    /** Most characters the field takes, like `maxlength` of a `<textarea>`. */
    maxlength: number | undefined;
    /** Accessible name and tooltip of the send button (default: i18n `composerSend`). */
    sendLabel: string | undefined;
    /** Accessible name and tooltip of the stop button (default: i18n `composerStop`). */
    stopLabel: string | undefined;
    /** Characters that start a completion at the start of a word, for example `/@`. */
    triggers: string;
    /** The completions show in the box under the field, not in a popup. */
    inline: boolean;
    /** Returns the completions for what the user types after a trigger (sync or async). */
    completions: ((q: CompletionQuery) => CompletionOption[] | Promise<CompletionOption[]>) | undefined;
    /** ↑ and ↓ recall the messages sent before. */
    history: boolean;
    /** Keeps the history in the app state (entry `composer-history:<history-key>`). */
    historyKey: string | undefined;
    private suggestions;
    private tokenList;
    /** The text the token positions are for. */
    private tokenText;
    /** The history without `history-key`. */
    private sent;
    private stored;
    /** Where the user is in the history (-1: at the draft), and the draft. */
    private recall;
    private draft;
    private active;
    private dropping;
    /** The trigger and query the suggestions are for. */
    private token;
    /** The composer drops answers of earlier queries that come in late. */
    private ask;
    /** The number of suggestions announced last (0: none showed). */
    private announced;
    private stopAnchor?;
    /** The next update scrolls the active option into view (set by the arrow keys). */
    private reveal;
    private readonly key;
    private i18n;
    private slots;
    /** Initial value, restored on form reset. Defaults to the `value` attribute. */
    defaultValue: string;
    constructor();
    /** The tokens in the text (mentions, files, commands), in order. */
    get tokens(): ComposerToken[];
    disconnectedCallback(): void;
    connectedCallback(): void;
    static styles: import("lit").CSSResult[];
    protected get control(): HTMLTextAreaElement | null;
    protected formValue(): string;
    protected resetValue(): void;
    protected restoreValue(state: string): void;
    /** Focuses the field. */
    focus(options?: FocusOptions): void;
    blur(): void;
    /** Start of the selection in the text, like `HTMLTextAreaElement.selectionStart`. */
    get selectionStart(): number | null;
    /** End of the selection in the text, like `HTMLTextAreaElement.selectionEnd`. */
    get selectionEnd(): number | null;
    /** Selects a range of the text or puts the caret, like `HTMLTextAreaElement.setSelectionRange()`. */
    setSelectionRange(start: number, end: number, direction?: "forward" | "backward" | "none"): void;
    /** Selects all of the text. */
    select(): void;
    /** Sends the text like Enter: fires `send`, then empties the field unless the event was cancelled. Returns false if nothing was sent. */
    send(): boolean;
    private onInput;
    /** Keeps the tokens on their text after an edit: tokens after the edit move, a token the edit touches becomes text. */
    private moveTokens;
    /** The token at the caret: one that ends at it (`before`), starts at it (`after`) or holds it (`inside`). */
    private tokenAt;
    /** Removes a token as one unit, as an edit of the user (undo works where the browser allows it). */
    private removeToken;
    /** A caret inside a token goes to its nearest end. */
    private snapCaret;
    /** The history: newest last. */
    private get past();
    private remember;
    /** Shows an entry of the history (or the draft) as if the user typed it. */
    private showRecall;
    /** ↑ / ↓ in the history. Returns true when it handled the key. */
    private walkHistory;
    /** The trigger word the caret is in, if any: a trigger at the start of the text or after a space, then no spaces. */
    private findToken;
    private closeSuggestions;
    private get suggesting();
    /** Chooses a completion: fires `complete`, then puts its value in place of the trigger word. */
    private choose;
    private onPaste;
    private hasFiles;
    private onDragOver;
    private onDragLeave;
    private onDrop;
    private onChange;
    private onKeydown;
    /** The send button: after sending, the caret goes back to the (now empty) field. */
    private onSendClick;
    private onStop;
    /** A click on the empty parts of the box puts the caret into the field. */
    private onBoxPointerDown;
    /** Browsers without `field-sizing` (Firefox): set the height from the content. */
    private growFallback;
    private static fieldSizing;
    protected firstUpdated(changed: PropertyValues): void;
    /**
     * A textarea takes no combobox role (ARIA in HTML), so it cannot say `aria-expanded`. A polite
     * announcement tells that suggestions show and how many, each time the number changes.
     */
    private announceCount;
    protected updated(changed: PropertyValues): void;
    /** The text with the tokens marked, for the mirror under the field. */
    private renderMirror;
    private onScroll;
    protected willUpdate(changed: PropertyValues): void;
    render(): import("lit-html").TemplateResult<1>;
}
declare global {
    interface HTMLElementTagNameMap {
        "bk-composer": BkComposer;
    }
}
//# sourceMappingURL=bk-composer.d.ts.map