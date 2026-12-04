import { css, html, nothing, type PropertyValues } from "lit";
import { anchorPopover, containsDeep, popupOffset } from "../internal/anchor.js";
import { define } from "../internal/define.js";
import { PopoverBase } from "../internal/popover-base.js";

export type { SheetMode, OpenFocus } from "../internal/popover-base.js";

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
 * `aria-expanded` to the element that actually takes focus (for a `<bk-button>`, its inner `<button>`).
 * `label` names the panel, a non-modal `role="dialog"`; else the trigger names it.
 * (The component does not set aria-controls: ARIA references can't point into a shadow root.)
 *
 * `for` anchors the popover to an element by id (same document or shadow root) instead of a
 * `trigger` slot: a click on that element toggles it, and `show()` opens it from code. Use it for a
 * coachmark, a tip that points at a part of the page.
 *
 * `hover` makes a preview card: it opens when the pointer rests on the trigger (after `delay`, default
 * 500 ms) or when the trigger gets keyboard focus. It closes `close-delay` (default 200 ms) after
 * the pointer and focus have left both the trigger and the card. The pointer can enter the card. The
 * trigger keeps its own behaviour (a link follows, a click does not toggle), Esc closes the card without
 * moving the pointer or focus, and touch does not open it. It follows WCAG 1.4.13 (dismissible, hoverable,
 * persistent). The card has no light dismiss and does not take focus. A hover card must not hold the only way
 * to reach something: a link in it must be reachable another way, because touch never opens it.
 * The trigger gets `aria-details` pointing at the content.
 *
 * ```html
 * <bk-popover hover label="Alex Rivera">
 *   <a slot="trigger" href="/people/alex">Alex Rivera</a>
 *   <bk-stack>…card…</bk-stack>
 * </bk-popover>
 * ```
 *
 * `selection-for="<id>"` shows the popover at the text the user selects inside that element (a virtual
 * anchor at the selection): a toolbar with Ask, Comment or Copy. It opens while the selection is not empty,
 * closes when it collapses or leaves the element, follows scroll, and does not take focus from the text.
 * Press Alt+F10 to move focus into the popover; Esc closes it. It does not open on touch screens
 * (`pointer: coarse`), where the system shows its own menu. Set `placement="top"` to put it above the text.
 * Name it with `label`.
 *
 * Below the width `--bk-sheet-below` (default 40rem) the panel is a bottom sheet instead of an anchored
 * popup: it rises from the bottom edge over a scrim, with a handle, and clears the safe area and the on-screen
 * keyboard. The content, the trigger and the ARIA stay the same. The scrim, Esc and a swipe down on the handle
 * close it. `sheet="never"` keeps it anchored, `sheet="always"` makes it a sheet on every width. The width is
 * read once, when it opens. A `hover` or `selection-for` popover is never a sheet.
 *
 * **Without script.** `<button commandfor="p1" command="--toggle">` opens and closes the popover (also
 * `--show`, `--hide` and the native `show-popover`, `hide-popover`, `toggle-popover`). The popover anchors to
 * that button, which gets `aria-haspopup` and `aria-expanded`. Browsers without the Invoker Commands API get a
 * small click fallback.
 *
 * i18n keys: `dialog` (panel name when there is no `label` and no trigger). `label` wins.
 *
 * Positioned with CSS anchor positioning where available, with a JS fallback elsewhere; it flips
 * to the other side when there is no room.
 *
 * @slot trigger - The element that toggles the popover, usually a `<bk-button>` or `<bk-button variant="ghost">`.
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
 * @cssprop --bk-popover-sheet-radius - Radius of the top corners of the bottom sheet, also for a menu (default --bk-radius-xl).
 * @cssprop --bk-popover-sheet-max-height - Max height of the sheet (default 90% of the viewport, less the top safe area).
 * @cssprop --bk-popover-sheet-backdrop - Colour of the scrim behind the sheet (default --bk-scrim).
 * @cssprop --bk-popover-sheet-handle-color - Colour of the handle bar of the sheet (default --bk-line-strong).
 * @fires {Event} open - After the popover opened. Does not bubble, like the native `toggle`.
 * @fires {Event} close - After the popover closed (trigger, Esc, outside click or `hide()`). Does not bubble.
 * @fires {ToggleEvent} toggle - A `ToggleEvent` (`oldState`/`newState`) after it opened or closed. Does not bubble.
 *
 * @tag bk-popover
 * @keyboard Escape - Close the popover.
 * @keyboard Alt + F10 - With `selection-for`: move the focus into the toolbar of the selection.
 * @a11y The panel is a non-modal `dialog` with a name (`label`, else the trigger). The trigger takes `aria-haspopup="dialog"` and `aria-expanded`. On open the focus moves to the first focusable element inside; on close it returns to the trigger.
 */
export class BkPopover extends PopoverBase {
  static properties = {
    ...PopoverBase.properties,
    hover: { type: Boolean, reflect: true },
    delay: { type: Number },
    closeDelay: { type: Number, attribute: "close-delay" },
    selectionFor: { attribute: "selection-for" },
  };

  /** A preview card: opens on hover or keyboard focus of the trigger, stays while the pointer is on trigger or card. */
  declare hover: boolean;
  /** With `hover`: milliseconds the pointer or focus rests on the trigger before the card opens (default 500). */
  declare delay: number;
  /** With `hover`: milliseconds before the card closes after pointer and focus left trigger and card (default 200). */
  declare closeDelay: number;
  /** Id of an element: the popover shows at the text selected inside it (a toolbar for the selection). */
  declare selectionFor: string | undefined;

  constructor() {
    super();
    this.hover = false;
    this.delay = 500;
    this.closeDelay = 200;
    this.addEventListener("focusin", this.onHoverFocusIn);
    this.addEventListener("focusout", this.onHoverFocusOut);
  }

  static styles = [...PopoverBase.styles, css`
    .selection-anchor { position: fixed; inline-size: 0; block-size: 0; pointer-events: none; visibility: hidden; }
  `];

  connectedCallback() {
    super.connectedCallback();
    if (this.selectionFor) this.listenSelection();
  }

  disconnectedCallback() {
    super.disconnectedCallback();
    this.unlistenSelection();
    clearTimeout(this.hoverTimer);
  }

  protected get manual() {
    return this.hover || !!this.selectionFor;
  }

  protected get triggerPassive() {
    return this.hover;
  }

  protected virtualAnchor() {
    return this.selectionFor ? this.selectionAnchor ?? this.renderRoot.querySelector<HTMLElement>(".selection-anchor") : null;
  }

  protected onOpened() {
    if (!this.manual) return;
    document.addEventListener("keydown", this.onDocumentKeydown, true);
    if (this.selectionFor) window.addEventListener("scroll", this.onSelectionScroll, { capture: true, passive: true });
  }

  protected onClosed() {
    document.removeEventListener("keydown", this.onDocumentKeydown, true);
    window.removeEventListener("scroll", this.onSelectionScroll, true);
  }

  protected updated(changed: PropertyValues) {
    super.updated(changed);
    if (changed.has("selectionFor")) {
      this.unlistenSelection();
      if (this.selectionFor && this.isConnected) this.listenSelection();
    }
  }

  protected onPanelMouseDown(e: MouseEvent) {
    if (this.selectionFor) e.preventDefault();
  }

  protected renderExtra() {
    return this.selectionFor ? html`<span class="selection-anchor" aria-hidden="true"></span>` : nothing;
  }

  // ---- hover: a preview card -----------------------------------------------------------------

  private hv = { trigger: false, panel: false, focus: false };
  private hoverTimer?: ReturnType<typeof setTimeout>;

  protected onHoverPointer(part: "trigger" | "panel", on: boolean, e: PointerEvent) {
    if (!this.hover || e.pointerType === "touch") return;
    this.hv[part] = on;
    this.hoverSync();
  }

  private onHoverFocusIn = (e: FocusEvent) => {
    if (!this.hover) return;
    const target = e.composedPath()[0] as Element | undefined;
    // Keyboard focus only: a mouse click on the link is not a request for the card.
    if (!target?.matches?.(":focus-visible")) return;
    this.hv.focus = true;
    this.hoverSync();
  };

  private onHoverFocusOut = (e: FocusEvent) => {
    if (!this.hover) return;
    const next = e.relatedTarget as Node | null;
    if (next && containsDeep(this, next)) return;
    this.hv.focus = false;
    this.hoverSync();
  };

  /** Opens or closes after the delay, unless the wish changed again meanwhile. */
  private hoverSync() {
    clearTimeout(this.hoverTimer);
    const want = this.hv.trigger || this.hv.panel || this.hv.focus;
    if (want === this.open) return;
    this.hoverTimer = setTimeout(() => (this.open = want), want ? this.delay : this.closeDelay);
  }

  /** Esc closes a hover card or selection toolbar; Alt+F10 moves focus into a selection toolbar. */
  private onDocumentKeydown = (e: KeyboardEvent) => {
    if (!this.open || !this.manual) return;
    if (e.key === "Escape") {
      e.preventDefault();
      this.hv = { trigger: false, panel: false, focus: false };
      clearTimeout(this.hoverTimer);
      this.hide();
    } else if (this.selectionFor && e.key === "F10" && e.altKey) {
      e.preventDefault();
      this.focusInside();
    }
  };

  // ---- selection: a virtual anchor at the selected text ---------------------------------------

  private selRange?: Range;
  private selFrame = 0;
  private selectionAnchor: HTMLElement | null = null;

  private listenSelection() {
    document.addEventListener("selectionchange", this.onSelectionChange);
  }

  private unlistenSelection() {
    document.removeEventListener("selectionchange", this.onSelectionChange);
    cancelAnimationFrame(this.selFrame);
    this.selRange = undefined;
  }

  private onSelectionChange = () => {
    cancelAnimationFrame(this.selFrame);
    this.selFrame = requestAnimationFrame(() => this.syncSelection());
  };

  /** The selection inside the container of `selection-for`, or null. */
  private currentSelection(): Range | null {
    const root = this.getRootNode() as Document | ShadowRoot;
    const container = this.selectionFor ? root.getElementById?.(this.selectionFor) : null;
    if (!container) return null;
    const holder = container.getRootNode() as Document | (ShadowRoot & { getSelection?: () => Selection | null });
    const sel = ("getSelection" in holder ? holder.getSelection?.() : null) ?? document.getSelection();
    if (!sel || !sel.rangeCount || sel.isCollapsed || !sel.toString().trim()) return null;
    const range = sel.getRangeAt(0);
    return container.contains(range.commonAncestorContainer) ? range : null;
  }

  private syncSelection() {
    const range = this.selectionFor && !matchMedia("(pointer: coarse)").matches ? this.currentSelection() : null;
    if (!range) {
      this.selRange = undefined;
      if (this.open) this.hide();
      return;
    }
    this.selRange = range.cloneRange();
    this.placeSelectionAnchor();
    if (this.open) {
      // The selection changed while it shows: anchor again.
      this.stopAnchor?.();
      const panel = this.panel;
      if (panel && this.selectionAnchor) this.stopAnchor = anchorPopover(panel, this.selectionAnchor, { placement: this.placement, offset: popupOffset(panel) });
    } else this.show();
  }

  /** Puts the virtual anchor on the rectangle of the selection. */
  private placeSelectionAnchor() {
    const el = (this.selectionAnchor ??= this.renderRoot.querySelector<HTMLElement>(".selection-anchor"));
    const r = this.selRange?.getBoundingClientRect();
    if (!el || !r) return;
    el.style.left = `${r.left}px`;
    el.style.top = `${r.top}px`;
    el.style.width = `${r.width}px`;
    el.style.height = `${r.height}px`;
  }

  private onSelectionScroll = () => {
    cancelAnimationFrame(this.selFrame);
    this.selFrame = requestAnimationFrame(() => this.placeSelectionAnchor());
  };

  /** Focus into the content (the keyboard way into a selection toolbar). */
  protected focusInside() {
    this.focusOnOpen("first");
  }
}

define("bk-popover", BkPopover);

declare global {
  interface HTMLElementTagNameMap { "bk-popover": BkPopover; }
}
