import { type PropertyValues } from "lit";
import { type DictateDetail, type DictationState } from "../internal/dictation.js";
import { TextField } from "../internal/text-field.js";
import "./bk-icon.js";
import "../icons/set/mic.js";
import "../icons/set/search.js";
import "../icons/set/stop.js";
import "../icons/set/visibility.js";
import "../icons/set/visibility-off.js";
import "#bk/i18n/parts/en/components/bk-input-text.js";
import "#bk/i18n/parts/de/components/bk-input-text.js";
/** The state of a dictation: `ready` offers it, `starting` waits for the microphone, `recording` runs, `finishing` waits for the last words. */
export type InputTextDictation = DictationState;
/** The detail of `dictate`: `active` is true when the user starts the dictation, false when the user stops it. */
export type InputTextDictateDetail = DictateDetail;
/**
 * Text input with optional label, hint and error. Set `multiline` for a textarea.
 *
 * The element is form-associated. `name`, `required`, `minlength`, `pattern` and the other native
 * constraints work in form submit and validation like on a native input. It fires native-style
 * `input` and `change` events. Read `event.target.value`.
 *
 * `type` accepts the text types of the native input: `text` (default), `email`, `password`,
 * `search`, `url`, `tel`. A `search` field shows a magnifier at the start. Its own `icon` replaces
 * it. `icon=""` removes it. The other native types show browser UI that cannot be styled.
 * bk-input-text renders them as `text` and warns once for each type. Use the component for the
 * value
 * instead: `<bk-input-number>` (number), `<bk-input-date>` (date, month, week),
 * `<bk-input-time>` (time), `<bk-input-date>` and `<bk-input-time>` side by side
 * (datetime-local), `<bk-input-color>` (color), `<bk-input-slider>` (range), `<bk-input-file>` (file),
 * `<bk-checkbox>` (checkbox), `<bk-radio-group>` (radio).
 *
 * Extras inside the box (the shared text field extras, also on `bk-input-number`,
 * `bk-input-time`, `bk-input-date`, `bk-input-date-range` and `bk-input-color`):
 * - `clearable` shows a clear button while the field has a value. The button is not in the tab
 *   order (like the native search cancel button and the steppers of `bk-input-number`). Keyboard
 *   users clear a `type="search"` field with Escape, or select all and delete. Escape clears a
 *   search field with or without `clearable`, like the native search field. The native cancel
 *   button of search fields never shows, because it is unstyled browser UI.
 * - `prefix` and `suffix` show short fixed text (`€`, `mm`, `https://`) next to the value. The text
 *   is not part of the value. Screen readers read it as part of the field description. For icons or
 *   buttons use the `start` and `end` slots. The field does not show them with `multiline`.
 *
 * Extras of bk-input-text only:
 * - `type="password"` always shows a reveal toggle (a toggle button with `aria-pressed`), as Edge
 *   does natively. The component hides the reveal button of Edge. The toggle is in the tab order,
 *   because
 *   keyboard users have no other way to show the password. There is no option for it
 *   (composable over configurable). To remove it, hide the part: `bk-input-text::part(reveal-button) { display: none }`.
 *   Form reset hides the password again.
 * - `counter` shows the number of characters below the box, at the end: `12 / 80` with
 *   `maxlength`, else only the count. The counter turns to the warning colour from 90 % of `maxlength`
 *   and to the danger colour at the limit. Screen readers read the count in the description and
 *   announce "N characters left" once at 90 % and once at the limit.
 * - `autogrow` (with `multiline`) makes the textarea grow with its content from `rows` lines
 *   (default 2) up to `max-rows`. Then the textarea scrolls.
 *
 * - `mask` turns the box into a masked input: a pattern with `9` (digit), `a` (letter), `*` (any
 *   character that is not a space) and fixed text (a backslash makes the next character fixed). The
 *   user types the raw characters and the field adds the fixed text. Paste and autofill work with
 *   or without it. The field removes characters that do not fit. The caret stays where the user
 *   edits. `value` and the form value are the raw
 *   characters; `formattedValue` is the text in the box. `pattern` checks the text in the box. A value that
 *   does not fill the mask is invalid (i18n `maskIncomplete`). A mask of digits sets `inputmode="numeric"`
 *   unless `inputmode` is set. `maxlength` does not apply.
 *   `<bk-input-text name="card" mask="9999 9999 9999 9999" label="Card number">`.
 * - `dictation="ready"` shows a microphone button at the end of the box, for a field that the user can speak into. The
 *   button fires `dictate` with `{ active: true }`. The app records and sets the state: `starting`, `recording`,
 *   `finishing`, then `ready`. The field does not use the microphone. While the app records, it writes the recognised
 *   text to `value` and the loudness to `levels` (one number from 0 to 1 for each line, the newest last). The text
 *   shows in italics, a waveform shows before the button, and the button stops the dictation (`dictate` with
 *   `{ active: false }`). The text stays in the field for a check. The caret stays where the user edits. The button
 *   shows a pulse line while the app waits for the microphone or for the last words. With `multiline`, the button stays
 *   on the first line. In a narrow field the waveform gives its room to the text. `bk-composer` has the same option.
 *   `<bk-input-text multiline autogrow rows="1" dictation="ready" label="Your answer">`.
 *
 * **A search as the start page.** The field takes its size from tokens: `size="lg"` with `--bk-field-height-lg`,
 * `--bk-field-padding-lg`, `--bk-field-radius`, `--bk-field-icon-size` and `--bk-input-font-size`. `results` names
 * the results by their `id`: ↓ in the field moves the focus to the first result, and ↑ in the first row of the results
 * moves it back. Results are the radios of a `<bk-radio-group>`, links (a `<bk-card href>`, a `<bk-item href>`, an `<a>`),
 * the rows of a selectable `<bk-item-group>` and elements with `tabindex="0"`. Between links and rows the arrow keys
 * move as in a grid. The results are in the same document or shadow root as the field.
 *
 * @slot start - Leading content inside the box, for example a `<bk-icon>`.
 * @slot end - Trailing content inside the box, for example a `<bk-button variant="ghost">`. With `multiline`, a `<bk-button>` or `<bk-button-copy>` is on the first line and has the size of the buttons of the field.
 * @csspart field - Wrapper of label, box and hint.
 * @csspart label - The `<label>`.
 * @csspart box - The bordered box.
 * The native `spellcheck` attribute of the host passes to the inner control: `spellcheck="false"` switches the
 * browser spell checker off. With `mono` the checker is off by default, since code is not prose. `spellcheck="true"`
 * switches it on again.
 *
 * @csspart input - The native `<input>` or `<textarea>`.
 * @csspart prefix - The `prefix` text.
 * @csspart suffix - The `suffix` text.
 * @csspart clear-button - The clear button of `clearable`.
 * @csspart reveal-button - The show-password toggle of `type="password"`.
 * @csspart dictate-button - The button of `dictation` that starts or stops the recording.
 * @csspart waveform - The waveform of a recording.
 * @csspart counter - The character counter of `counter`.
 * @csspart hint - Hint text.
 * @csspart error - Error text.
 * @cssprop --bk-input-font-size - Text size inside the box (default from `size`: --bk-type-small, --bk-type-body, --bk-type-lead).
 * @cssprop --bk-input-mono-font - Font of the value with `mono` (default --bk-font-mono).
 * @cssprop --bk-input-textarea-min-height - Minimum textarea height (default 5lh; with `autogrow` the `rows` lines).
 * @cssprop --bk-input-affix-color - Colour of the `prefix` and `suffix` text (default --bk-field-affix-color, else --bk-text-muted).
 * @cssprop --bk-input-button-size - Size of the clear and reveal buttons (default --bk-field-button-size, else the height of the box minus the border and --bk-field-button-inset on each side).
 * @cssprop --bk-input-button-fg - Icon colour of the clear and reveal buttons (default --bk-field-button-fg, else --bk-text-muted).
 * @cssprop --bk-input-button-hover-bg - Hover background of the buttons (default --bk-field-button-hover-bg, else --bk-hover).
 * @cssprop --bk-input-button-pressed-bg - Pressed background of the buttons (default --bk-field-button-pressed-bg, else --bk-pressed).
 * @cssprop --bk-input-button-radius - Corner radius of the buttons (default --bk-field-button-radius, else the radius of the box minus the border and the inset).
 * @cssprop --bk-input-dictation-fg - Text colour while the app records (default --bk-text-muted).
 * @cssprop --bk-input-dictation-text-width - Width that the text keeps while the app records: in a field with less room, the waveform gets narrower (default --bk-width-sm).
 * @cssprop --bk-input-dictate-active-bg - Background of the dictation button while the app records (default --bk-neutral-soft).
 * @cssprop --bk-input-dictate-active-fg - Icon colour of the dictation button while the app records (default --bk-text).
 * @cssprop --bk-input-waveform-width - Width of the waveform (default --bk-space-16).
 * @cssprop --bk-input-waveform-fg - Colour of the waveform (default --bk-text-muted).
 * @cssprop --bk-input-waveform-gap - Space between two lines of the waveform (default --bk-space-1).
 * @cssprop --bk-input-counter-color - Colour of the character counter (default --bk-text-muted).
 * @cssprop --bk-input-counter-warning-color - Colour of the counter from 90 % of `maxlength` (default --bk-warning-text).
 * @cssprop --bk-input-counter-limit-color - Colour of the counter at or over `maxlength` (default --bk-danger-text).
 * @cssprop --bk-field-width - Inline size of every form field (`bk-input-*`, `bk-select*`, `bk-combobox`), at most the width of the container (default: the automatic width). The field resets it for the fields inside it.
 * @cssprop --bk-field-* - Shared field tokens of every text box: bg (default --bk-surface), fg, border, border-hover (default --bk-line-hover), border-focus (default: unchanged), focus-ring (default --bk-focus-ring), radius, border-width, height-{sm|md|lg} (default --bk-control-*), padding-*, gap-inline, placeholder, disabled-bg (default --bk-layer-sunken-bg), label-*, required-color, hint-color, error-color, icon-size (the leading icon and the icons of the buttons; default from `size`: --bk-control-icon-*), affix-color (default --bk-text-muted), button-{size|fg|hover-bg|pressed-bg|radius} (the clear button), multiline-radius (corners with `multiline`; default the field radius, at most --bk-radius-lg).
 * @cssprop --bk-field-label-width - Width of the label column with `label-position="start"` (default --bk-measure-min). A long label wraps.
 * @cssprop --bk-field-label-gap - Gap between the label column and the control with `label-position="start"` (default --bk-space-3).
 * @fires {Event} input - On every edit.
 * @fires {Event} change - When the user commits an edit (blur or Enter), and when the field is cleared.
 * @fires {CustomEvent<InputTextDictateDetail>} dictate - The user pressed the microphone button (`detail.active` is true) or the button that stops the dictation (false). The event bubbles.
 *
 * @keyboard Enter - Commit the edit (fires `change`). In a form, submit the form.
 * @keyboard Escape - Clear a `type="search"` field.
 * @keyboard ↓ - With `results`: move the focus to the first result.
 * @keyboard ↑ - In the first row of the results: move the focus back to the field.
 * @a11y A native `<input>` or `<textarea>` with its `<label>`. Hint, error, prefix, suffix and the character count are in the description. The field announces the characters left once at 90 % and once at the limit. The clear button is not in the tab order. The reveal toggle of a password is in the tab order (`aria-pressed`). The dictation button is in the tab order. Its name says what a press does ("Dictate", "Stop dictation"), and it is `aria-busy` while the app waits for the microphone or for the last words. The field announces "Recording" when the recording starts. The waveform is decoration.
 * @slot label-end - Content after the label in its row, for example a `<bk-popover-help>`.
 * @slot hint - Rich hint below the control, for example with inline `<code>`. Replaces the `hint` text. The control uses it as its description.
 * @tag bk-input-text
 */
