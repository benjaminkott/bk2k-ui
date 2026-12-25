import { LitElement } from "lit";
import { type AriaForwarding, type TriggerAria } from "../internal/anchor.js";
import type { ButtonSize, ButtonTone, ButtonVariant } from "./bk-button.js";
import "./bk-button.js";
import "./bk-icon.js";
import "../icons/set/check.js";
import "../icons/set/copy.js";
import "../icons/set/error.js";
import "#bk/i18n/parts/en/components/bk-button-copy.js";
import "#bk/i18n/parts/de/components/bk-button-copy.js";
import "#bk/i18n/parts/load/components/bk-button-copy.js";
export type { CopyFailedDetail } from "../clipboard.js";
/**
 * A button that copies text to the clipboard. The icon changes to a check for two seconds, and
 * screen readers announce "Copied".
 *
 * ```html
 * <bk-button-copy value="npm install @bk2k/ui"></bk-button-copy>
 * <bk-button-copy for="api-key"></bk-button-copy>
 * <bk-input-text readonly value="https://example.com/a/b/" aria-label="Link">
 *   <bk-button-copy slot="end" size="sm"></bk-button-copy>
 * </bk-input-text>
 * ```
 *
 * The button copies the first of these, in this order: `value`; the element with the id in `for` (its `value`
 * when it has one, such as an input or a `<bk-input-text>`, else its text); the `value` of the
 * parent element. So a copy button in the `end` slot of a `<bk-input-text>` copies the field.
 *
 * By default it is an icon button (`variant="ghost"`) with the name from `label`. With content in the
 * default slot it is a labelled button (`variant="outline"`). The content is the label, and the button
 * shows the "copied" text while the check shows. `variant`, `tone` and `size` work as on `<bk-button>`.
 * With `variant="solid" tone="accent"`, the copy is the main action of a region.
 *
 * Copying uses the async Clipboard API, with a fallback for insecure contexts. Before the copy, the
 * button fires a native `copy` `ClipboardEvent` that bubbles, with an empty `clipboardData`. It works like
 * the `copy` event of the platform. `preventDefault()` cancels the copy. A listener that calls
 * `preventDefault()` and `clipboardData.setData("text/plain", …)` copies its own text instead.
 *
 * When the copy fails (the browser refuses it), the element fires a cancelable `copyfailed` with `detail.error` and
 * `detail.text`. Then a dialog shows the text for a copy by hand (`copyByHand()` of `@bk2k/ui/clipboard.js`): the text
 * is selected, and the dialog names the copy shortcut of the platform. A listener that calls `preventDefault()` stops
 * the dialog. Then the icon changes to an error mark in the danger tone for two seconds, and a polite live region
 * announces "Cannot copy."
 *
 * i18n keys: `copy` (name of the icon button), `copied` (text and announcement after a copy), `copyFailed` (after a failed copy).
 * `label`, `copied-label` and `failed-label` override them.
 *
 * @slot - Optional label text; makes it a labelled button (shown as text).
 * @csspart button - The inner `<bk-button variant="ghost">` or `<bk-button>`.
 * @cssprop --bk-button-copy-copied-color - Colour of the check after a copy (default --bk-success-text).
 * @cssprop --bk-button-* - Button tokens, see `<bk-button>`.
 * @fires {CustomEvent<CopyFailedDetail>} copyfailed - The copy failed. Bubbles, composed, cancelable: `preventDefault()` stops the dialog of the copy by hand. `detail.error` is the reason, `detail.text` the text.
 * @fires {ClipboardEvent} copy - A native `ClipboardEvent` before the copy. Bubbles, composed, cancelable: `preventDefault()` cancels it or, with `clipboardData.setData()`, replaces the text.
 *
 * @tag bk-button-copy
 * @a11y A `<bk-button>` with its keyboard. An icon button uses `label` as its name. After a copy a polite live region announces the new state ("Copied").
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
    /** The text to copy. Has priority over `for`. */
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