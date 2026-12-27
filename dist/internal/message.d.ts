import { nothing, type TemplateResult } from "lit";
import "../icons/set/check-circle.js";
import "../icons/set/error.js";
import "../icons/set/info.js";
import "../icons/set/notifications.js";
import "../icons/set/warning.js";
/** Tone of a message (`<bk-alert>`, `<bk-toast>`): its icon and the icon colour. */
export type MessageTone = "neutral" | "accent" | "info" | "success" | "warning" | "danger" | "attention";
/** Default icon of each tone. */
export declare const TONE_ICONS: Record<MessageTone, string>;
/** The icon a message shows: `icon` (`none` = no icon), else the icon of the tone. */
export declare function messageIcon(tone: MessageTone, icon: string | undefined): string | null;
/**
 * Dismisses a message like its close button: fires `cancel` (cancelable; a host can keep it or
 * animate it out itself), then hides it and fires `close`. Both events do not bubble.
 */
export declare function dismissMessage(el: HTMLElement): void;
/** The heading text: plain bold text, or a real heading when `level` (1-6) is set. */
export declare function messageHeading(heading: string, level: number | undefined): typeof nothing | TemplateResult<1>;
export interface MessageParts {
    /** Icon name, or null for no icon. */
    icon: string | null;
    /** Rendered heading (see messageHeading); the `heading` slot replaces it. */
    heading: TemplateResult | typeof nothing;
    /** Text read before the content by screen readers only (for example "Warning"). */
    prefix?: string;
    /** Where the `actions` slot goes: `below` the message, or at its `end`, and below it when the text needs the room. */
    actions: "below" | "end";
    /** The `actions` slot has content. */
    hasActions: boolean;
    /** The dismiss button, or nothing. */
    close: TemplateResult | typeof nothing;
    /** Extra classes of the box. */
    boxClass?: string;
}
/**
 * Icon, heading, message, actions and close button of a message (`<bk-alert>`, `<bk-toast>`).
 * Use with `messageStyles` (and `srOnly` for `prefix`).
 */
export declare function messageTemplate(p: MessageParts): TemplateResult<1>;
/**
 * Layout of messageTemplate. The component maps its tokens to private variables:
 *   --_bk-msg-gap (between icon, content and close), --_bk-msg-content-gap (between heading, message and
 *   actions below), --_bk-msg-icon-color.
 * The tone sets --_bk-message-tone-soft and --_bk-message-tone-text on the host.
 * The icon is centred on the first line of text.
 */
export declare const messageStyles: import("lit").CSSResult;
//# sourceMappingURL=message.d.ts.map