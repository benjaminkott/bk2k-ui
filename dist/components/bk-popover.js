import { LitElement, css, html, nothing } from "lit";
import { ifDefined } from "lit/directives/if-defined.js";
import { anchorPopover, containsDeep, deepActiveElement, popupOffset, rendered, setTriggerAria, triggerInactive } from "../internal/anchor.js";
import { LocalizeController } from "../i18n.js";
import { define } from "../internal/define.js";
import { emitLifecycle, emitToggle } from "../internal/events.js";
import { base, popupMotion, popupSurface } from "../internal/styles.js";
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
export class BkPopover extends LitElement {
    static properties = {
        open: { type: Boolean, reflect: true },
        placement: { reflect: true },
        label: {},
    };
    i18n = new LocalizeController(this);
    /** i18n key of the panel's name when there is neither `label` nor a trigger. */
    fallbackNameKey = "dialog";
    /** The slotted trigger element, if any. */
    trigger = null;
    /** `aria-haspopup` value and role of the panel. */
    popupRole = "dialog";
    /** Where focus goes on the next open. */
    openFocus = "content";
    stopAnchor;
    openAtPointerDown = false;
    restoreFocus = false;
    /** Set right before a close that must not move focus back (e.g. Tab out of a menu). */
    skipFocusRestore = false;
    constructor() {
        super();
        this.open = false;
        this.placement = "bottom-start";
    }
    static styles = [base, popupSurface, popupMotion, css `
    :host { display: inline-block; vertical-align: middle; }
    .anchor { display: inline-flex; vertical-align: middle; max-width: 100%; }
    .panel {
      --_popup-bg: var(--bk-popover-bg);
      --_popup-fg: var(--bk-popover-fg);
      --_popup-border: var(--bk-popover-border);
      --_popup-radius: var(--bk-popover-radius);
      --_popup-shadow: var(--bk-popover-shadow);
      --_popup-padding: var(--bk-popover-padding, var(--bk-space-3));
      --_popup-offset: var(--bk-popover-offset);
      --_popup-max-width: var(--bk-popover-max-width, var(--bk-popup-width-lg));
      --_popup-max-height: var(--bk-popover-max-height, var(--bk-popup-height-lg));
      width: max-content;
      font-size: var(--bk-popover-font-size, var(--bk-text-md)); line-height: var(--bk-leading);
    }
    .panel:focus { outline: none; }
  `];
    /** The floating panel element. */
    get panel() {
        return this.renderRoot?.querySelector(".panel") ?? null;
    }
    get anchorEl() {
        return this.renderRoot?.querySelector(".anchor") ?? null;
    }
    /** Opens the popover. */
    show() {
        this.open = true;
    }
    /** Closes the popover. */
    hide() {
        this.open = false;
    }
    /** Toggles the popover; `force` opens (true) or closes (false) it. */
    toggle(force) {
        this.open = force ?? !this.open;
    }
    disconnectedCallback() {
        super.disconnectedCallback();
        this.stopAnchor?.();
        this.stopAnchor = undefined;
    }
    updated(changed) {
        super.updated(changed);
        if (!changed.has("open"))
            return;
        const panel = this.panel;
        if (!panel || !this.isConnected)
            return;
        if (this.open && !panel.matches(":popover-open")) {
            this.skipFocusRestore = false;
            try {
                panel.showPopover(this.trigger ? { source: this.trigger } : undefined);
            }
            catch {
                panel.showPopover();
            }
            this.stopAnchor?.();
            this.stopAnchor = anchorPopover(panel, this.anchorEl, { placement: this.placement, offset: popupOffset(panel) });
            this.syncTrigger();
            this.focusOnOpen(this.openFocus);
            this.openFocus = "content";
        }
        else if (!this.open && panel.matches(":popover-open")) {
            panel.hidePopover();
            this.syncTrigger();
        }
    }
    /** Moves focus into the freshly opened panel. Subclasses override for their own model. */
    focusOnOpen(_intent) {
        const els = [...this.querySelectorAll("*")].filter((el) => !this.trigger?.contains(el));
        for (const el of [...els.filter((el) => el.hasAttribute("autofocus")), ...els]) {
            if (el.getAttribute("tabindex") === "-1" || el.disabled)
                continue;
            el.focus({ preventScroll: true });
            if (containsDeep(el, deepActiveElement()))
                return;
        }
    }
    /** Puts aria-haspopup/aria-expanded on the trigger's focusable element and names the panel. */
    syncTrigger() {
        const t = this.trigger;
        if (!t)
            return;
        setTriggerAria(t, { haspopup: this.popupRole, expanded: this.open });
        const panel = this.panel;
        if (panel && "ariaLabelledByElements" in panel)
            panel.ariaLabelledByElements = this.label ? null : [t];
    }
    async onTriggerSlot(e) {
        const next = e.target.assignedElements()[0] ?? null;
        if (next === this.trigger)
            return;
        if (this.trigger) {
            setTriggerAria(this.trigger, { haspopup: null, expanded: null });
        }
        this.trigger = next;
        this.requestUpdate();
        await rendered(next);
        if (this.trigger === next)
            this.syncTrigger();
    }
    onTriggerPointerDown() {
        // Light dismiss closes the panel before the click arrives; remember it was open so the click doesn't reopen it.
        this.openAtPointerDown = this.open;
    }
    onTriggerClick(e) {
        if (!this.trigger || !e.composedPath().includes(this.trigger))
            return;
        const wasOpen = e.detail > 0 ? this.openAtPointerDown : this.open;
        this.openAtPointerDown = false;
        if (wasOpen) {
            this.hide();
            return;
        }
        if (triggerInactive(this.trigger))
            return;
        // detail is 0 for clicks synthesised from Enter/Space.
        this.openFocus = e.detail === 0 ? "first" : "panel";
        this.show();
    }
    /** Where focus goes back when the panel closes with focus inside: the trigger. */
    get focusReturn() {
        return this.trigger;
    }
    /** Whether focus is in the panel or its content (not on the trigger). */
    focusInPanel() {
        const a = deepActiveElement();
        return containsDeep(this, a) && !containsDeep(this.trigger, a);
    }
    /** Keyboard on the trigger; the menu adds ArrowUp/ArrowDown. */
    onTriggerKeydown(_e) { }
    /** Keyboard inside the panel. */
    onPanelKeydown(_e) { }
    onBeforeToggle(e) {
        if (e.newState !== "closed")
            return;
        this.restoreFocus = !this.skipFocusRestore && this.focusInPanel();
        this.skipFocusRestore = false;
    }
    onToggle(e) {
        if (e.newState === "open") {
            emitLifecycle(this, "open");
            emitToggle(this, true);
            return;
        }
        this.stopAnchor?.();
        this.stopAnchor = undefined;
        if (this.open)
            this.open = false;
        this.syncTrigger();
        const back = this.focusReturn;
        if (this.restoreFocus && !containsDeep(back, deepActiveElement()))
            back?.focus();
        this.restoreFocus = false;
        emitLifecycle(this, "close");
        emitToggle(this, false);
    }
    /** CSS part name of the panel; subclasses override. */
    get panelPart() {
        return "panel";
    }
    /**
     * The element with class `anchor` that the panel is positioned against, around the trigger
     * slot. Subclasses that open without a trigger (a context menu) render their own.
     */
    renderAnchor() {
        return html `<span class="anchor" part="anchor" @pointerdown=${this.onTriggerPointerDown} @click=${this.onTriggerClick}
        @keydown=${(e) => this.onTriggerKeydown(e)}><slot name="trigger" @slotchange=${this.onTriggerSlot}></slot></span>`;
    }
    render() {
        return html `${this.renderAnchor()}
      <div class="panel" part=${this.panelPart} popover="auto" role=${this.popupRole} tabindex="-1"
          aria-label=${ifDefined(this.label || (this.trigger ? undefined : this.i18n.t(this.fallbackNameKey)))} aria-orientation=${this.popupRole === "menu" ? "vertical" : nothing}
          @beforetoggle=${this.onBeforeToggle} @toggle=${this.onToggle} @keydown=${(e) => this.onPanelKeydown(e)}>
        ${this.renderPanel()}
      </div>`;
    }
    /** Panel content; subclasses override. */
    renderPanel() {
        return html `<slot></slot>`;
    }
}
define("bk-popover", BkPopover);
//# sourceMappingURL=bk-popover.js.map