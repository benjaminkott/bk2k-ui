import { type PropertyValues } from "lit";
import { type ListboxOption } from "../internal/options.js";
import { FormControl } from "../internal/form-control.js";
import "./bk-icon-button.js";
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
/**
 * The input box of a chat: a text field that grows with its content, a toolbar row under it and
 * a send button.
 *
 * ```html
 * <bk-composer placeholder="Write a message…" @send=${(e) => post(e.detail.value)}>
 *   <bk-icon-button slot="start" icon="attach-file" label="Attach files"></bk-icon-button>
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
 *   `icon` and `hint` as in `<bk-listbox>`). They show in a popup above the box; the field keeps
 *   focus (`aria-activedescendant`). ↑/↓ move, Enter or Tab choose, Esc closes. When the word is
 *   typed out already (`/compact` and the highlighted option's value is `/compact`), Enter sends. Choosing fires a
 *   cancelable `complete`; not cancelled, the option's `value` and a space replace what was typed.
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
 * @csspart send-button - The send button (`bk-icon-button`).
 * @csspart stop-button - The stop button of `busy` (`bk-icon-button`).
 * @cssprop --bk-composer-bg - Background of the box (default --bk-field-bg, else --bk-field-surface).
 * @cssprop --bk-composer-border - Border colour of the box (default --bk-field-border, else --bk-line-mid).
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
 * @csspart completions - The popup of the completions (role=listbox).
 * @fires complete - The user chose a completion; `detail` is `{ option, trigger, query, start }`. Cancelable: cancelled, the text stays as typed. Bubbles.
 * @fires attach - Files were pasted into the field or dropped on the box; `detail.files`. Bubbles.
 * @fires send - The user sends the text (Enter or the send button). Cancelable; `detail.value` is the trimmed text. Not cancelled: the field empties.
 * @fires stop - The stop button of `busy` was pressed.
 * @fires input - On every edit.
 * @fires change - When an edit is committed (blur).
 *
 * @tag bk-composer
 */
export declare class BkComposer extends FormControl {
    static properties: {
        name: {
            reflect: boolean;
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
        label: {};
        busy: {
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
        };
        rows: {
            type: NumberConstructor;
        };
        maxRows: {
            type: NumberConstructor;
            attribute: string;
        };
        sendLabel: {
            attribute: string;
        };
        stopLabel: {
            attribute: string;
        };
        triggers: {};
        completions: {
            attribute: boolean;
        };
        suggestions: {
            state: boolean;
        };
        active: {
            state: boolean;
        };
        dropping: {
            state: boolean;
        };
    };
    value: string;
    placeholder: string | undefined;
    /** Accessible name of the field when no `<label for>` names it (default: i18n `composerLabel`). */
    label: string | undefined;
    /** A reply is being written: shows the stop button. */
    busy: boolean;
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
    /** Accessible name and tooltip of the send button (default: i18n `composerSend`). */
    sendLabel: string | undefined;
    /** Accessible name and tooltip of the stop button (default: i18n `composerStop`). */
    stopLabel: string | undefined;
    /** Characters that start a completion at the start of a word, e.g. `/@`. */
    triggers: string;
    /** Returns the completions for what the user types after a trigger (sync or async). */
    completions: ((q: CompletionQuery) => CompletionOption[] | Promise<CompletionOption[]>) | undefined;
    private suggestions;
    private active;
    private dropping;
    /** The trigger and query the suggestions are for. */
    private token;
    /** Answers of earlier queries that come in late are dropped. */
    private ask;
    private stopAnchor?;
    private readonly key;
    private i18n;
    private slots;
    /** Initial value, restored on form reset. Defaults to the `value` attribute. */
    defaultValue: string;
    constructor();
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
    protected updated(changed: PropertyValues): void;
    render(): import("lit-html").TemplateResult<1>;
}
declare global {
    interface HTMLElementTagNameMap {
        "bk-composer": BkComposer;
    }
}
//# sourceMappingURL=bk-composer.d.ts.map