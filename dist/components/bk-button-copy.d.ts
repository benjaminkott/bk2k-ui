import { LitElement } from "lit";
import { type AriaForwarding, type TriggerAria } from "../internal/anchor.js";
import type { ButtonSize, ButtonTone, ButtonVariant } from "./bk-button.js";
import "./bk-button.js";
import "./bk-icon.js";
import "../icons/set/check.js";
import "../icons/set/copy.js";
import "../icons/set/error.js";
/** The detail of `copyfailed`: the reason that the browser gave. */
export interface CopyFailedDetail {
    error: Error;
}
/**
 * A button that copies text to the clipboard. The icon turns into a check for two seconds and
 * screen readers hear "Copied".
 *
 * ```html
 * <bk-button-copy value="npm install @bk2k/ui"></bk-button-copy>
 * <bk-button-copy for="api-key"></bk-button-copy>
 * <bk-input-text readonly value="https://example.com/a/b/" aria-label="Link">
 *   <bk-button-copy slot="end" size="sm"></bk-button-copy>
 * </bk-input-text>
 * ```
 *
 * What it copies, in this order: `value`; else the element with the id in `for` (its `value`
 * when it has one, such as an input or a `<bk-input-text>`, else its text); else the `value` of the
 * parent element, so a copy button in the `end` slot of a `<bk-input-text>` copies the field.
 *
 * By default it is an icon button (`variant="ghost"`), named by `label`. With content in the
 * default slot it is a labelled button (`variant="outline"`): the content is the label, and it
 * shows the "copied" text while the check shows. `variant`, `tone` and `size` work as on `<bk-button>`: with
 * `variant="solid" tone="accent"` the copy is the main action of a region.
 *
 * Copying uses the async Clipboard API, with a fallback for insecure contexts. Before it copies, a
 * native `copy` `ClipboardEvent` bubbles from the button, with an empty `clipboardData`. Like the
 * platform's own `copy` event: `preventDefault()` cancels the copy, and a listener that calls
 * `preventDefault()` and `clipboardData.setData("text/plain", …)` copies its own text instead.
 *
 * When the copy fails (the browser refuses it), the icon turns into an error mark in the danger tone for two seconds and a
 * polite live region says "Cannot copy." The element fires `copyfailed` with `detail.error`.
 *
 * i18n keys: `copy` (name of the icon button), `copied` (text and announcement after a copy), `copyFailed` (after a failed copy).
 * `label`, `copied-label` and `failed-label` override them.
 *
 * @slot - Optional label text; makes it a labelled button (shown as text).
 * @csspart button - The inner `<bk-button variant="ghost">` or `<bk-button>`.
 * @cssprop --bk-button-copy-copied-color - Colour of the check after a copy (default --bk-success-text).
 * @cssprop --bk-button-* - Button tokens, see `<bk-button>`.
 * @fires {CustomEvent<CopyFailedDetail>} copyfailed - The copy failed. Bubbles, composed. `detail.error` is the reason.
 * @fires {ClipboardEvent} copy - A native `ClipboardEvent` before the copy. Bubbles, composed, cancelable: `preventDefault()` cancels it or, with `clipboardData.setData()`, replaces the text.
 *
 * @tag bk-button-copy
 * @a11y A `<bk-button>` with its keyboard. An icon button takes its name from `label`. After a copy a polite live region says the new state ("Copied").
 */
export declare class BkButtonCopy extends LitElement implements AriaForwarding {
    static shadowRootOptions: ShadowRootInit;
    static properties: {
        value: {};
        htmlFor: {
            attribute: string;
        };
        label: {};
        copiedLabel: {
            attribute: string;
        };
        failedLabel: {
            attribute: string;
        };
        variant: {
            reflect: boolean;
        };
        tone: {
            reflect: boolean;
            useDefault: boolean;
        };
        size: {
            reflect: boolean;
            useDefault: boolean;
        };
        disabled: {
            type: BooleanConstructor;
            reflect: boolean;
        };
        labelText: {
            state: boolean;
        };
    };
    /** The text to copy. Wins over `for`. */
    value: string | undefined;
    /** Id of an element (same document or shadow root) whose value or text the button copies. */
    htmlFor: string | undefined;
    /** Accessible name and tooltip of the icon button (default: i18n `copy`). */
    label: string | undefined;
    /** Name, label and announcement after a copy (default: i18n `copied`). */
    copiedLabel: string | undefined;
    /** Name, label and announcement after a failed copy (default: i18n `copyFailed`). */
    failedLabel: string | undefined;
    /** Visual weight as on `<bk-button>` (default `ghost` for the icon button, `outline` with a label). */
    variant: ButtonVariant | undefined;
    /** Meaning as on `<bk-button>`: `variant="solid" tone="accent"` makes the copy the main action of a region (default `neutral`). */
    tone: ButtonTone;
    /** Height: `sm`, `md` (default), `lg`. */
    size: ButtonSize;
    /** Disables the button: no focus, no copy. */
    disabled: boolean;
    private readonly i18n;
    /** The text content: the label of a labelled button (rendered as text, not re-slotted). */
    private labelText;
    private observer;
    private readonly clip;
    private forwarded;
    constructor();
    connectedCallback(): void;
    disconnectedCallback(): void;
    private readLabel;
    static styles: import("lit").CSSResult[];
    /** Whether the check shows (a copy succeeded in the last two seconds). */
    get copied(): boolean;
    /** Whether the error mark shows (a copy failed in the last two seconds). */
    get failed(): boolean;
    /** The text a click copies now. */
    get text(): string;
    /**
     * Copies `text` (or the text a click copies), after a cancelable `copy` event. Resolves `true`
     * when something was copied.
     */
    copy(text?: string): Promise<boolean>;
    /** Used by `<bk-tooltip>`, `<bk-popover>` and `<bk-menu>` (see setTriggerAria). */
    forwardAria(aria: TriggerAria): void;
    private get button();
    protected updated(): void;
    private onClick;
    render(): import("lit-html").TemplateResult<1>;
}
declare global {
    interface HTMLElementTagNameMap {
        "bk-button-copy": BkButtonCopy;
    }
}
//# sourceMappingURL=bk-button-copy.d.ts.map