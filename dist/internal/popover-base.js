import { LitElement, css, html, nothing } from "lit";
import { ifDefined } from "lit/directives/if-defined.js";
import { anchorPopover, containsDeep, deepActiveElement, popupOffset, rendered, setTriggerAria, triggerInactive } from "./anchor.js";
import { commandOf, installCommandFallback } from "./command.js";
import { LocalizeController } from "../i18n.js";
import { emitLifecycle, emitToggle } from "./events.js";
import { popupAsSheet, sheetStyles } from "./sheet.js";
import { base, popupMotion, popupSurface } from "./styles.js";
installCommandFallback();
/**
 * The shared part of `<bk-popover>` and `<bk-menu>`: a native popover (top layer, light dismiss) anchored
 * to a `trigger` slot, an element given by `for`, or an invoker command button, with a bottom sheet on a
 * narrow screen. It has no tag. Hover cards and selection toolbars belong to `<bk-popover>` only.
 */
export class PopoverBase extends LitElement {
    static properties = {
        open: { type: Boolean, reflect: true },
        placement: { reflect: true, useDefault: true },
        label: {},
        htmlFor: { attribute: "for" },
        sheet: { reflect: true, useDefault: true },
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
    /** The element found by `for`; it replaces the trigger slot. */
    forTarget = null;
    openAtPointerDown = false;
    restoreFocus = false;
    /** Set right before a close that must not move focus back (for example Tab out of a menu). */
    skipFocusRestore = false;
    /** The default of `sheet`. A subclass overrides it: Lit keeps the first value as the default and does not reflect it. */
    get defaultSheet() { return "auto"; }
    constructor() {
        super();
        this.open = false;
        this.placement = "bottom-start";
        this.sheet = this.defaultSheet;
        this.addEventListener("command", (e) => this.onCommand(e));
    }
    static styles = [base, popupSurface, popupMotion, sheetStyles, css `
    :host { display: inline-block; vertical-align: middle; }
    /* A container can let the trigger fill its row: bk-nav sets grid for a menu among its items. */
    .anchor { display: var(--_bk-popover-anchor-display, inline-flex); vertical-align: middle; max-width: 100%; }
    .panel {
      --_bk-popup-bg: var(--bk-popover-bg);
      --_bk-popup-fg: var(--bk-popover-fg);
      --_bk-popup-border: var(--bk-popover-border);
      --_bk-popup-radius: var(--bk-popover-radius);
      --_bk-popup-shadow: var(--bk-popover-shadow);
      --_bk-popup-padding: var(--bk-popover-padding, var(--bk-space-3));
      --_bk-popup-offset: var(--bk-popover-offset);
      --_bk-popup-max-width: var(--bk-popover-max-width, var(--bk-popup-width-lg));
      --_bk-popup-max-height: var(--bk-popover-max-height, var(--bk-popup-height-lg));
      width: max-content;
      font-size: var(--bk-popover-font-size, var(--bk-text-md)); line-height: var(--bk-line-height-body);
    }
    .panel:focus { outline: none; }
    /* The bottom sheet: below --bk-sheet-below the panel rises from the bottom edge over a scrim. */
    .sheet-handle { display: none; }
    .panel[data-sheet]:popover-open { display: flex; flex-direction: column; }
    .panel[data-sheet] > :not(.sheet-handle) { min-block-size: 0; }
    .panel[data-sheet] .sheet-handle {
      flex: none; display: grid; place-items: center; min-block-size: var(--bk-target-min); margin-block-start: calc(-1 * var(--bk-space-2));
      cursor: grab; touch-action: none; user-select: none;
    }
    .sheet-handle::before {
      content: ""; inline-size: var(--bk-space-10); block-size: var(--bk-space-1); border-radius: var(--bk-radius-full);
      background: var(--bk-popover-sheet-handle-color, var(--bk-line-strong));
    }
    .panel[data-sheet].dragging { transition: none; }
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
    /** Finds the element of `for` and listens on it like on a slotted trigger. */
    resolveFor() {
        const next = this.htmlFor ? this.getRootNode().getElementById?.(this.htmlFor) ?? null : null;
        if (next === this.forTarget)
            return;
        this.unlistenFor();
        this.forTarget = next;
        if (next) {
            next.addEventListener("pointerdown", this.onForPointerDown);
            next.addEventListener("click", this.onForClick);
            next.addEventListener("keydown", this.onForKeydown);
            next.addEventListener("pointerenter", this.onForEnter);
            next.addEventListener("pointerleave", this.onForLeave);
            this.trigger = next;
        }
        else if (this.trigger && !this.trigger.assignedSlot)
            this.trigger = null;
        this.syncTrigger();
    }
    unlistenFor() {
        const t = this.forTarget;
        if (!t)
            return;
        t.removeEventListener("pointerdown", this.onForPointerDown);
        t.removeEventListener("click", this.onForClick);
        t.removeEventListener("keydown", this.onForKeydown);
        t.removeEventListener("pointerenter", this.onForEnter);
        t.removeEventListener("pointerleave", this.onForLeave);
        setTriggerAria(t, { haspopup: null, expanded: null, controls: null });
        this.forTarget = null;
    }
    onForPointerDown = () => this.onTriggerPointerDown();
    onForClick = (e) => this.onTriggerClick(e);
    onForKeydown = (e) => {
        this.onTriggerKeydown(e);
        this.escape(e);
    };
    onForEnter = (e) => this.onHoverPointer("trigger", true, e);
    onForLeave = (e) => this.onHoverPointer("trigger", false, e);
    connectedCallback() {
        super.connectedCallback();
        if (this.htmlFor)
            this.resolveFor();
    }
    disconnectedCallback() {
        super.disconnectedCallback();
        this.unlistenFor();
        this.onClosed();
        this.stopAnchor?.();
        this.stopAnchor = undefined;
    }
    // ---- the bottom sheet ------------------------------------------------------------------------
    /** A swipe down on the handle closes the sheet; the scrim and Esc work as well. */
    onSheetDown(e) {
        const panel = this.panel;
        if (!panel || e.button !== 0)
            return;
        const start = e.clientY;
        const t0 = e.timeStamp;
        panel.classList.add("dragging");
        let dy = 0;
        const move = (ev) => {
            if (ev.pointerId !== e.pointerId)
                return;
            dy = Math.max(0, ev.clientY - start);
            panel.style.translate = `0 ${dy}px`;
        };
        const end = (ev) => {
            if (ev.pointerId !== e.pointerId)
                return;
            window.removeEventListener("pointermove", move);
            window.removeEventListener("pointerup", end);
            window.removeEventListener("pointercancel", end);
            panel.classList.remove("dragging");
            const fast = dy > 24 && dy / Math.max(1, ev.timeStamp - t0) > 0.5;
            const far = dy > panel.offsetHeight / 3;
            if (ev.type === "pointerup" && (fast || far))
                this.hide();
            panel.style.translate = "";
        };
        window.addEventListener("pointermove", move);
        window.addEventListener("pointerup", end);
        window.addEventListener("pointercancel", end);
    }
    // ---- invoker commands ------------------------------------------------------------------------
    /** The button of an invoker command that has no slotted trigger: the popover anchors to it. */
    commandSource = null;
    /** Whether it was open when the pointer went down on the command button (light dismiss closes it before the click). */
    commandPointerOpen;
    onCommandPointerDown = () => (this.commandPointerOpen = this.open);
    onCommand(e) {
        const { command, source } = commandOf(e);
        const act = { "--show": "show", "show-popover": "show", "--hide": "hide", "hide-popover": "hide", "--toggle": "toggle", "toggle-popover": "toggle" }[command];
        if (!act)
            return;
        if (source && (!this.trigger || this.trigger === this.commandSource) && source !== this.forTarget)
            this.adoptCommandSource(source);
        const wasOpen = this.commandPointerOpen ?? this.open;
        const keyboard = this.commandPointerOpen === undefined;
        this.commandPointerOpen = undefined;
        if (act === "hide" || (act === "toggle" && wasOpen))
            return this.hide();
        if (this.commandSource && triggerInactive(this.commandSource))
            return;
        this.openFocus = keyboard ? "first" : "panel";
        this.show();
    }
    adoptCommandSource(source) {
        if (this.commandSource === source)
            return;
        this.commandSource?.removeEventListener("pointerdown", this.onCommandPointerDown);
        if (this.commandSource)
            setTriggerAria(this.commandSource, { haspopup: null, expanded: null, controls: null });
        this.commandSource = source;
        this.trigger = source;
        source.addEventListener("pointerdown", this.onCommandPointerDown);
    }
    updated(changed) {
        super.updated(changed);
        if (changed.has("htmlFor") || (changed.has("open") && this.open && this.htmlFor))
            this.resolveFor();
        if (!changed.has("open"))
            return;
        const panel = this.panel;
        if (!panel || !this.isConnected)
            return;
        if (this.open && !panel.matches(":popover-open")) {
            this.skipFocusRestore = false;
            const sheet = !this.manual && popupAsSheet(panel, this.sheet);
            if (this.manual)
                panel.removeAttribute("data-sheet");
            if (sheet)
                panel.style.marginTop = "";
            try {
                panel.showPopover(this.trigger ? { source: this.trigger } : undefined);
            }
            catch {
                panel.showPopover();
            }
            this.stopAnchor?.();
            this.stopAnchor = undefined;
            if (!sheet) {
                const anchor = this.forTarget ?? this.virtualAnchor() ?? this.commandSource ?? this.anchorEl;
                this.stopAnchor = anchorPopover(panel, anchor, { placement: this.placement, offset: popupOffset(panel) });
            }
            this.syncTrigger();
            this.onOpened();
            // A hover card and a selection toolbar leave focus where it is.
            if (!this.manual)
                this.focusOnOpen(this.openFocus);
            this.openFocus = "content";
        }
        else if (!this.open && panel.matches(":popover-open")) {
            panel.hidePopover();
            this.syncTrigger();
        }
        if (!this.open)
            this.onClosed();
    }
    /** No light dismiss and no focus move: a hover card and a selection toolbar close by their own rules. */
    get manual() {
        return false;
    }
    /** The trigger keeps its own behaviour (a click does not toggle) and only gets `aria-details`. */
    get triggerPassive() {
        return false;
    }
    /** A virtual anchor element instead of the trigger (the selection toolbar). */
    virtualAnchor() {
        return null;
    }
    /** The pointer entered or left the trigger or the panel (hover cards). */
    onHoverPointer(_part, _on, _e) { }
    /** After the panel opened. */
    onOpened() { }
    /** After the panel closed, and when the element leaves the document. */
    onClosed() { }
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
        // aria-controls points at the content in the light DOM: the panel itself is in the shadow root, which the trigger cannot reach.
        const content = this.panel?.querySelector("slot:not([name])")?.assignedElements() ?? null;
        if (this.triggerPassive)
            setTriggerAria(t, { haspopup: null, expanded: null, controls: null, details: content });
        else
            setTriggerAria(t, { haspopup: this.popupRole, expanded: this.open, controls: content, details: null });
        const panel = this.panel;
        if (panel && "ariaLabelledByElements" in panel)
            panel.ariaLabelledByElements = this.label ? null : [t];
    }
    async onTriggerSlot(e) {
        const next = e.target.assignedElements()[0] ?? null;
        if (this.forTarget || next === this.trigger)
            return;
        if (this.trigger) {
            setTriggerAria(this.trigger, { haspopup: null, expanded: null, controls: null });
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
        if (this.triggerPassive)
            return; // the trigger keeps its own behaviour (a link follows)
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
    /**
     * Esc closes the panel and calls `preventDefault()`, so the Esc handler of an app can check `defaultPrevented`.
     * Content that consumed the key first (a nested popup) keeps the panel open. The native light dismiss does not start.
     */
    escape(e) {
        if (e.key !== "Escape" || e.defaultPrevented || e.isComposing || !this.open || this.manual)
            return;
        e.preventDefault();
        this.hide();
    }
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
        @pointerenter=${(e) => this.onHoverPointer("trigger", true, e)} @pointerleave=${(e) => this.onHoverPointer("trigger", false, e)}
        @keydown=${(e) => { this.onTriggerKeydown(e); this.escape(e); }}><slot name="trigger" @slotchange=${this.onTriggerSlot}></slot></span>`;
    }
    render() {
        return html `${this.renderAnchor()}
      <div class="panel" part=${this.panelPart} popover=${this.manual ? "manual" : "auto"} role=${this.popupRole} tabindex="-1"
          aria-label=${ifDefined(this.label || (this.trigger ? undefined : this.i18n.t(this.fallbackNameKey)))} aria-orientation=${this.popupRole === "menu" ? "vertical" : nothing}
          @beforetoggle=${this.onBeforeToggle} @toggle=${this.onToggle} @keydown=${(e) => { this.onPanelKeydown(e); this.escape(e); }}
          @pointerenter=${(e) => this.onHoverPointer("panel", true, e)} @pointerleave=${(e) => this.onHoverPointer("panel", false, e)}
          @mousedown=${(e) => this.onPanelMouseDown(e)}>
        <div class="sheet-handle" aria-hidden="true" @pointerdown=${this.onSheetDown}></div>
        ${this.renderPanel()}
      </div>
      ${this.renderExtra()}`;
    }
    /** Mouse down in the panel; `<bk-popover>` keeps a text selection alive here. */
    onPanelMouseDown(_e) { }
    /** Extra shadow content after the panel (the virtual anchor of a selection toolbar). */
    renderExtra() {
        return nothing;
    }
    /** Panel content; subclasses override. */
    renderPanel() {
        return html `<slot></slot>`;
    }
}
//# sourceMappingURL=popover-base.js.map