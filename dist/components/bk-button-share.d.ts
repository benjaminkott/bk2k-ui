import { LitElement } from "lit";
import { type AriaForwarding, type TriggerAria } from "../internal/anchor.js";
export type { CopyFailedDetail } from "../clipboard.js";
import type { ButtonSize, ButtonVariant } from "./bk-button.js";
import "./bk-button.js";
import "./bk-icon.js";
import "../icons/set/check.js";
import "../icons/set/link.js";
import "#bk/i18n/parts/en/components/bk-button-share.js";
import "#bk/i18n/parts/de/components/bk-button-share.js";
import "#bk/i18n/parts/load/components/bk-button-share.js";
/** Detail of the `share` event. */
export interface ShareDetail {
    /** `native` when the button used the system share sheet, `copy` when it copied the link. */
    method: "native" | "copy";
    url: string;
}
/**
 * A button that shares a link: with the system share sheet where the browser has the Web Share API,
 * else by copying the link. One button, one icon and one label in every app.
 *
 * ```html
 * <bk-button-share heading="Report" url="https://example.com/reports/42"></bk-button-share>
 * <bk-button-share url="https://example.com/reports/42">Share</bk-button-share>
 * ```
 *
 * `heading` is the title and `text` is the description for the share sheet. `url` is the link (default:
 * the address of the page). Where `navigator.share()` is missing or refuses the data, the button
 * copies the URL like `<bk-button-copy>`. Its icon and name change to "Copy link", and after the copy
 * to "Link copied". Screen readers announce this text. If the user closes the share sheet, nothing happens and
 * no event fires. Any other failure of the sheet makes the button copy the link.
 *
 * By default it is an icon button (`variant="ghost"`) with the name from `label`. With text in the default
 * slot it is a labelled button (`variant="outline"`); the button replaces the text with "Copy link" where the
 * browser cannot share. `variant` and `size` work as on `<bk-button>`.
 *
 * i18n keys: `share`, `copyLink`, `linkCopied`. `label`, `copy-label` and `copied-label` override them.
 *
 * @slot - Optional label text; makes it a labelled button.
 * @csspart button - The inner `<bk-button>`.
 * @cssprop --bk-button-share-copied-color - Colour of the check after a copy (default --bk-success-text).
 * @cssprop --bk-button-* - Button tokens, see `<bk-button>`.
 * @fires {CustomEvent<CopyFailedDetail>} copyfailed - The copy of the link failed. Bubbles, composed, cancelable. Unless a listener cancels it, a dialog shows the link for a copy by hand (`copyByHand()`). `detail.error` is the reason, `detail.text` the link.
 * @fires {CustomEvent<ShareDetail>} share - The link is shared or copied; `detail` is `{ method, url }`. Bubbles, composed.
 *
 * @tag bk-button-share
 * @a11y A `<bk-button>` with its keyboard. An icon button uses `label` as its name. Where the button copies the link, a polite live region announces the new state ("Link copied").
 */
export declare class BkButtonShare extends LitElement implements AriaForwarding {
    static shadowRootOptions: ShadowRootInit;
    static properties: {
        heading: {};
        text: {};
        url: {};
        label: {};
        copyLabel: {
            attribute: string;
        };
        copiedLabel: {
            attribute: string;
        };
        variant: {
            reflect: boolean;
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
    /** Title for the share sheet. */
    heading: string | undefined;
    /** Description for the share sheet. */
    text: string | undefined;
    /** The link to share (default: the address of the page). */
    url: string | undefined;
    /** Accessible name of the icon button when sharing (default: i18n `share`). */
    label: string | undefined;
    /** Name and text where the button copies the link (default: i18n `copyLink`). */
    copyLabel: string | undefined;
    /** Name and announcement after the copy (default: i18n `linkCopied`). */
    copiedLabel: string | undefined;
    /** Visual weight as on `<bk-button>` (default `ghost` for the icon button, `outline` with a label). */
    variant: ButtonVariant | undefined;
    /** Height: `sm`, `md` (default), `lg`. */
    size: ButtonSize;
    /** Disables the button. */
    disabled: boolean;
    private readonly i18n;
    private labelText;
    private observer;
    private readonly clip;
    private forwarded;
    constructor();
    connectedCallback(): void;
    disconnectedCallback(): void;
    private readLabel;
    static styles: import("lit").CSSResult[];
    /** The data of the share sheet. */
    private get data();
    /** Whether the browser can open its share sheet for this data. */
    get canShare(): boolean;
    /** Whether the check shows (the link was copied in the last two seconds). */
    get copied(): boolean;
    /**
     * Shares the link: the share sheet where the browser has one, else it copies the URL. Resolves
     * `true` when the link was shared or copied, `false` when the user closed the sheet or the copy failed.
     */
    share(): Promise<boolean>;
    /** Used by `<bk-tooltip>`, `<bk-popover>` and `<bk-menu>` (see setTriggerAria). */
    forwardAria(aria: TriggerAria): void;
    private get button();
    protected updated(): void;
    private onClick;
    render(): import("lit-html").TemplateResult<1>;
}
declare global {
    interface HTMLElementTagNameMap {
        "bk-button-share": BkButtonShare;
    }
}
//# sourceMappingURL=bk-button-share.d.ts.map