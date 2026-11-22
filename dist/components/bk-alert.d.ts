import { LitElement, type PropertyValues } from "lit";
import { type MessageTone } from "../internal/message.js";
import "./bk-icon.js";
import "./bk-icon-button.js";
export type AlertTone = MessageTone;
/**
 * An inline message about the page or a section: maintenance notices, quota warnings, errors
 * that need action. For results of a user action use `toast()`; for decisions use `<bk-dialog>`.
 *
 * Static by default (read in document order). Set `live` when the alert is inserted or changed
 * at runtime and should be announced (danger → assertive, others → polite).
 *
 * `variant="soft"` tints the whole box in the tone (background and border), for a message that must
 * stand out from the content around it (an error in a conversation). The default box is the raised
 * layer; there the tone shows in the icon.
 *
 * The heading is plain bold text by default, since most alerts sit inside content whose outline
 * they shouldn't change; set `level` (1-6) to expose it as a heading of that level.
 *
 * i18n keys: dismiss, alertInfo, alertSuccess, alertWarning, alertDanger (screen-reader prefix).
 *
 * @tag bk-alert
 * @slot - Message.
 * @slot heading - Rich heading instead of `heading`.
 * @slot icon - Custom icon.
 * @slot actions - Buttons or links.
 * @csspart base - The box.
 * @csspart icon - The icon.
 * @csspart heading - The heading.
 * @csspart message - The message.
 * @csspart close - The dismiss button.
 * @cssprop --bk-alert-radius - Corner radius (default --bk-radius-lg; banner: 0).
 * @cssprop --bk-alert-padding - Inner padding (default --bk-space-3 --bk-space-4).
 * @cssprop --bk-alert-gap - Gap between icon, content and close button (default --bk-space-3).
 * @cssprop --bk-alert-content-gap - Gap between heading, message and actions (default --bk-space-1).
 * @cssprop --bk-alert-bg - Background (default --bk-layer-raised-bg; the tone shows in the icon; soft: --bk-{tone}-soft).
 * @cssprop --bk-alert-border - Border colour (default --bk-layer-border; soft: the tone's text colour at 30%).
 * @cssprop --bk-alert-fg - Text colour (default --bk-text).
 * @cssprop --bk-alert-icon-color - Icon colour (default --bk-{tone}-text).
 * @fires close - After it was dismissed (the element hides itself). Does not bubble. Cancelable via `cancel`.
 * @fires cancel - Before dismissing; cancelable to keep it. Does not bubble.
 */
export declare class BkAlert extends LitElement {
    static properties: {
        tone: {
            reflect: boolean;
        };
        variant: {
            reflect: boolean;
        };
        heading: {};
        level: {
            type: NumberConstructor;
        };
        icon: {};
        dismissible: {
            type: BooleanConstructor;
            reflect: boolean;
        };
        banner: {
            type: BooleanConstructor;
            reflect: boolean;
        };
        live: {
            type: BooleanConstructor;
            reflect: boolean;
        };
        dismissLabel: {
            attribute: string;
        };
    };
    /** `info` (default), `success`, `warning`, `danger`, `attention`, `neutral`, `accent`. */
    tone: AlertTone;
    /** `plain` (default): the raised layer, the tone in the icon. `soft`: the box tinted in the tone. */
    variant: "plain" | "soft";
    /** Heading text; use the `heading` slot for rich markup. */
    heading: string;
    /** Exposes `heading` as a heading of this level (1-6). Unset (default): plain bold text. */
    level: 1 | 2 | 3 | 4 | 5 | 6 | undefined;
    /** Icon name; `none` hides the icon. Default per tone. */
    icon: string | undefined;
    /** Shows a close button. */
    dismissible: boolean;
    /** Full-width strip without radius and side borders (top of the page or a card). */
    banner: boolean;
    /** Announce when inserted/changed at runtime. */
    live: boolean;
    /** Accessible name of the close button (default: i18n `dismiss`). */
    dismissLabel: string;
    private i18n;
    private slots;
    constructor();
    static styles: import("lit").CSSResult[];
    protected willUpdate(changed: PropertyValues): void;
    /** Dismisses like the close button: `cancel` (cancelable), then hides and fires `close`. */
    dismiss(): void;
    render(): import("lit-html").TemplateResult<1>;
}
declare global {
    interface HTMLElementTagNameMap {
        "bk-alert": BkAlert;
    }
}
//# sourceMappingURL=bk-alert.d.ts.map