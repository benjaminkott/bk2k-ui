import { LitElement, type PropertyValues } from "lit";
import { type Placement } from "../internal/anchor.js";
import { LocalizeController, type MessageKey } from "../i18n.js";
/** Where focus goes when the panel opens. */
export type OpenFocus = "content" | "first" | "last" | "panel";
/**
 * A non-modal popover anchored to a trigger: filters, quick settings, small forms, rich previews.
 *
 * ```html
 * <bk-popover label="Filters">
 *   <bk-button slot="trigger" icon="filter">Filters</bk-button>
 *   …content…
 * </bk-popover>
 * ```
 *
 * Built on the native popover API (`popover="auto"`): it opens in the top layer, so cards with
 * `overflow: hidden` and dialogs never clip it; clicking outside or pressing Esc closes it, and
 * opening another popover closes this one unless it is nested inside. Clicking the trigger toggles
 * it. On open, focus moves to the first focusable element inside (an `[autofocus]` child wins);
 * on close, focus returns to the trigger if it was inside.
 *
 * The trigger keeps its own semantics; the popover adds `aria-haspopup="dialog"` and
 * `aria-expanded` to the element that really takes focus (for a `<bk-button>`, its inner `<button>`).
 * The panel is a non-modal `role="dialog"` named by `label`, or else by the trigger.
 * (aria-controls is not set: ARIA references can't point into a shadow root.)
 *
 * i18n keys: `dialog` (panel name when there is no `label` and no trigger). `label` wins.
 *
 * Positioned with CSS anchor positioning where available, with a JS fallback elsewhere; it flips
 * to the other side when there is no room.
 *
 * @slot trigger - The element that toggles the popover, usually a `<bk-button>` or `<bk-icon-button>`.
 * @slot - Popover content.
 * @csspart anchor - Wrapper around the trigger slot; the box the panel is positioned against.
 * @csspart panel - The floating panel.
 * @cssprop --bk-popover-bg - Background (default --bk-layer-overlay-bg).
 * @cssprop --bk-popover-fg - Text colour (default --bk-text).
 * @cssprop --bk-popover-border - Border colour (default --bk-layer-overlay-border).
 * @cssprop --bk-popover-radius - Corner radius (default --bk-radius-md).
 * @cssprop --bk-popover-shadow - Shadow (default --bk-layer-overlay-shadow).
 * @cssprop --bk-popover-padding - Inner padding (default --bk-space-3).
 * @cssprop --bk-popover-offset - Gap between trigger and panel, read on open (default --bk-space-1).
 * @cssprop --bk-popover-font-size - Text size (default --bk-text-md).
 * @cssprop --bk-popover-max-width - Max width (default --bk-popup-width-lg, never wider than the viewport).
 * @cssprop --bk-popover-max-height - Max height before the content scrolls (default --bk-popup-height-lg).
 * @fires open - After the popover opened. Does not bubble, like the native `toggle`.
 * @fires close - After the popover closed (trigger, Esc, outside click or `hide()`). Does not bubble.
 * @fires toggle - A `ToggleEvent` (`oldState`/`newState`) after it opened or closed. Does not bubble.
 *
 * @tag bk-popover
 */
export declare class BkPopover extends LitElement {
    static properties: {
        open: {
            type: BooleanConstructor;
            reflect: boolean;
        };
        placement: {
            reflect: boolean;
        };
        label: {};
    };
    /** Whether the panel is showing. Set it, or use `show()`, `hide()` and `toggle()`. */
    open: boolean;
    /** Preferred side and alignment: `bottom-start` (default), `bottom`, `bottom-end`, `top-*`, `left-*`, `right-*`. Flips when there is no room. */
    placement: Placement;
    /** Accessible name of the panel. Defaults to the trigger's name, else the i18n text `dialog`. */
    label: string | undefined;
    protected readonly i18n: LocalizeController;
    /** i18n key of the panel's name when there is neither `label` nor a trigger. */
    protected fallbackNameKey: MessageKey;
    /** The slotted trigger element, if any. */
    protected trigger: HTMLElement | null;
    /** `aria-haspopup` value and role of the panel. */
    protected popupRole: "dialog" | "menu";
    /** Where focus goes on the next open. */
    protected openFocus: OpenFocus;
    private stopAnchor?;
    private openAtPointerDown;
    private restoreFocus;
    /** Set right before a close that must not move focus back (e.g. Tab out of a menu). */
    protected skipFocusRestore: boolean;
    constructor();
    static styles: import("lit").CSSResult[];
    /** The floating panel element. */
    protected get panel(): HTMLElement | null;
    private get anchorEl();
    /** Opens the popover. */
    show(): void;
    /** Closes the popover. */
    hide(): void;
    /** Toggles the popover; `force` opens (true) or closes (false) it. */
    toggle(force?: boolean): void;
    disconnectedCallback(): void;
    protected updated(changed: PropertyValues): void;
    /** Moves focus into the freshly opened panel. Subclasses override for their own model. */
    protected focusOnOpen(_intent: OpenFocus): void;
    /** Puts aria-haspopup/aria-expanded on the trigger's focusable element and names the panel. */
    protected syncTrigger(): void;
    private onTriggerSlot;
    private onTriggerPointerDown;
    private onTriggerClick;
    /** Where focus goes back when the panel closes with focus inside: the trigger. */
    protected get focusReturn(): HTMLElement | null;
    /** Whether focus is in the panel or its content (not on the trigger). */
    protected focusInPanel(): boolean;
    /** Keyboard on the trigger; the menu adds ArrowUp/ArrowDown. */
    protected onTriggerKeydown(_e: KeyboardEvent): void;
    /** Keyboard inside the panel. */
    protected onPanelKeydown(_e: KeyboardEvent): void;
    private onBeforeToggle;
    private onToggle;
    /** CSS part name of the panel; subclasses override. */
    protected get panelPart(): string;
    /**
     * The element with class `anchor` that the panel is positioned against, around the trigger
     * slot. Subclasses that open without a trigger (a context menu) render their own.
     */
    protected renderAnchor(): import("lit-html").TemplateResult<1>;
    render(): import("lit-html").TemplateResult<1>;
    /** Panel content; subclasses override. */
    protected renderPanel(): import("lit-html").TemplateResult<1>;
}
declare global {
    interface HTMLElementTagNameMap {
        "bk-popover": BkPopover;
    }
}
//# sourceMappingURL=bk-popover.d.ts.map