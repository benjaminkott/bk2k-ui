import { nothing, type PropertyValues } from "lit";
import { PopoverBase } from "../internal/popover-base.js";
export type { SheetMode, OpenFocus } from "../internal/popover-base.js";
/**
 * A non-modal popover that is anchored to a trigger. Use it for filters, quick settings, small forms and rich previews.
 *
 * ```html
 * <bk-popover label="Filters">
 *   <bk-button slot="trigger" icon="filter">Filters</bk-button>
 *   …content…
 * </bk-popover>
 * ```
 *
 * It uses the native popover API (`popover="auto"`). It opens in the top layer, so cards with
 * `overflow: hidden` and dialogs never clip it. A click outside or Esc closes it. When another popover opens, this one closes
 * unless the other popover is nested inside it. A click on the trigger toggles
 * the popover. When it opens, the focus moves to the first focusable element inside (an `[autofocus]` child has priority).
 * When it closes, the focus returns to the trigger if the focus was inside.
 *
 * The trigger keeps its own semantics. The popover adds `aria-haspopup="dialog"` and
 * `aria-expanded` to the element that receives the focus (for a `<bk-button>`, its inner `<button>`).
 * `label` names the panel, a non-modal `role="dialog"`. Without `label`, the trigger names it.
 * (The component does not set aria-controls, because ARIA references cannot point into a shadow root.)
 *
 * `for` anchors the popover to an element by id (same document or shadow root) instead of a
 * `trigger` slot. A click on that element toggles the popover, and `show()` opens it from code. Use it for a
 * coachmark, a tip that points at a part of the page.
 *
 * `hover` makes a preview card. It opens when the pointer rests on the trigger (after `delay`, default
 * 500 ms) or when the trigger gets keyboard focus. It closes `close-delay` (default 200 ms) after
 * the pointer and the focus leave both the trigger and the card. The pointer can enter the card. The
 * trigger keeps its own behaviour (a link navigates, a click does not toggle). Esc closes the card without
 * moving the pointer or the focus, and touch does not open it. It follows WCAG 1.4.13 (dismissible, hoverable,
 * persistent). The card has no light dismiss and does not receive the focus. A hover card must not be the only way
 * to reach something. A link in it must be reachable another way, because touch never opens the card.
 * The trigger gets `aria-details` that refers to the content.
 *
 * ```html
 * <bk-popover hover label="Alex Rivera">
 *   <a slot="trigger" href="/people/alex">Alex Rivera</a>
 *   <bk-stack>…card…</bk-stack>
 * </bk-popover>
 * ```
 *
 * `selection-for="<id>"` shows the popover at the text that the user selects inside that element (a virtual
 * anchor at the selection), for example a toolbar with Ask, Comment or Copy. It opens while the selection is not empty.
 * It closes when the selection collapses or leaves the element. It follows the scroll and does not take the focus from the text.
 * Press Alt+F10 to move the focus into the popover. Esc closes it. It does not open on touch screens
 * (`pointer: coarse`), where the system shows its own menu. Set `placement="top"` to show it above the text.
 * Name it with `label`.
 *
 * Below the width `--bk-sheet-below` (default 40rem), the panel is a bottom sheet instead of an anchored
 * popup. It rises from the bottom edge over a scrim, with a handle, and stays clear of the safe area and the on-screen
 * keyboard. The content, the trigger and the ARIA stay the same. The scrim, Esc and a swipe down on the handle
 * close it. `sheet="never"` keeps it anchored. `sheet="always"` makes it a sheet on every width. The popover reads the width
 * once, when it opens. A `hover` or `selection-for` popover is never a sheet.
 *
 * **Without script.** `<button commandfor="p1" command="--toggle">` opens and closes the popover (also
 * `--show`, `--hide` and the native `show-popover`, `hide-popover`, `toggle-popover`). The popover anchors to
 * that button, which gets `aria-haspopup` and `aria-expanded`. Browsers without the Invoker Commands API use a
 * small click fallback.
 *
 * i18n keys: `dialog` (panel name when there is no `label` and no trigger). `label` has priority.
 *
 * The content steps up from the colour of the panel, as in `<bk-surface layered>`. A card or a raised `<bk-surface>` in
 * the popover is one step lighter than the panel in the dark theme. The content does not need `layered`. The content
 * level is the level of the page plus 2 (the overlay layer). `--bk-popover-bg` changes only the colour of the panel.
 * With another colour, set `--bk-popover-content-level` to the level of that colour.
 *
 * The popover uses CSS anchor positioning where available, and a JS fallback elsewhere. It flips
 * to the other side when there is no space.
 *
 * @slot trigger - The element that toggles the popover, usually a `<bk-button>` or `<bk-button variant="ghost">`.
 * @slot - Popover content.
 * @csspart anchor - Wrapper element of the trigger slot. The panel is positioned against this box.
 * @csspart panel - The floating panel.
 * @cssprop --bk-popover-bg - Background (default --bk-layer-overlay-bg).
 * @cssprop --bk-popover-fg - Text colour (default --bk-text).
 * @cssprop --bk-popover-content-level - Level of the content (`--bk-level`; default the level of the page plus 2).
 * @cssprop --bk-popover-border - Border colour (default --bk-layer-overlay-border).
 * @cssprop --bk-popover-radius - Corner radius (default --bk-radius-md).
 * @cssprop --bk-popover-shadow - Shadow (default --bk-layer-overlay-shadow).
 * @cssprop --bk-popover-padding - Inner padding (default --bk-space-3).
 * @cssprop --bk-popover-offset - Gap between trigger and panel, read when the popover opens (default --bk-space-1).
 * @cssprop --bk-popover-font-size - Text size (default --bk-text-md).
 * @cssprop --bk-popover-max-width - Maximum width (default --bk-popup-width-lg, never wider than the viewport).
 * @cssprop --bk-popover-max-height - Maximum height before the content scrolls (default --bk-popup-height-lg).
 * @cssprop --bk-popover-sheet-radius - Radius of the top corners of the bottom sheet, also for a menu (default --bk-radius-xl).
 * @cssprop --bk-popover-sheet-max-height - Maximum height of the sheet (default 90% of the viewport, less the top safe area).
 * @cssprop --bk-popover-sheet-backdrop - Colour of the scrim behind the sheet (default --bk-scrim).
 * @cssprop --bk-popover-sheet-handle-color - Colour of the handle bar of the sheet (default --bk-line-strong).
 * @fires {Event} open - Fires after the popover opens. Does not bubble, like the native `toggle`.
 * @fires {Event} close - Fires after the popover closes (trigger, Esc, outside click or `hide()`). Does not bubble.
 * @fires {ToggleEvent} toggle - A `ToggleEvent` (`oldState`/`newState`) that fires after the popover opens or closes. Does not bubble.
 *
 * @tag bk-popover
 * @keyboard Escape - Close the popover.
 * @keyboard Alt + F10 - With `selection-for`: move the focus into the toolbar of the selection.
 * @a11y The panel is a non-modal `dialog` with a name (`label`, else the trigger). The trigger gets `aria-haspopup="dialog"` and `aria-expanded`. When the popover opens, the focus moves to the first focusable element inside. When it closes, the focus returns to the trigger.
 */
