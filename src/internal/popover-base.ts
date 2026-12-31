import { LitElement, css, html, nothing, type PropertyValues } from "lit";
import { ifDefined } from "lit/directives/if-defined.js";
import { lightDom } from "./server.js";
import { anchorPopover, containsDeep, deepActiveElement, popupOffset, rendered, setTriggerAria, triggerInactive, type Placement } from "./anchor.js";
import { hasAutofocus } from "./first-focus.js";
import { commandOf, installCommandFallback } from "./command.js";
import { LocalizeController, type MessageKey } from "../i18n.js";
import { emitLifecycle, emitToggle } from "./events.js";
import { popupAsSheet, sheetStyles } from "./sheet.js";
import { base, popupMotion, popupSurface } from "./styles.js";
// texts: the texts that this module uses (scripts/text-parts.mjs, `make texts`)
import "#bk/i18n/parts/en/internal/popover-base.js";
import "#bk/i18n/parts/de/internal/popover-base.js";
import "#bk/i18n/parts/load/internal/popover-base.js";
// end of texts

installCommandFallback();

/** How a popup shows on a narrow screen: `auto` as a bottom sheet below `--bk-sheet-below`, `never` anchored, `always` as a sheet. */
export type SheetMode = "auto" | "never" | "always";

/** Where focus goes when the panel opens. */
export type OpenFocus = "content" | "first" | "last" | "panel";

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

  /** Whether the panel is showing. Set it, or use `show()`, `hide()` and `toggle()`. */
  declare open: boolean;
  /** Preferred side and alignment: `bottom-start` (default), `bottom`, `bottom-end`, `top-*`, `start-*`, `end-*`, `left-*`, `right-*`. The sides `start` and `end` follow the writing direction. The panel flips when the side has no room. */
  declare placement: Placement;
  /** Accessible name of the panel. Defaults to the trigger's name, else the i18n text `dialog`. */
  declare label: string | undefined;
  /** Id of an element that anchors the popover and toggles it on click, instead of the `trigger` slot. */
  declare htmlFor: string | undefined;
  /** On a narrow screen: `auto` (default) a bottom sheet below `--bk-sheet-below`, `never` anchored, `always` a sheet. */
  declare sheet: SheetMode;

  protected readonly i18n = new LocalizeController(this);
  /** i18n key of the panel's name when there is neither `label` nor a trigger. */
  protected fallbackNameKey: MessageKey = "dialog";
  /** The slotted trigger element, if any. */
  protected trigger: HTMLElement | null = null;
  /** `aria-haspopup` value and role of the panel. */
  protected popupRole: "dialog" | "menu" = "dialog";
  /** Where focus goes on the next open. */
  protected openFocus: OpenFocus = "content";
  protected stopAnchor?: () => void;
  /** The element found by `for`; it replaces the trigger slot. */
  private forTarget: HTMLElement | null = null;
  private openAtPointerDown = false;
  private restoreFocus = false;
  /** Set right before a close that must not move focus back (for example Tab out of a menu). */
  protected skipFocusRestore = false;

  /** The default of `sheet`. A subclass overrides it: Lit keeps the first value as the default and does not reflect it. */
  protected get defaultSheet(): SheetMode { return "auto"; }

  constructor() {
    super();
    this.open = false;
    this.placement = "bottom-start";
    this.sheet = this.defaultSheet;
    this.addEventListener("command", (e) => this.onCommand(e));
  }

  static styles = [base, popupSurface, popupMotion, sheetStyles, css`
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
      /* Not the fit-content of the browser: WebKit 26.0 takes that as a definite height and resolves the block-size: 100% of
         the content (bk-pane, bk-panel, bk-tabs) to 0. The panel has inset: auto on one side, so auto gives the same height. */
      width: max-content; height: auto;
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
  protected get panel() {
    return this.renderRoot?.querySelector<HTMLElement>(".panel") ?? null;
  }

  private get anchorEl() {
    return this.renderRoot?.querySelector<HTMLElement>(".anchor") ?? null;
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
  toggle(force?: boolean) {
    this.open = force ?? !this.open;
  }

  /** Finds the element of `for` and listens on it like on a slotted trigger. */
  private resolveFor() {
    const next = this.htmlFor ? (this.getRootNode() as Document | ShadowRoot).getElementById?.(this.htmlFor) ?? null : null;
    if (next === this.forTarget) return;
    this.unlistenFor();
    this.forTarget = next;
    if (next) {
      next.addEventListener("pointerdown", this.onForPointerDown);
      next.addEventListener("click", this.onForClick);
      next.addEventListener("keydown", this.onForKeydown);
      next.addEventListener("pointerenter", this.onForEnter);
      next.addEventListener("pointerleave", this.onForLeave);
      this.trigger = next;
    } else if (this.trigger && !this.trigger.assignedSlot) this.trigger = null;
    this.syncTrigger();
  }

  private unlistenFor() {
    const t = this.forTarget;
    if (!t) return;
    t.removeEventListener("pointerdown", this.onForPointerDown);
    t.removeEventListener("click", this.onForClick);
    t.removeEventListener("keydown", this.onForKeydown);
    t.removeEventListener("pointerenter", this.onForEnter);
    t.removeEventListener("pointerleave", this.onForLeave);
    setTriggerAria(t, { haspopup: null, expanded: null, controls: null });
    this.forTarget = null;
  }

  private onForPointerDown = () => this.onTriggerPointerDown();
  private onForClick = (e: MouseEvent) => this.onTriggerClick(e);
  private onForKeydown = (e: KeyboardEvent) => {
    this.onTriggerKeydown(e);
    this.escape(e);
  };
  private onForEnter = (e: PointerEvent) => this.onHoverPointer("trigger", true, e);
  private onForLeave = (e: PointerEvent) => this.onHoverPointer("trigger", false, e);

  connectedCallback() {
    super.connectedCallback();
    if (this.htmlFor) this.resolveFor();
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
  private onSheetDown(e: PointerEvent) {
    const panel = this.panel;
    if (!panel || e.button !== 0) return;
    const start = e.clientY;
    const t0 = e.timeStamp;
    panel.classList.add("dragging");
    let dy = 0;
    const move = (ev: PointerEvent) => {
      if (ev.pointerId !== e.pointerId) return;
      dy = Math.max(0, ev.clientY - start);
      panel.style.translate = `0 ${dy}px`;
    };
    const end = (ev: PointerEvent) => {
      if (ev.pointerId !== e.pointerId) return;
      window.removeEventListener("pointermove", move);
      window.removeEventListener("pointerup", end);
      window.removeEventListener("pointercancel", end);
      panel.classList.remove("dragging");
      const fast = dy > 24 && dy / Math.max(1, ev.timeStamp - t0) > 0.5;
      const far = dy > panel.offsetHeight / 3;
      if (ev.type === "pointerup" && (fast || far)) this.hide();
      panel.style.translate = "";
    };
    window.addEventListener("pointermove", move);
    window.addEventListener("pointerup", end);
    window.addEventListener("pointercancel", end);
  }

  // ---- invoker commands ------------------------------------------------------------------------

  /** The button of an invoker command that has no slotted trigger: the popover anchors to it. */
  private commandSource: HTMLElement | null = null;
  /** Whether it was open when the pointer went down on the command button (light dismiss closes it before the click). */
  private commandPointerOpen?: boolean;
  private onCommandPointerDown = () => (this.commandPointerOpen = this.open);

  private onCommand(e: Event) {
    const { command, source } = commandOf(e);
    const act = { "--show": "show", "show-popover": "show", "--hide": "hide", "hide-popover": "hide", "--toggle": "toggle", "toggle-popover": "toggle" }[command];
    if (!act) return;
    if (source && (!this.trigger || this.trigger === this.commandSource) && source !== this.forTarget) this.adoptCommandSource(source);
    const wasOpen = this.commandPointerOpen ?? this.open;
    const keyboard = this.commandPointerOpen === undefined;
    this.commandPointerOpen = undefined;
    if (act === "hide" || (act === "toggle" && wasOpen)) return this.hide();
    if (this.commandSource && triggerInactive(this.commandSource)) return;
    this.openFocus = keyboard ? "first" : "panel";
    this.show();
  }

  private adoptCommandSource(source: HTMLElement) {
    if (this.commandSource === source) return;
    this.commandSource?.removeEventListener("pointerdown", this.onCommandPointerDown);
    if (this.commandSource) setTriggerAria(this.commandSource, { haspopup: null, expanded: null, controls: null });
    this.commandSource = source;
    this.trigger = source;
    source.addEventListener("pointerdown", this.onCommandPointerDown);
  }

  protected updated(changed: PropertyValues) {
    super.updated(changed);
    if (changed.has("htmlFor") || (changed.has("open") && this.open && this.htmlFor)) this.resolveFor();
    if (!changed.has("open")) return;
    const panel = this.panel;
    if (!panel || !this.isConnected) return;
    if (this.open && !panel.matches(":popover-open")) {
      this.skipFocusRestore = false;
      const sheet = !this.manual && popupAsSheet(panel, this.sheet);
      if (this.manual) panel.removeAttribute("data-sheet");
      if (sheet) panel.style.marginTop = "";
      try {
        panel.showPopover(this.trigger ? { source: this.trigger } : undefined);
      } catch {
        panel.showPopover();
      }
      this.stopAnchor?.();
      this.stopAnchor = undefined;
      if (!sheet) {
        const anchor = this.forTarget ?? this.virtualAnchor() ?? this.commandSource ?? this.anchorEl!;
        this.stopAnchor = anchorPopover(panel, anchor, { placement: this.placement, offset: popupOffset(panel) });
      }
      this.syncTrigger();
      this.onOpened();
      // A hover card and a selection toolbar leave focus where it is.
      if (!this.manual) this.focusOnOpen(this.openFocus);
      this.openFocus = "content";
    } else if (!this.open && panel.matches(":popover-open")) {
      panel.hidePopover();
      this.syncTrigger();
    }
    if (!this.open) this.onClosed();
  }

  /** No light dismiss and no focus move: a hover card and a selection toolbar close by their own rules. */
  protected get manual() {
    return false;
  }

  /** The trigger keeps its own behaviour (a click does not toggle) and only gets `aria-details`. */
  protected get triggerPassive() {
    return false;
  }

  /** A virtual anchor element instead of the trigger (the selection toolbar). */
  protected virtualAnchor(): HTMLElement | null {
    return null;
  }

  /** The pointer entered or left the trigger or the panel (hover cards). */
  protected onHoverPointer(_part: "trigger" | "panel", _on: boolean, _e: PointerEvent) {}

  /** After the panel opened. */
  protected onOpened() {}

  /** After the panel closed, and when the element leaves the document. */
  protected onClosed() {}

  /** Moves focus into the freshly opened panel. Subclasses override for their own model. */
  protected focusOnOpen(_intent: OpenFocus) {
    const els = [...this.querySelectorAll<HTMLElement>("*")].filter((el) => !this.trigger?.contains(el));
    for (const el of [...els.filter(hasAutofocus), ...els]) {
      if (el.getAttribute("tabindex") === "-1" || (el as HTMLElement & { disabled?: boolean }).disabled) continue;
      el.focus({ preventScroll: true });
      if (containsDeep(el, deepActiveElement())) return;
    }
  }

  /** Puts aria-haspopup/aria-expanded on the trigger's focusable element and names the panel. */
  protected syncTrigger() {
    const t = this.trigger;
    if (!t) return;
    // aria-controls points at the content in the light DOM: the panel itself is in the shadow root, which the trigger cannot reach.
    const content = this.panel?.querySelector<HTMLSlotElement>("slot:not([name])")?.assignedElements() ?? null;
    if (this.triggerPassive) setTriggerAria(t, { haspopup: null, expanded: null, controls: null, details: content });
    else setTriggerAria(t, { haspopup: this.popupRole, expanded: this.open, controls: content, details: null });
    const panel = this.panel;
    if (panel && "ariaLabelledByElements" in panel) panel.ariaLabelledByElements = this.label ? null : [t];
  }

  /** The trigger from the light DOM, before the first render: the popover does not render again when its slot reports it. */
  protected willUpdate(changed: PropertyValues) {
    super.willUpdate(changed);
    if (!this.hasUpdated && !this.htmlFor && !this.trigger) this.trigger = lightDom(this)?.querySelector<HTMLElement>(":scope > [slot=trigger]") ?? null;
  }

  protected firstUpdated(changed: PropertyValues) {
    super.firstUpdated(changed);
    const t = this.trigger;
    if (!t || this.forTarget) return;
    // A trigger that renders its ARIA state itself gets it before its own first render.
    if ("forwardAria" in t) this.syncTrigger();
    else void rendered(t).then(() => this.trigger === t && this.syncTrigger());
  }

  private async onTriggerSlot(e: Event) {
    const next = ((e.target as HTMLSlotElement).assignedElements()[0] as HTMLElement | undefined) ?? null;
    if (this.forTarget || next === this.trigger) return;
    if (this.trigger) {
      setTriggerAria(this.trigger, { haspopup: null, expanded: null, controls: null });
    }
    this.trigger = next;
    this.requestUpdate();
    await rendered(next);
    if (this.trigger === next) this.syncTrigger();
  }

  private onTriggerPointerDown() {
    // Light dismiss closes the panel before the click arrives; remember it was open so the click doesn't reopen it.
    this.openAtPointerDown = this.open;
  }

  private onTriggerClick(e: MouseEvent) {
    if (this.triggerPassive) return; // the trigger keeps its own behaviour (a link follows)
    if (!this.trigger || !e.composedPath().includes(this.trigger)) return;
    const wasOpen = e.detail > 0 ? this.openAtPointerDown : this.open;
    this.openAtPointerDown = false;
    if (wasOpen) {
      this.hide();
      return;
    }
    if (triggerInactive(this.trigger)) return;
    // detail is 0 for clicks synthesised from Enter/Space.
    this.openFocus = e.detail === 0 ? "first" : "panel";
    this.show();
  }

  /** Where focus goes back when the panel closes with focus inside: the trigger. */
  protected get focusReturn(): HTMLElement | null {
    return this.trigger;
  }

  /** Whether focus is in the panel or its content (not on the trigger). */
  protected focusInPanel() {
    const a = deepActiveElement();
    return containsDeep(this, a) && !containsDeep(this.trigger, a);
  }

  /** Keyboard on the trigger; the menu adds ArrowUp/ArrowDown. */
  protected onTriggerKeydown(_e: KeyboardEvent) {}

  /** Keyboard inside the panel. */
  protected onPanelKeydown(_e: KeyboardEvent) {}

  /**
   * Esc closes the panel and calls `preventDefault()`, so the Esc handler of an app can check `defaultPrevented`.
   * Content that consumed the key first (a nested popup) keeps the panel open. The native light dismiss does not start.
   */
  private escape(e: KeyboardEvent) {
    if (e.key !== "Escape" || e.defaultPrevented || e.isComposing || !this.open || this.manual) return;
    e.preventDefault();
    this.hide();
  }

  private onBeforeToggle(e: ToggleEvent) {
    if (e.newState !== "closed") return;
    this.restoreFocus = !this.skipFocusRestore && this.focusInPanel();
    this.skipFocusRestore = false;
  }

  private onToggle(e: ToggleEvent) {
    if (e.newState === "open") {
      emitLifecycle(this, "open");
      emitToggle(this, true);
      return;
    }
    this.stopAnchor?.();
    this.stopAnchor = undefined;
    if (this.open) this.open = false;
    this.syncTrigger();
    const back = this.focusReturn;
    if (this.restoreFocus && !containsDeep(back, deepActiveElement())) back?.focus();
    this.restoreFocus = false;
    emitLifecycle(this, "close");
    emitToggle(this, false);
  }

  /** CSS part name of the panel; subclasses override. */
  protected get panelPart() {
    return "panel";
  }

  /**
   * The element with class `anchor` that the panel is positioned against, around the trigger
   * slot. Subclasses that open without a trigger (a context menu) render their own.
   */
  protected renderAnchor() {
    return html`<span class="anchor" part="anchor" @pointerdown=${this.onTriggerPointerDown} @click=${this.onTriggerClick}
        @pointerenter=${(e: PointerEvent) => this.onHoverPointer("trigger", true, e)} @pointerleave=${(e: PointerEvent) => this.onHoverPointer("trigger", false, e)}
        @keydown=${(e: KeyboardEvent) => { this.onTriggerKeydown(e); this.escape(e); }}><slot name="trigger" @slotchange=${this.onTriggerSlot}></slot></span>`;
  }

  render() {
    return html`${this.renderAnchor()}
      <div class="panel" part=${this.panelPart} popover=${this.manual ? "manual" : "auto"} role=${this.popupRole} tabindex="-1"
          aria-label=${ifDefined(this.label || (this.trigger ? undefined : this.i18n.t(this.fallbackNameKey)))} aria-orientation=${this.popupRole === "menu" ? "vertical" : nothing}
          @beforetoggle=${this.onBeforeToggle} @toggle=${this.onToggle} @keydown=${(e: KeyboardEvent) => { this.onPanelKeydown(e); this.escape(e); }}
          @pointerenter=${(e: PointerEvent) => this.onHoverPointer("panel", true, e)} @pointerleave=${(e: PointerEvent) => this.onHoverPointer("panel", false, e)}
          @mousedown=${(e: MouseEvent) => this.onPanelMouseDown(e)}>
        <div class="sheet-handle" aria-hidden="true" @pointerdown=${this.onSheetDown}></div>
        ${this.renderPanel()}
      </div>
      ${this.renderExtra()}`;
  }

  /** Mouse down in the panel; `<bk-popover>` keeps a text selection alive here. */
  protected onPanelMouseDown(_e: MouseEvent) {}

  /** Extra shadow content after the panel (the virtual anchor of a selection toolbar). */
  protected renderExtra(): unknown {
    return nothing;
  }

  /** Panel content; subclasses override. */
  protected renderPanel() {
    return html`<slot></slot>`;
  }
}
