import { LitElement, type PropertyValues } from "lit";
import { type MessageTone } from "../internal/message.js";
import "./bk-icon.js";
import "./bk-button.js";
import "../icons/set/close.js";
import "#bk/i18n/parts/en/components/bk-alert.js";
import "#bk/i18n/parts/de/components/bk-alert.js";
import "#bk/i18n/parts/load/components/bk-alert.js";
export type AlertTone = MessageTone;
/**
 * An inline message about the page or a section: maintenance notices, quota warnings, errors that need action.
 * For the results of a user action use `toast()`. For decisions use `<bk-dialog>`.
 *
 * Static by default (a screen reader reads it in document order). Set `live` when the app inserts or changes the alert at runtime and the alert needs an announcement.
 * A live alert has no live role, because a screen reader often does not read a role that appears together with its content.
 * Instead, the alert sends its text (tone, heading, message) once to the shared live region (`announce()`) when it connects and when its text changes.
 * That region also works while a modal dialog is open.
 *
 * `variant="soft"` tints the whole box in the tone (background and border). Use it for a message that must stand out from the content around it (an error in a conversation).
 * The default box is the raised layer; there the tone shows in the icon.
 *
 * A status row (the connection to a device, a sync) is a soft alert with a `<bk-status-dot>` in the `icon` slot, one line of
 * text and one small button in `actions`. With `live` a screen reader hears each new state.
 *
 * ```html
 * <bk-alert variant="soft" tone="warning" live>
 *   <bk-status-dot slot="icon" tone="warning"></bk-status-dot>No printer connected
 *   <bk-button slot="actions" size="sm">Connect</bk-button>
 * </bk-alert>
 * ```
 *
 * `variant="inline"` draws no box: the icon and the text show in the tone, in the line of the content.
 * It is the short status next to a button after an action ("Saved.", "Cannot save."). Add `live` when the app sets the text at runtime: the alert then announces it.
 * For a result that must not move the layout, use `toast()`.
 *
 * `banner` makes a strip across the page without corners and side borders: an announcement in the `banner`
 * slot of `<bk-shell-app>`, above the header. With `dismissible` and `persist-key` a dismissed announcement
 * stays hidden on the next pages and visits. Use a new key for a new announcement.
 *
 * The heading is plain bold text by default, because most alerts are in content whose outline they must not change.
 * Set `level` (1-6) to expose it as a heading of that level.
 *
 * `autofocus` (the native attribute) is for a message that follows a redirect ("Saved" at the top of the new page), because a live region does not announce on a page load.
 * The alert takes focus once when it first renders, becomes a named region (the name is the heading) and scrolls into view.
 * Keyboard and screen reader users start at the message. It has no tab stop: the focus ends on the next click or Tab.
 *
 * i18n keys: dismiss, alertInfo, alertSuccess, alertWarning, alertDanger (screen-reader prefix).
 *
 * @tag bk-alert
 * @slot - Message.
 * @slot heading - Rich heading instead of `heading`.
 * @slot icon - Custom icon, or a `<bk-status-dot>`: it is in the middle of the first line.
 * @slot actions - Buttons or links.
 * @csspart base - The box.
 * @csspart icon - The icon.
 * @csspart heading - The heading.
 * @csspart message - The message.
 * @csspart close - The dismiss button.
 * @cssprop --bk-alert-radius - Corner radius (default --bk-radius-lg; banner: 0).
 * @cssprop --bk-alert-padding - Inner padding (default --bk-space-3 --bk-space-4; inline: 0).
 * @cssprop --bk-alert-gap - Gap between icon, content and close button (default --bk-space-3; inline: --bk-space-1-5).
 * @cssprop --bk-alert-content-gap - Gap between heading, message and actions (default --bk-space-1).
 * @cssprop --bk-alert-bg - Background (default --bk-layer-raised-bg; the tone shows in the icon; soft: --bk-{tone}-soft; inline: none).
 * @cssprop --bk-alert-border - Border colour (default --bk-layer-border; soft: the tone's text colour at 30%).
 * @cssprop --bk-alert-fg - Text colour (default --bk-text; inline: --bk-{tone}-text).
 * @cssprop --bk-alert-icon-color - Icon colour (default --bk-{tone}-text).
 * @fires {Event} close - After the alert is dismissed (the element hides itself). Does not bubble. The `cancel` event, which fires first, is cancelable.
 * @fires {Event} cancel - Before the alert is dismissed. Cancel it to keep the alert. Does not bubble.
 * @a11y Static content by default. A `live` alert sends its text to the shared live region when it connects and when its text changes. An alert with `autofocus` takes the focus once and is a `region` with the heading as its name. `heading` is a heading of `level`. The close button has a name.
 */
export declare class BkAlert extends LitElement {
    static properties: {
        tone: {
            reflect: boolean;
            useDefault: boolean;
        };
        variant: {
            reflect: boolean;
            useDefault: boolean;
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
        persistKey: {
            attribute: string;
        };
    };
    /** `info` (default), `success`, `warning`, `danger`, `attention`, `neutral`, `accent`. */
    tone: AlertTone;
    /** `plain` (default): the raised layer, the tone in the icon. `soft`: the box tinted in the tone. `inline`: no box, the icon and the text in the tone. */
    variant: "plain" | "soft" | "inline";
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
    /** Announces the text when the app inserts or changes the alert at runtime. */
    live: boolean;
    /** Accessible name of the close button (default: i18n `dismiss`). */
    dismissLabel: string;
    /** Saves a dismissal in the app state (entry `alert:<key>`): the alert stays hidden on the next pages and visits. */
    persistKey: string | undefined;
    private i18n;
    private internals;
    private slots;
    private dismissed;
    constructor();
    static styles: import("lit").CSSResult[];
    private mutations?;
    private announceTimer;
    private lastText;
    connectedCallback(): void;
    disconnectedCallback(): void;
    /** One announcement for a burst of changes (the text of a message often changes in several steps). */
    private queueAnnounce;
    protected firstUpdated(): void;
    /** Focus once: a named region with a temporary tab index; both go when the focus leaves. */
    private takeFocus;
    protected willUpdate(changed: PropertyValues): void;
    protected updated(changed: PropertyValues): void;
    /** Dismisses the alert like the close button: fires `cancel` (cancelable), then hides the alert and fires `close`. */
    dismiss(): void;
    render(): import("lit-html").TemplateResult<1>;
}
declare global {
    interface HTMLElementTagNameMap {
        "bk-alert": BkAlert;
    }
}
//# sourceMappingURL=bk-alert.d.ts.map