export declare class BkPopover extends PopoverBase {
    static properties: {
        open: {
            type: BooleanConstructor;
            reflect: boolean;
        };
        placement: {
            reflect: boolean;
            useDefault: boolean;
        };
        label: {};
        htmlFor: {
            attribute: string;
        };
        sheet: {
            reflect: boolean;
            useDefault: boolean;
        };
        hover: {
            type: BooleanConstructor;
            reflect: boolean;
        };
        delay: {
            type: NumberConstructor;
        };
        closeDelay: {
            type: NumberConstructor;
            attribute: string;
        };
        selectionFor: {
            attribute: string;
        };
    };
    /** A preview card. It opens on hover or keyboard focus of the trigger. It stays open while the pointer is on the trigger or the card. */
    hover: boolean;
    /** With `hover`: milliseconds that the pointer or focus rests on the trigger before the card opens (default 500). */
    delay: number;
    /** With `hover`: milliseconds before the card closes after the pointer and focus leave the trigger and the card (default 200). */
    closeDelay: number;
    /** Id of an element. The popover shows at the text that the user selects inside it (a toolbar for the selection). */
    selectionFor: string | undefined;
    constructor();
    static styles: import("lit").CSSResult[];
    connectedCallback(): void;
    disconnectedCallback(): void;
    protected get manual(): boolean;
    protected get triggerPassive(): boolean;
    protected virtualAnchor(): HTMLElement | null;
    protected onOpened(): void;
    protected onClosed(): void;
    protected updated(changed: PropertyValues): void;
    protected onPanelMouseDown(e: MouseEvent): void;
    protected renderPanel(): import("lit-html").TemplateResult<1>;
    protected renderExtra(): typeof nothing | import("lit-html").TemplateResult<1>;
    private hv;
    private hoverTimer?;
    protected onHoverPointer(part: "trigger" | "panel", on: boolean, e: PointerEvent): void;
    private onHoverFocusIn;
    private onHoverFocusOut;
    /** Opens or closes after the delay, unless the requested state changed again in the meantime. */
    private hoverSync;
    /** Esc closes a hover card or selection toolbar. Alt+F10 moves the focus into a selection toolbar. */
    private onDocumentKeydown;
    private selRange?;
    private selFrame;
    private selectionAnchor;
    private listenSelection;
    private unlistenSelection;
    private onSelectionChange;
    /** The selection inside the container of `selection-for`, or null. */
    private currentSelection;
    private syncSelection;
    /** Puts the virtual anchor on the rectangle of the selection. */
    private placeSelectionAnchor;
    private onSelectionScroll;
    /** Moves the focus into the content (the keyboard way into a selection toolbar). */
    protected focusInside(): void;
}
declare global {
    interface HTMLElementTagNameMap {
        "bk-popover": BkPopover;
    }
}
//# sourceMappingURL=bk-popover.d.ts.map