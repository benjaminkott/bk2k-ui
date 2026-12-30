import { LitElement } from "lit";
import { type MessageTone } from "../internal/message.js";
import "./bk-icon.js";
import "./bk-button.js";
import "../icons/set/close.js";
import "#bk/i18n/parts/en/components/bk-toast.js";
import "#bk/i18n/parts/de/components/bk-toast.js";
import "#bk/i18n/parts/load/components/bk-toast.js";
export type ToastTone = MessageTone;
/**
 * One notification: icon, optional heading, message, actions and a dismiss button.
 *
 * Content, not a container: it draws no surface, so the element that contains it supplies the frame. `<bk-toast-group>` (and so
 * `toast()`) shows each toast on an overlay surface in the corner of the screen. Inline it can be in
 * a `<bk-surface>`, a notification list or a side panel.
 *
 * ```html
 * <bk-surface layer="overlay" padding="sm">
 *   <bk-toast tone="success" heading="Published" dismissible>
 *     The project is live.
 *     <bk-button slot="actions" size="sm" variant="ghost">View</bk-button>
 *   </bk-toast>
 * </bk-surface>
 * ```
 *
 * The heading is plain bold text by default; set `level` (1-6) to expose it as a heading of that
 * level, for example in a notification list.
 *
 * The toast itself is static (not a live region): `<bk-toast-group>` announces its toasts through its
 * own live regions. Dismissing fires a cancelable `cancel`, then hides the element and fires
 * `close` (like `<bk-alert>`). A host can cancel `cancel` to run its own exit animation.
 *
 * i18n keys: `dismiss` (name of the dismiss button; `dismiss-label` overrides it).
 *
 * @tag bk-toast
 * @slot - The message.
 * @slot heading - Rich heading instead of `heading`.
 * @slot icon - Custom icon instead of the tone's.
 * @slot actions - Actions, for example a small ghost `<bk-button>` (Undo, Retry, View). They are at the end of the row,
 *   and below the text when the text does not fit on one line beside them. Actions that do not fit on one line wrap;
 *   each line ends at the end of the toast.
 * @csspart base - The row of icon, text and actions.
 * @csspart icon - The icon.
 * @csspart heading - The heading.
 * @csspart message - The message.
 * @csspart close - The dismiss button.
 * @cssprop --bk-toast-fg - Text colour (default --bk-text).
 * @cssprop --bk-toast-message-color - Message colour under a heading (default --bk-text-muted).
 * @cssprop --bk-toast-icon-color - Icon colour (default --bk-{tone}-text; neutral --bk-text-muted).
 * @cssprop --bk-toast-gap - Space between icon, text and actions (default --bk-space-3).
 * @cssprop --bk-toast-content-gap - Space between heading and message (default --bk-space-0).
 * @fires {Event} cancel - Before the toast is dismissed. Cancel it to keep the toast (or to animate it out yourself). Does not bubble.
 * @fires {Event} close - After the toast hides. Does not bubble.
 * @a11y Static content, not a live region: the `<bk-toast-group>` announces its toasts. `heading` is a heading of `level`. The dismiss button has a name.
 */
export declare class BkToast extends LitElement {
    static properties: {
        tone: {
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
        dismissLabel: {
            attribute: string;
        };
    };
    /** `neutral` (default), `accent`, `info`, `success`, `warning`, `danger`, `attention`: icon and its colour. */
    tone: ToastTone;
    /** Bold first line; use the `heading` slot for rich markup. */
    heading: string;
    /** Exposes `heading` as a heading of this level (1-6). Unset (default): plain bold text. */
    level: 1 | 2 | 3 | 4 | 5 | 6 | undefined;
    /** Icon name; `none` hides the icon. Default per tone. */
    icon: string | undefined;
    /** Shows a dismiss button. */
    dismissible: boolean;
    /** Accessible name of the dismiss button (default: i18n `dismiss`). */
    dismissLabel: string;
    private i18n;
    private slots;
    constructor();
    static styles: import("lit").CSSResult[];
    /** Dismisses like the dismiss button: `cancel` (cancelable), then hides and fires `close`. */
    dismiss(): void;
    render(): import("lit-html").TemplateResult<1>;
}
declare global {
    interface HTMLElementTagNameMap {
        "bk-toast": BkToast;
    }
}
//# sourceMappingURL=bk-toast.d.ts.map