import { LitElement } from "lit";
import { type AriaForwarding, type TriggerAria } from "../internal/anchor.js";
import type { ButtonSize, ButtonVariant } from "./bk-button.js";
import "./bk-button.js";
import "./bk-icon.js";
import "../icons/set/check.js";
import "../icons/set/link.js";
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
 * `heading` is the title and `text` the description that the share sheet gets; `url` is the link (default
 * the address of the page). Where `navigator.share()` is missing, or refuses the data, the button
 * copies the URL like `<bk-button-copy>`: its icon and name change to "Copy link", and after the copy
 * to "Link copied", which screen readers hear. If the user closes the share sheet, nothing happens and
 * no event fires; any other failure of the sheet falls back to copying.
 *
 * By default it is an icon button (`variant="ghost"`), named by `label`. With text in the default
 * slot it is a labelled button (`variant="outline"`); the button replaces the text with "Copy link" where the
 * browser cannot share. `variant` and `size` work as on `<bk-button>`.
 *
 * i18n keys: `share`, `copyLink`, `linkCopied`. `label`, `copy-label` and `copied-label` override them.
 *
 * @slot - Optional label text; makes it a labelled button.
 * @csspart button - The inner `<bk-button>`.
 * @cssprop --bk-button-share-copied-color - Colour of the check after a copy (default --bk-success-text).
 * @cssprop --bk-button-* - Button tokens, see `<bk-button>`.
 * @fires {CustomEvent<ShareDetail>} share - After the link was shared or copied; `detail` is `{ method, url }`. Bubbles, composed.
 *
 * @tag bk-button-share
 * @a11y A `<bk-button>` with its keyboard. An icon button takes its name from `label`. Where the button copies the link, a polite live region says the new state ("Link copied").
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
    /** Title that the share sheet gets. */
    heading: string | undefined;
    /** Description that the share sheet gets. */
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