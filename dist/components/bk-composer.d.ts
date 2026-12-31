import { type PropertyValues } from "lit";
import { type ListboxOption } from "../internal/options.js";
import { type DictateDetail, type DictationState } from "../internal/dictation.js";
import { FormControl } from "../internal/form-control.js";
import "./bk-button.js";
import "../icons/set/mic.js";
import "../icons/set/send.js";
import "../icons/set/stop.js";
import "#bk/i18n/parts/en/components/bk-composer.js";
import "#bk/i18n/parts/de/components/bk-composer.js";
/** The state of a dictation: `ready` offers it, `starting` waits for the microphone, `recording` runs, `finishing` waits for the last words. */
export type ComposerDictation = DictationState;
/** The detail of `dictate`: `active` is true when the user starts the dictation, false when the user stops it. */
export type ComposerDictateDetail = DictateDetail;
export interface ComposerSendDetail {
    /** The text to send, trimmed. */
    value: string;
    /** The tokens in the text (mentions, files, commands), in order. `start` and `end` are positions in `value`. */
    tokens: ComposerToken[];
}
/** A chosen completion that is one unit in the text: a mention, a file, a command. */
export interface ComposerToken {
    /** The trigger character that the user chose it with ("@"). */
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
/** What the user types a completion for: the trigger character, the text after it, and where it starts. */
export interface CompletionQuery {
    trigger: string;
    query: string;
    /** Index of the trigger character in the text (0: at the start of the message). */
    start: number;
}
/** A completion: an option row. `value` is the text that replaces the trigger and the query. `token` makes it one unit in the text. */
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
 * The input box of a chat. It has a text field that grows with its content, a toolbar row under the
 * field, and a send button.
 *
 * ```html
 * <bk-composer placeholder="Write a message…" @send=${(e) => post(e.detail.value)}>
 *   <bk-button variant="ghost" slot="start" icon="attach-file" label="Attach files"></bk-button>
 *   <bk-select slot="end" aria-label="Model" size="sm" value="large">…</bk-select>
 * </bk-composer>
 * ```
 *
 * - Enter sends the message. Shift+Enter starts a new line. With `send-on="mod-enter"`, Ctrl+Enter (⌘+Enter
 *   on Apple devices) sends the message and Enter starts a new line (for long texts). An input method
 *   that is composing (IME) keeps its Enter.
 * - Sending fires a cancelable `send` event with `{ value }` (trimmed). If no listener cancels the event,
 *   the field empties and keeps the focus. Cancel the event to keep the text (for example when the app
 *   cannot send now). The send button is disabled while the text is empty or has only spaces. Set
 *   `attached` while the message has attachments: then the composer also sends without text (`value` is "").
 *   With `optional`, the text can stay empty and the composer always sends (a first message that the user can omit).
 * - `busy` means the app writes a reply. A stop button shows before the send button and fires
 *   `stop`. The user can still send (a message that the app adds to the running turn). Cancel `send` if the
 *   app does not allow that.
 * - `sending` means the app saves the message now. The send button shows a spinner and the composer
 *   does not send a second time. The user can still edit the text. To keep the text until the app saves it,
 *   cancel `send`, set `sending`, and empty `value` when the save is done.
 * - `maxlength` limits the text as on a `<textarea>`: the field accepts no more characters.
 * - `autofocus` focuses the field when the composer renders for the first time and each time it connects again, for
 *   example a reply box that opens under a message. In a `<bk-dialog>`, the dialog focuses it when it opens.
 * - **Cancel**: with `cancelable`, a Cancel button shows before the send button, and Esc fires `cancel` too (when no
 *   suggestions show). Use it for a box that the user opened for one task, for example to edit or to answer a message:
 *   the app closes the box on `cancel`. The composer does not change its text. `cancel-label` overrides the text of the
 *   button. `cancel` is a lifecycle event as on `<dialog>`: it does not bubble. So the `cancel` listener of a surrounding
 *   `<bk-dialog>` or of a form guard does not get it. Listen on the composer. Esc that fires `cancel` calls
 *   `preventDefault()`: a surrounding dialog stays open.
 * - **Insert text**: `setRangeText()` replaces a range of the text as on a `<textarea>`, for example to add a quote at
 *   the end: `composer.setRangeText(quote, composer.value.length, composer.value.length, "end")`. Tokens after the
 *   range move with their text. To read and empty the text, use `value`.
 * - **Without the send button**: `hide-send` makes the composer a field of a larger form, for example a prompt above
 *   the button of the form. Then the composer sends nothing from the keyboard: Enter and Shift+Enter start a new line,
 *   as in a `<textarea>`, and `send-on` has no effect. Ctrl+Enter (⌘+Enter on Apple devices) submits the form that
 *   contains the composer, as its default button does. Without a form, the key does nothing. The form gets `value` under
 *   `name`, and the composer keeps the text after a submit. The stop button of `busy`, Cancel and the microphone stay.
 *   `sending`, `attached`, `optional` and `send-label` only concern sending: show the progress on the button of the form.
 *   `send()` still works. `history` saves only what `send()` sends. A toolbar without content takes no space.
 * - **Errors**: an invalid composer (`required` and empty, `setCustomValidity()`) shows its message under the box after a
 *   submit attempt or `reportValidity()`, as the other fields do.
 * - The field grows from `rows` lines (default 1) to `max-rows` (default 12) lines, then it scrolls.
 * - Slots: `header` above the field (attachment chips), `start` at the start of the toolbar
 *   (attach, mode), `end` at the end before the buttons (model select, context meter).
 * - **A region above the field**: the `above` slot is a strip at the top of the box. It has its own surface
 *   from edge to edge. Use it for what belongs to the box but not to the draft: the
 *   state of the running turn, a queue, a notice. The strip is a tray under the field: the field
 *   keeps its round top corners and its border on the strip, and the strip shows in the corners.
 * - **A narrow box**: the toolbar is a size container, so its controls change with its width.
 *   `<bk-button collapse>` shows only its icon, and the container queries of a control apply. When
 *   the controls still need more space, the `end` group moves to a row of its own. Nothing overlaps.
 * - **Completion**: `triggers` lists the characters that start a completion at the start of a word (`/@`:
 *   commands and mentions). While the user types `/re`, the `completions` function receives
 *   `{ trigger: "/", query: "re", start }` and returns option rows (synchronously or as a promise; `group`,
 *   `icon` and `description` as in `<bk-listbox>`). The rows show in a popup above the box. The field keeps
 *   the focus (`aria-activedescendant`, `aria-haspopup="listbox"`). A polite announcement says how many
 *   suggestions show, because a textarea has no combobox role and no `aria-expanded`. ↑/↓ move, Enter or Tab choose, Esc closes. When the user
 *   already typed the whole word (`/compact` and the value of the highlighted option is `/compact`), Enter sends. Choosing fires a
 *   cancelable `complete`. If the app does not cancel it, the `value` of the option and a space replace the typed text.
 *   With `inline`, the completions show in the box under the field, and the box grows with them.
 *   Use it where a popup has no space: a composer in a frame that is as large as its content.
 * - **Tokens**: a completion with `token: true` (`{ value: "@mina", label: "Mina Okafor", token: true }`)
 *   is one unit in the text. It shows tinted like a mention. Backspace or Delete next to it
 *   removes the whole token, ← and → move over it, and the caret does not go into it. `tokens` lists the tokens
 *   (`{ trigger, value, label, start, end }`), and `send` passes them in `detail.tokens`. An edit
 *   inside a token (a paste over it) turns it into plain text. The field stays a textarea: the form value
 *   is the plain text, and paste and input methods work as usual. Screen readers announce "Mina Okafor
 *   added" and "Mina Okafor removed" (i18n `composerTokenAdded`, `composerTokenRemoved`).
 * - **History**: with `history`, ↑ in an empty field or on the first line recalls the messages sent
 *   before. ↓ on the last line goes forward again and back to the draft. Esc goes back to the
 *   draft. `history-key` saves the history in the app state (entry `composer-history:<key>`, see
 *   `<bk-app-state>`). Without it, the history lasts as long as the element.
 * - **Attachments**: files that the user pastes into the field or drops on the box fire `attach` with
 *   `{ files }`. The box shows a drop target while the user drags files over it. A paste that also
 *   contains text (some screenshot tools copy both) pastes the text too. Show the files as chips
 *   (`<bk-chip removable>`, a thumbnail or spinner in its `start`) in the `header` slot.
 *
 * - **Dictation**: `dictation="ready"` shows a microphone button before the send button. The button fires `dictate` with
 *   `{ active: true }`. The app records and sets the state: `starting`, `recording`, `finishing`, then `ready`. The
 *   composer does not use the microphone. While the app records, it writes the recognised text to `value` and the
 *   loudness to `levels` (one number from 0 to 1 for each bar, the newest last). The text shows in italics, and a
 *   waveform takes the free space of the toolbar. The `end` slot and the stop button of `busy` are hidden. A
 *   button stops the dictation (`dictate` with `{ active: false }`), and the text stays in the field for a check. The
 *   user can also send at once: the app then finishes the recording before it sends. Cancel `send` for that.
 *
 * The caret works as in a `<textarea>`: `selectionStart`, `selectionEnd`, `setSelectionRange()`, `select()`.
 * The element is form-associated, like a text field: `name`, `value`, `required`, `disabled` (also from a
 * disabled fieldset), `<label for>`, form reset and state restore (a draft comes back on back
 * navigation) all work. Enter does not submit the form: a composer sends with `send` (see `hide-send`). `disabled`
 * disables the field and the built-in buttons, not the controls in the slots. Disable those too.
 *
 * The box is the field box (border, radius and focus halo of the shared field tokens). The composer
 * is a control, not a container. Put it where the app needs it (under a `bk-message-list`).
 *
 * @slot above - A strip at the top of the box with its own surface, for example the state of the running turn or a notice.
 * @slot header - Content above the field, for example chips of attached files.
 * @slot start - Toolbar items at the start (attach button, mode menu).
 * @slot end - Toolbar items at the end, before the stop and send buttons (model select, meter).
 * @csspart box - The bordered box.
 * @csspart above - The strip of the `above` slot.
 * @csspart header - Wrapper element of the `header` slot.
 * @csspart input - The native `<textarea>`.
 * @csspart toolbar - The row under the field.
 * @csspart error - The validation message under the box.
 * @csspart send-button - The send button (`bk-button`).
 * @csspart stop-button - The stop button of `busy` (`bk-button`).
 * @csspart dictate-button - The button of `dictation` that starts or stops the recording (`bk-button`).
 * @csspart waveform - The waveform of a recording.
 * @csspart cancel-button - The Cancel button of `cancelable` (`bk-button`).
 * @cssprop --bk-composer-bg - Background of the box (default --bk-field-bg, else --bk-field-surface).
 * @cssprop --bk-composer-border - Border colour of the box (default --bk-field-border, else --bk-line-strong).
 * @cssprop --bk-composer-radius - Corner radius of the box (default --bk-radius-lg).
 * @cssprop --bk-composer-shadow - Shadow of the box (default --bk-field-shadow, else --bk-shadow-control).
 * @cssprop --bk-composer-padding - Space between the box and its content (default --bk-space-2).
 * @cssprop --bk-composer-gap - Space between header, field and toolbar (default --bk-space-1).
 * @cssprop --bk-composer-above-bg - Background of the `above` strip (default --bk-layer-sunken-bg).
 * @cssprop --bk-composer-above-fg - Text colour of the `above` strip (default --bk-text-muted).
 * @cssprop --bk-composer-above-padding-block - Block padding of the `above` strip (default --bk-space-1-5).
 * @cssprop --bk-composer-above-padding-inline - Inline padding of the `above` strip (default: its text starts where the text of the field starts, and a control at its end is above the send button).
 * @cssprop --bk-composer-input-padding-block - Block padding of the field (default --bk-space-1).
 * @cssprop --bk-composer-input-padding-inline - Inline padding of the field (default --bk-space-2).
 * @cssprop --bk-composer-font-size - Size of the text (default --bk-type-body).
 * @cssprop --bk-composer-toolbar-gap - Gap between toolbar items (default --bk-space-1).
 * @cssprop --bk-composer-header-gap - Gap between the items of the `header` region, for example attachments (default --bk-space-cluster).
 * @cssprop --bk-composer-dictation-fg - Text colour while the app records (default --bk-text-muted).
 * @cssprop --bk-composer-waveform-fg - Colour of the waveform (default --bk-text-muted).
 * @cssprop --bk-composer-waveform-gap - Space between the bars of the waveform (default --bk-space-1).
 * @cssprop --bk-composer-drop-border - Border of the box while files are dragged over it (default --bk-accent-solid).
 * @cssprop --bk-composer-drop-bg - Background of the box while files are dragged over it (default --bk-accent-soft).
 * @cssprop --bk-composer-completions-max-height - Height of the completions before they scroll (default --bk-popup-height-md).
 * @cssprop --bk-composer-completions-max-width - Maximum width of the completions (default --bk-popup-width-lg).
 * @cssprop --bk-field-* - Shared field tokens: border-hover, border-focus, focus-ring, placeholder, disabled-bg.
 * @cssprop --bk-composer-completions-border - Line between the field and the completions of `inline` (default --bk-line).
 * @cssprop --bk-composer-token-bg - Background of a token (default --bk-prose-mention-bg, else --bk-accent-soft).
 * @cssprop --bk-composer-token-fg - Text colour of a token (default --bk-prose-mention-fg, else --bk-accent-text).
 * @csspart token - A token in the text.
 * @csspart completions - The completions (role=listbox): a popup, or a list in the box with `inline`.
 * @fires {CustomEvent<ComposerCompleteDetail>} complete - The user chose a completion. `detail` is `{ option, trigger, query, start }`. The event is cancelable: if the app cancels it, the text stays as typed. The event bubbles.
 * @fires {CustomEvent<ComposerAttachDetail>} attach - The user pasted files into the field or dropped files on the box (`detail.files`). The event bubbles.
 * @fires {CustomEvent<ComposerSendDetail>} send - The user sends the text (Enter or the send button). The event is cancelable. `detail.value` is the trimmed text and `detail.tokens` are the tokens in it. If the app does not cancel the event, the field empties.
 * @fires {CustomEvent<ComposerDictateDetail>} dictate - The user pressed the microphone button (`detail.active` is true) or the button that stops the dictation (false). The event bubbles.
 * @fires {Event} stop - The user pressed the stop button of `busy`.
 * @fires {Event} cancel - With `cancelable`: the user pressed Esc (no suggestions show) or the Cancel button. Does not bubble, as the `cancel` of `<dialog>`.
 * @fires {Event} input - Fires on every edit.
 * @fires {Event} change - Fires when the user commits an edit (blur).
 *
 * @tag bk-composer
 * @keyboard Enter - Send the message. With `send-on="mod-enter"` or `hide-send`: start a new line.
 * @keyboard Shift + Enter - Start a new line.
 * @keyboard Ctrl + Enter - With `send-on="mod-enter"`: send the message. With `hide-send`: submit the form (⌘ + Enter on a Mac).
 * @keyboard ↓, ↑ - In the suggestions: move down or up. With `history` at the edge of the text: show the previous or next sent message.
 * @keyboard Enter, Tab - Choose the highlighted suggestion.
 * @keyboard Escape - Close the suggestions. After the user moves through the history, restore the draft. Else, with `cancelable`: fire `cancel`.
 * @keyboard Backspace, Delete - Next to a token: remove the whole token.
 * @keyboard ←, → - Next to a token: move over it.
 * @a11y The text area gets its name from an outer `<label for>`, the `aria-label` of the host, `label` or i18n `composerLabel`. With `triggers`, it refers to the `listbox` of suggestions through `aria-controls` and `aria-activedescendant`. A screen reader announces the number of suggestions and each added or removed token. An invalid field has `aria-invalid` and its message as the description.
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
        hideSend: {
            type: BooleanConstructor;
            attribute: string;
            reflect: boolean;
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
        dictation: {
            reflect: boolean;
        };
        levels: {
            attribute: boolean;
            hasChanged: (value: unknown, oldValue: unknown) => boolean;
        };
        dictateLabel: {
            attribute: string;
        };
        dictateStopLabel: {
            attribute: string;
        };
        autofocus: {
            type: BooleanConstructor;
        };
        cancelable: {
            type: BooleanConstructor;
            reflect: boolean;
        };
        cancelLabel: {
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
    /** Label of the Enter key on a phone keyboard, like the native `enterkeyhint`: `enter`, `done`, `go`, `next`, `previous`, `search`, `send` (default `send`, with `hide-send` `enter`). */
    enterKeyHint: string;
    /** Accessible name of the field when no `<label for>` names it (default: i18n `composerLabel`). */
    label: string | undefined;
    /** The app writes a reply. It shows the stop button. */
    busy: boolean;
    /** The app saves the message. The send button shows a spinner and the composer does not send. */
    sending: boolean;
    /** The message has attachments. The composer also sends without text. */
    attached: boolean;
    /** The text can stay empty. The composer also sends without text. */
    optional: boolean;
    /** `enter` (default): Enter sends and Shift+Enter starts a new line. `mod-enter`: Ctrl/⌘+Enter sends and Enter starts a new line. */
    sendOn: "enter" | "mod-enter";
    /** Shows no send button: the composer is a field of a form that has its own button. Ctrl/⌘+Enter submits the form. */
    hideSend: boolean;
    /** Number of lines that the field shows when empty (default 1). */
    rows: number;
    /** Maximum number of lines before the field scrolls (default 12). */
    maxRows: number;
    /** Maximum number of characters in the field, like `maxlength` of a `<textarea>`. */
    maxlength: number | undefined;
    /** Accessible name and tooltip of the send button (default: i18n `composerSend`). */
    sendLabel: string | undefined;
    /** Accessible name and tooltip of the stop button (default: i18n `composerStop`). */
    stopLabel: string | undefined;
    /** Offers dictation and shows its state: `ready`, `starting`, `recording` or `finishing`. The app sets it. */
    dictation: ComposerDictation | undefined;
    /** Loudness of the recording, 0 to 1 for each bar of the waveform, the newest last. */
    levels: readonly number[];
    /** Accessible name and tooltip of the microphone button (default: i18n `dictate`). */
    dictateLabel: string | undefined;
    /** Accessible name and tooltip of the button that stops the dictation (default: i18n `dictateStop`). */
    dictateStopLabel: string | undefined;
    /** Focuses the field when the composer renders for the first time and when it connects again. */
    autofocus: boolean;
    /** Shows a Cancel button, and Esc fires `cancel` (for example to close the box of an edit or an answer). */
    cancelable: boolean;
    /** Text of the Cancel button of `cancelable` (default: i18n `cancel`). */
    cancelLabel: string | undefined;
    /** Characters that start a completion at the start of a word, for example `/@`. */
    triggers: string;
    /** The completions show in the box under the field, not in a popup. */
    inline: boolean;
    /** Returns the completions for what the user types after a trigger (synchronously or asynchronously). */
    completions: ((q: CompletionQuery) => CompletionOption[] | Promise<CompletionOption[]>) | undefined;
    /** ↑ and ↓ recall the messages sent before. */
    history: boolean;
    /** Saves the history in the app state (entry `composer-history:<history-key>`). */
    historyKey: string | undefined;
    private suggestions;
    private tokenList;
    /** The text the token positions are for. */
    private tokenText;
    /** The history without `history-key`. */
    private sent;
    private stored;
    /** The position of the user in the history (-1: at the draft), and the draft. */
    private recall;
    private draft;
    private active;
    private dropping;
    /** The trigger and query the suggestions are for. */
    private token;
    /** The composer ignores answers of earlier queries that arrive late. */
    private ask;
    /** The number of suggestions that the last announcement named (0: none showed). */
    private announced;
    private stopAnchor?;
    /** The next update scrolls the active option into view (the arrow keys set it). */
    private reveal;
    private readonly key;
    private i18n;
    private slots;
    /** Initial value. A form reset restores it. It defaults to the `value` attribute. */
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
    /** Selects a range of the text or sets the caret, like `HTMLTextAreaElement.setSelectionRange()`. */
    setSelectionRange(start: number, end: number, direction?: "forward" | "backward" | "none"): void;
    /** Selects all of the text. */
    select(): void;
    /**
     * Replaces a range of the text, like `HTMLTextAreaElement.setRangeText()`. Without `start` and `end`, it replaces the
     * selection. `selectionMode` (`select`, `start`, `end`, `preserve`) places the selection after the change. Tokens
     * after the range move with their text; a token in the range becomes text. As on the platform, the composer fires no
     * `input` and does not cut the text at `maxlength`.
     */
    setRangeText(replacement: string, start?: number, end?: number, selectionMode?: SelectionMode): void;
    /** Sends the text like Enter. It fires `send`, then empties the field unless the app cancelled the event. Returns false if the composer sent nothing. */
    send(): boolean;
    private onInput;
    /** Keeps the tokens on their text after an edit. Tokens after the edit move. A token that the edit changes becomes text. */
    private moveTokens;
    /** The token at the caret: one that ends at it (`before`), starts at it (`after`) or contains it (`inside`). */
    private tokenAt;
    /** Removes a token as one unit, like an edit of the user (undo works where the browser allows it). */
    private removeToken;
    /** A caret inside a token moves to the nearest end of the token. */
    private snapCaret;
    /** The history: newest last. */
    private get past();
    private remember;
    /** Shows an entry of the history (or the draft) as if the user typed it. */
    private showRecall;
    /** ↑ / ↓ in the history. Returns true when it handled the key. */
    private walkHistory;
    /** The trigger word that contains the caret, if any: a trigger at the start of the text or after a space, then no spaces. */
    private findToken;
    private closeSuggestions;
    private get suggesting();
    /** Chooses a completion. It fires `complete`, then replaces the trigger word with the value. */
    private choose;
    private onPaste;
    private hasFiles;
    private onDragOver;
    private onDragLeave;
    private onDrop;
    private onChange;
    private onKeydown;
    /** The send button. After sending, the caret moves back to the (now empty) field. */
    private onSendClick;
    /** A dictation writes into the field, or is about to. */
    private get dictating();
    private get recording();
    /** The microphone button, or the button that stops the recording. The caret moves to the field, so Enter sends. */
    private onDictate;
    private onStop;
    /** Esc or the Cancel button of `cancelable`: a lifecycle event, as the `cancel` of `<dialog>` (no bubbling). */
    private onCancel;
    /** A click on the empty parts of the box moves the caret into the field. */
    private onBoxPointerDown;
    /** In browsers without `field-sizing` (Firefox): sets the height from the content. */
    private growFallback;
    private static fieldSizing;
    protected firstUpdated(changed: PropertyValues): void;
    /**
     * A textarea has no combobox role (ARIA in HTML), so it cannot set `aria-expanded`. A polite
     * announcement says that suggestions show and how many, each time the number changes.
     */
    private announceCount;
    protected updated(changed: PropertyValues): void;
    /** The text with the tokens marked, for the mirror under the field. */
    private renderMirror;
    private onScroll;
    protected willUpdate(changed: PropertyValues): void;
    /** New dictated text leaves the caret and the view where they are (`keepDictationPlace`). */
    private keepPlace;
    /** A recording hides the `end` slot and the stop button: a focus in them moves to the field. */
    private keepFocus;
    render(): import("lit-html").TemplateResult<1>;
}
declare global {
    interface HTMLElementTagNameMap {
        "bk-composer": BkComposer;
    }
}
//# sourceMappingURL=bk-composer.d.ts.map