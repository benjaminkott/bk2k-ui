import { type PropertyValues } from "lit";
import { BkElement } from "../internal/element.js";
import { type Placement } from "../internal/anchor.js";
import "./bk-kbd.js";
/**
 * A short text label that shows next to an element on hover and keyboard focus.
 *
 * ```html
 * <bk-tooltip content="Copy link"><bk-button variant="ghost" icon="link" label="Copy link"></bk-button></bk-tooltip>
 * <bk-tooltip for="save-btn" content="Saves a new version"></bk-tooltip>
 * ```
 *
 * Wrap the target, or point at it with `for` (an id in the same document or shadow root).
 * Hover shows the tooltip after `delay` ms (instantly while the pointer moves between tooltips). Keyboard focus shows
 * it at once. It never shows for touch. Following WCAG 1.4.13, it stays while the pointer is
 * over the target or the tooltip itself, and Esc dismisses it without moving the focus.
 *
 * The tooltip sets the text as the accessible description of the target (`aria-description` on the element
 * that receives the focus, for example the inner `<button>` of a `<bk-button>`; ARIA id references cannot reach into
 * shadow roots). The tooltip does not set the description when the text only repeats the `aria-label` of the target.
 * Content of the `content` slot with `aria-hidden="true"` shows but is not part of the description (a label that the
 * name already contains). A native `title`
 * on that element is removed while the tooltip is attached, so the two do not duplicate each other.
 *
 * `shortcut` shows the keys of the action after the text, as keycaps for the platform (`Mod+K`
 * reads ⌘K on a Mac and Ctrl K on other systems; a registered shortcut id also works, see `<bk-kbd>`). It also
 * sets `aria-keyshortcuts` on the target.
 *
 * Use only plain, non-interactive text in a tooltip. Put anything clickable in a `<bk-popover>`.
 *
 * @slot - The target element (when not using `for`).
 * @slot content - Rich tooltip text instead of `content`.
 * @csspart anchor - Wrapper element of the target.
 * @csspart tooltip - The tooltip bubble.
 * @cssprop --bk-tooltip-bg - Background (default --bk-text, that is inverted).
 * @cssprop --bk-tooltip-fg - Text colour (default --bk-surface).
 * @cssprop --bk-tooltip-radius - Corner radius (default --bk-radius-sm).
 * @cssprop --bk-tooltip-offset - Gap between the target and the tooltip (default --bk-space-1-5).
 * @cssprop --bk-tooltip-shadow - Shadow (default --bk-layer-overlay-shadow). The colours stay inverted (own tokens).
 * @cssprop --bk-tooltip-padding - Padding (default --bk-space-1 --bk-space-2).
 * @cssprop --bk-tooltip-font-size - Text size (default --bk-text-xs).
 * @cssprop --bk-tooltip-font-weight - Font weight (default --bk-weight-medium).
 * @cssprop --bk-tooltip-max-width - Maximum width before the text wraps (default --bk-popup-width-sm).
 *
 * @tag bk-tooltip
 * @keyboard Escape - Hide the tooltip. A dialog or a menu around it stays open.
 * @a11y The text is the accessible description of the target (`aria-description` on the element that receives the focus), not its name. The tooltip shows on hover and on keyboard focus, stays while the pointer is over it, and Escape hides it. It contains no interactive content.
 */
export declare class BkTooltip extends BkElement {
    static properties: {
        content: {};
        shortcut: {};
        for: {
            reflect: boolean;
        };
        placement: {
            reflect: boolean;
            useDefault: boolean;
        };
        delay: {
            type: NumberConstructor;
        };
        open: {
            type: BooleanConstructor;
            reflect: boolean;
        };
    };
    /** Tooltip text. */
    content: string;
    /** Keys of the action, shown as keycaps after the text: a combination (`Mod+K`), a named key (`Space`) or a registered shortcut id. */
    shortcut: string | undefined;
    /** Id of the target element, as an alternative to wrapping it. */
    for: string | undefined;
    /** Preferred side: `top` (default), `bottom`, `start`, `end`, `left`, `right`, optionally with `-start` or `-end`. `start` and `end` follow the writing direction. The tooltip flips when the side has no space. */
    placement: Placement;
    /** Hover delay in ms before the tooltip shows (default 400). */
    delay: number;
    /** Whether the tooltip shows. Hover and focus normally set it. Set it to show the tooltip from code. */
    open: boolean;
    private target;
    private listenEl;
    /** What the tooltip changed on the target, to undo when it detaches. `forwarding`: the target renders ARIA itself (bk-button). */
    private described;
    private showTimer?;
    private hideTimer?;
    private stopAnchor?;
    constructor();
    static styles: import("lit").CSSResult[];
    private unsubscribe?;
    /** The control that has `aria-keyshortcuts` from this tooltip. */
    private keyed?;
    private get tip();
    private get anchorEl();
    /** Shows the tooltip now. */
    show(): void;
    /** Hides the tooltip now. */
    hide(): void;
    connectedCallback(): void;
    disconnectedCallback(): void;
    protected firstUpdated(): void;
    protected updated(changed: PropertyValues): void;
    private resolveTarget;
    private unbind;
    /** The keys in `shortcut` itself. Empty for the id of a registered shortcut, also when the id reads as a key. */
    private get ownKeys();
    /** The tooltip text as plain text. */
    get text(): string;
    /** Sets the text as the description of the element that receives the focus. */
    private describe;
    private onEnter;
    private onLeave;
    private onPointerDown;
    /** An action key can open a popup. The tooltip hides then. */
    private onTargetKeydown;
    private onFocusIn;
    private onFocusOut;
    private onDocKeydown;
    private scheduleHide;
    private onTipEnter;
    private onTipLeave;
    render(): import("lit-html").TemplateResult<1>;
}
declare global {
    interface HTMLElementTagNameMap {
        "bk-tooltip": BkTooltip;
    }
}
//# sourceMappingURL=bk-tooltip.d.ts.map