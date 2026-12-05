import { LitElement, type PropertyValues } from "lit";
import { type Placement } from "../internal/anchor.js";
import "./bk-kbd.js";
/**
 * A short text label that appears next to an element on hover and keyboard focus.
 *
 * ```html
 * <bk-tooltip content="Copy link"><bk-button variant="ghost" icon="link" label="Copy link"></bk-button></bk-tooltip>
 * <bk-tooltip for="save-btn" content="Saves a new version"></bk-tooltip>
 * ```
 *
 * Wrap the target, or point at it with `for` (an id in the same document or shadow root).
 * Hover shows it after `delay` ms (instantly while moving between tooltips), keyboard focus shows
 * it at once, and it never shows for touch. Following WCAG 1.4.13 it stays while the pointer is
 * over the target or the tooltip itself, and Esc dismisses it without moving focus.
 *
 * The tooltip exposes the text as the target's accessible description (`aria-description` on the element
 * that takes focus, for example the inner `<button>` of a `<bk-button>`; ARIA id references can't reach into
 * shadow roots). The tooltip skips it when the text only repeats the target's `aria-label`. A native `title`
 * on that element goes away while the tooltip is attached, so the two don't double up.
 *
 * `shortcut` shows the keys of the action after the text, as keycaps for the platform (`Mod+K`
 * reads ⌘K on a Mac, Ctrl K elsewhere; a registered shortcut id works too, see `<bk-kbd>`), and
 * sets `aria-keyshortcuts` on the target.
 *
 * Keep tooltips to plain, non-interactive text; anything clickable belongs in a `<bk-popover>`.
 *
 * @slot - The target element (when not using `for`).
 * @slot content - Rich tooltip text instead of `content`.
 * @csspart anchor - Wrapper around the target.
 * @csspart tooltip - The tooltip bubble.
 * @cssprop --bk-tooltip-bg - Background (default --bk-text, that is inverted).
 * @cssprop --bk-tooltip-fg - Text colour (default --bk-surface).
 * @cssprop --bk-tooltip-radius - Corner radius (default --bk-radius-sm).
 * @cssprop --bk-tooltip-shadow - Shadow (default --bk-layer-overlay-shadow). Colours stay inverted (own tokens).
 * @cssprop --bk-tooltip-padding - Padding (default --bk-space-1 --bk-space-2).
 * @cssprop --bk-tooltip-font-size - Text size (default --bk-text-xs).
 * @cssprop --bk-tooltip-font-weight - Font weight (default --bk-weight-medium).
 * @cssprop --bk-tooltip-max-width - Max width before the text wraps (default --bk-popup-width-sm).
 *
 * @tag bk-tooltip
 * @keyboard Escape - Hide the tooltip. A dialog or a menu around it stays open.
 * @a11y The text is the accessible description of the target (`aria-description` on the element that takes the focus), not its name. The tooltip shows on hover and on keyboard focus, stays while the pointer is over it, and Escape hides it. It holds no interactive content.
 */
export declare class BkTooltip extends LitElement {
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
        offset: {
            type: NumberConstructor;
        };
        open: {
            type: BooleanConstructor;
            reflect: boolean;
        };
    };
    /** Tooltip text. */
    content: string;
    /** Keys of the action, shown as keycaps after the text: a combination (`Mod+K`) or a registered shortcut id. */
    shortcut: string | undefined;
    /** Id of the target element, as an alternative to wrapping it. */
    for: string | undefined;
    /** Preferred side: `top` (default), `bottom`, `start`, `end`, `left`, `right`, optionally with `-start` or `-end`. `start` and `end` follow the writing direction. The tooltip flips when the side has no room. */
    placement: Placement;
    /** Hover delay in ms before it shows (default 400). */
    delay: number;
    /** Gap between target and tooltip in px (default 6). */
    offset: number;
    /** Whether the tooltip is showing. Normally driven by hover/focus; set it to show one programmatically. */
    open: boolean;
    private target;
    private listenEl;
    /** What we changed on the target, to undo on detach. `forwarding`: the target renders ARIA itself (bk-button). */
    private described;
    private showTimer?;
    private hideTimer?;
    private stopAnchor?;
    constructor();
    static styles: import("lit").CSSResult[];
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
    /** The tooltip text as plain text. */
    get text(): string;
    /** Exposes the text as the description of the element that takes focus. */
    private describe;
    private onEnter;
    private onLeave;
    private onPointerDown;
    /** An action key can open a popup: the tooltip gives way. */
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