export declare class BkInputText extends TextField {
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
        label: {};
        hint: {};
        error: {};
        icon: {};
        size: {
            reflect: boolean;
            useDefault: boolean;
        };
        prefixText: {
            attribute: string;
        };
        suffixText: {
            attribute: string;
        };
        clearable: {
            type: BooleanConstructor;
            reflect: boolean;
        };
        clearLabel: {
            attribute: string;
        };
        labelPosition: {
            attribute: string;
            reflect: boolean;
            useDefault: boolean;
        };
        value: {};
        type: {
            reflect: boolean;
            useDefault: boolean;
        };
        placeholder: {};
        readonly: {
            type: BooleanConstructor;
            reflect: boolean;
        };
        multiline: {
            type: BooleanConstructor;
            reflect: boolean;
        };
        mono: {
            type: BooleanConstructor;
            reflect: boolean;
        };
        rows: {
            type: NumberConstructor;
        };
        autocomplete: {};
        inputmode: {};
        minlength: {
            type: NumberConstructor;
        };
        maxlength: {
            type: NumberConstructor;
        };
        pattern: {};
        mask: {};
        enterKeyHint: {
            attribute: string;
        };
        shortcut: {};
        resultsId: {
            attribute: string;
        };
        autofocus: {
            type: BooleanConstructor;
        };
        revealLabel: {
            attribute: string;
        };
        counter: {
            type: BooleanConstructor;
            reflect: boolean;
        };
        autogrow: {
            type: BooleanConstructor;
            reflect: boolean;
        };
        maxRows: {
            type: NumberConstructor;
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
        revealed: {
            state: boolean;
        };
    };
    /** The current value. */
    value: string;
    /** Text type of the native input: `text` (default), `email`, `password`, `search`, `url`, `tel`. Other types render as `text` (see the class description). */
    type: string;
    /** A search field shows a magnifier unless it has its own `icon`. `icon=""` shows none. */
    protected get leadIcon(): string | undefined;
    /** Hint text that shows while the field is empty. */
    placeholder: string | undefined;
    /** The user cannot change the value, but can still focus and select it. */
    readonly: boolean;
    /** Renders a `<textarea>`. */
    multiline: boolean;
    /** Shows the value in the monospace font, with tabular numbers: code, keys, IDs, hashes. */
    mono: boolean;
    /** Number of visible lines with `multiline`. */
    rows: number | undefined;
    /** Autofill hint for the browser, like the native `autocomplete`. */
    autocomplete: AutoFill | undefined;
    /** Virtual keyboard hint, like the native `inputmode`. */
    inputmode: string | undefined;
    /** Minimum number of characters for a valid value. */
    minlength: number | undefined;
    /** Maximum number of characters the user can enter. */
    maxlength: number | undefined;
    /** Regular expression that a valid value must match. */
    pattern: string | undefined;
    /**
     * Label of the Enter key on a phone keyboard, like the native `enterkeyhint`: `enter`, `done`, `go`, `next`,
     * `previous`, `search` or `send`.
     */
    enterKeyHint: string;
    /**
     * The keyboard shortcut that moves the focus into the field: the id of a shortcut in the registry
     * (`registerShortcuts`) or keys (`/`, `Mod+K`). The field binds the keys while it is connected. A press moves the focus
     * into the field, but not while the user types in another field (unless the shortcut in the registry is `global` or
     * `fields`). A hidden or disabled field passes the press on. The field sets `aria-keyshortcuts` on its native control,
     * so a screen reader says the keys. Show the keys with `<bk-kbd slot="end" shortcut="…">`.
     */
    shortcut: string | undefined;
    /** The `id` of the element with the results of a search: ↓ moves the focus from the field to the first result, ↑ in the first row moves it back. */
    resultsId: string | undefined;
    /** Input mask, see the class description: `9` digit, `a` letter, `*` any character, the rest is fixed text. */
    mask: string | undefined;
    /** Focuses the field when it connects. */
    autofocus: boolean;
    /** Accessible name of the show-password toggle (default: i18n `showPassword`). */
    revealLabel: string | undefined;
    /** Shows the character count below the box (`12 / 80` with `maxlength`). */
    counter: boolean;
    /** With `multiline`: the textarea grows with its content up to `max-rows`. */
    autogrow: boolean;
    /** With `autogrow`: the most lines before the textarea scrolls. */
    maxRows: number | undefined;
    /** Offers dictation and shows its state: `ready`, `starting`, `recording` or `finishing`. The app sets it. */
    dictation: InputTextDictation | undefined;
    /** Loudness of the recording, 0 to 1 for each line of the waveform, the newest last. */
    levels: readonly number[];
    /** Accessible name and tooltip of the microphone button (default: i18n `dictate`). */
    dictateLabel: string | undefined;
    /** Accessible name and tooltip of the button that stops the dictation (default: i18n `dictateStop`). */
    dictateStopLabel: string | undefined;
    /** The password shows as plain text. */
    private revealed;
    /** Initial value, restored on form reset. Defaults to the `value` attribute. */
    defaultValue: string;
    constructor();
    /** The host attribute `spellcheck` reaches the inner control. It is not a property: the platform has `HTMLElement.spellcheck`. */
    static get observedAttributes(): string[];
    attributeChangedCallback(name: string, old: string | null, value: string | null): void;
    /** `spellcheck` of the inner control: the host attribute, else off for `mono`, else the default of the browser. */
    private get spellcheckAttr();
    /** Follows the registry: a shortcut can get other keys, or register after the field. */
    private unsubscribeShortcuts?;
    connectedCallback(): void;
    disconnectedCallback(): void;
    protected updated(changed: PropertyValues<this>): void;
    protected settling(): Promise<void>;
    /** The shortcut that the field binds now: the id in the registry, or the keys under an id of its own ("" for none). */
    private boundShortcut;
    private unbindShortcut?;
    private readonly ownShortcutId;
    /**
     * Binds `shortcut`: a shortcut of the registry under its id, other keys under an id of the field (hidden in
     * `bk-kbd-shortcuts`). Binds again when the shortcut or the registry changes.
     */
    private bindShortcut;
    /** Moves the focus into the field. A hidden or disabled field passes the press on to an older handler. */
    private onShortcut;
    static styles: import("lit").CSSResultGroup[];
    protected get control(): HTMLInputElement | HTMLTextAreaElement | null;
    protected formValue(): string;
    /** The text in the box: with a `mask` the raw `value` with the fixed text, else the value. */
    get formattedValue(): string;
    /** A mask of digits requests the numeric keyboard. */
    private get maskInputmode();
    protected computeValidity(): {
        flags: ValidityStateFlags;
        message: string;
    };
    protected resetValue(): void;
    protected restoreValue(state: string): void;
    protected get filled(): boolean;
    protected get changeable(): boolean;
    protected get showAffixes(): boolean;
    protected emptyValue(): void;
    /** The native type: a text type, else `text`. */
    private get nativeType();
    private counterState;
    private resultsKeys;
    /** The pulse line of the dictation button shows after `--bk-loading-delay` and stays for `--bk-loading-min`. */
    private dictationLoader;
    /** The app waits for the microphone or for the last words: the dictation button takes no press. */
    private get dictationBusy();
    /** The microphone button, or the button that stops the recording. The caret moves to the field, so the user can type on. */
    private onDictate;
    protected willUpdate(changed: PropertyValues): void;
    private get native();
    /** Focuses the native control. */
    focus(options?: FocusOptions): void;
    blur(): void;
    /** Selects all text. */
    select(): void;
    get selectionStart(): number | null;
    get selectionEnd(): number | null;
    setSelectionRange(start: number, end: number, direction?: "forward" | "backward" | "none"): void;
    setRangeText(text: string, start?: number, end?: number, mode?: SelectionMode): void;
    private onInput;
    /** Reads the raw characters from the typed text, shows them formatted and sets the caret after the same characters. */
    private applyMask;
    /** Browsers without `field-sizing` (Firefox): set the textarea height from its content. */
    private growFallback;
    private static fieldSizing;
    protected firstUpdated(): void;
    /** Switches the password between hidden and plain text and leaves the caret and the selection as they are. */
    private toggleReveal;
    /** Enter submits the form, like a native single-line input (implicit submission). Escape clears a search field. */
    private onKeydown;
    private onChange;
    /** The waveform of a recording and the button that starts or stops the dictation. */
    private renderDictation;
    render(): import("lit-html").TemplateResult<1>;
}
declare global {
    interface HTMLElementTagNameMap {
        "bk-input-text": BkInputText;
    }
}
//# sourceMappingURL=bk-input-text.d.ts.map