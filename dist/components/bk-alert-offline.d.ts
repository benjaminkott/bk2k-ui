import { LitElement, nothing } from "lit";
import "./bk-alert.js";
import "../icons/set/check-circle.js";
import "../icons/set/cloud-off.js";
import "../icons/set/warning.js";
import "#bk/i18n/parts/en/components/bk-alert-offline.js";
import "#bk/i18n/parts/de/components/bk-alert-offline.js";
import "#bk/i18n/parts/load/components/bk-alert-offline.js";
/**
 * The band that says the connection is gone, and that it is back. Put it in the `banner` slot of the app shell, or at
 * the top of a page. It shows nothing while the browser is online.
 *
 * ```html
 * <bk-alert-offline slot="banner"></bk-alert-offline>
 * ```
 *
 * It is a `<bk-alert banner>`. While offline, it shows a warning. Then it shows a short "Back online" notice in the success tone for 3 seconds.
 * A screen reader announces both politely (a live alert). The focus does not move.
 * The band follows `navigator.onLine` through the `online` and `offline` events (`OnlineController`, also exported for your own components).
 * The band says "no network". A failed save still needs its own error.
 *
 * i18n keys: `offline`, `backOnline` (`offline-label` and `online-label` override them).
 *
 * @csspart alert - The `<bk-alert>`.
 * @cssprop --bk-alert-* - The tokens of `<bk-alert>`.
 * @cssprop --bk-alert-offline-notice - How long the "Back online" notice shows (default 3s; a time).
 *
 * @tag bk-alert-offline
 * @a11y A live alert: a screen reader announces the change of the connection politely. The focus does not move.
 */
export declare class BkAlertOffline extends LitElement {
    static properties: {
        offlineLabel: {
            attribute: string;
        };
        onlineLabel: {
            attribute: string;
        };
        back: {
            state: boolean;
        };
    };
    /** Text while offline (default: i18n `offline`). */
    offlineLabel: string | undefined;
    /** Text of the notice when the connection is back (default: i18n `backOnline`). */
    onlineLabel: string | undefined;
    private back;
    private i18n;
    private timer;
    private connection;
    constructor();
    static styles: import("lit").CSSResult[];
    disconnectedCallback(): void;
    /** How long the notice shows: `--bk-alert-offline-notice`, read through a probe (a custom property is always a string). */
    private noticeMs;
    render(): typeof nothing | import("lit-html").TemplateResult<1>;
}
declare global {
    interface HTMLElementTagNameMap {
        "bk-alert-offline": BkAlertOffline;
    }
}
//# sourceMappingURL=bk-alert-offline.d.ts.map