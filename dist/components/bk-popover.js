import { css, html, nothing } from "lit";
import { anchorPopover, containsDeep, popupOffset } from "../internal/anchor.js";
import { define } from "../internal/define.js";
import { PopoverBase } from "../internal/popover-base.js";
import { levelScope } from "../internal/scope.js";
class BkPopover extends PopoverBase {
  static properties = {
    ...PopoverBase.properties,
    hover: { type: Boolean, reflect: true },
    delay: { type: Number },
    closeDelay: { type: Number, attribute: "close-delay" },
    selectionFor: { attribute: "selection-for" }
  };
  constructor() {
    super();
    this.hover = false;
    this.delay = 500;
    this.closeDelay = 200;
    this.addEventListener("focusin", this.onHoverFocusIn);
    this.addEventListener("focusout", this.onHoverFocusOut);
  }
  static styles = [...PopoverBase.styles, levelScope(".inner"), css`
    /* The content steps up from the colour of the panel (the overlay layer, 2 steps above the page). The panel
       takes the colours of the page. .inner derives the tokens of the level again (levelScope) and takes no box. */
    .panel { --_bk-popover-level: calc(var(--bk-level) + 2); }
    .inner {
      display: contents;
      --bk-level: var(--bk-popover-content-level, var(--_bk-popover-level));
      --bk-ground: var(--bk-popover-bg, var(--bk-bg));
    }
    .selection-anchor { position: fixed; inline-size: 0; block-size: 0; pointer-events: none; visibility: hidden; }
  `];
  connectedCallback() {
    super.connectedCallback();
    if (this.selectionFor)
      this.listenSelection();
  }
  disconnectedCallback() {
    super.disconnectedCallback();
    this.unlistenSelection();
    clearTimeout(this.hoverTimer);
  }
  get manual() {
    return this.hover || !!this.selectionFor;
  }
  get triggerPassive() {
    return this.hover;
  }
  virtualAnchor() {
    return this.selectionFor ? this.selectionAnchor ?? this.renderRoot.querySelector(".selection-anchor") : null;
  }
  onOpened() {
    if (!this.manual)
      return;
    document.addEventListener("keydown", this.onDocumentKeydown, true);
    if (this.selectionFor)
      window.addEventListener("scroll", this.onSelectionScroll, { capture: true, passive: true });
  }
  onClosed() {
    document.removeEventListener("keydown", this.onDocumentKeydown, true);
    window.removeEventListener("scroll", this.onSelectionScroll, true);
  }
  updated(changed) {
    super.updated(changed);
    if (changed.has("selectionFor")) {
      this.unlistenSelection();
      if (this.selectionFor && this.isConnected)
        this.listenSelection();
    }
  }
  onPanelMouseDown(e) {
    if (this.selectionFor)
      e.preventDefault();
  }
  renderPanel() {
    return html`<div class="inner"><slot></slot></div>`;
  }
  renderExtra() {
    return this.selectionFor ? html`<span class="selection-anchor" aria-hidden="true"></span>` : nothing;
  }
  // ---- hover: a preview card -----------------------------------------------------------------
  hv = { trigger: false, panel: false, focus: false };
  hoverTimer;
  onHoverPointer(part, on, e) {
    if (!this.hover || e.pointerType === "touch")
      return;
    this.hv[part] = on;
    this.hoverSync();
  }
  onHoverFocusIn = (e) => {
    if (!this.hover)
      return;
    const target = e.composedPath()[0];
    if (!target?.matches?.(":focus-visible"))
      return;
    this.hv.focus = true;
    this.hoverSync();
  };
  onHoverFocusOut = (e) => {
    if (!this.hover)
      return;
    const next = e.relatedTarget;
    if (next && containsDeep(this, next))
      return;
    this.hv.focus = false;
    this.hoverSync();
  };
  /** Opens or closes after the delay, unless the requested state changed again in the meantime. */
  hoverSync() {
    clearTimeout(this.hoverTimer);
    const want = this.hv.trigger || this.hv.panel || this.hv.focus;
    if (want === this.open)
      return;
    this.hoverTimer = setTimeout(() => this.open = want, want ? this.delay : this.closeDelay);
  }
  /** Esc closes a hover card or selection toolbar. Alt+F10 moves the focus into a selection toolbar. */
  onDocumentKeydown = (e) => {
    if (!this.open || !this.manual)
      return;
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
  selRange;
  selFrame = 0;
  selectionAnchor = null;
  listenSelection() {
    document.addEventListener("selectionchange", this.onSelectionChange);
  }
  unlistenSelection() {
    document.removeEventListener("selectionchange", this.onSelectionChange);
    cancelAnimationFrame(this.selFrame);
    this.selRange = void 0;
  }
  onSelectionChange = () => {
    cancelAnimationFrame(this.selFrame);
    this.selFrame = requestAnimationFrame(() => this.syncSelection());
  };
  /** The selection inside the container of `selection-for`, or null. */
  currentSelection() {
    const root = this.getRootNode();
    const container = this.selectionFor ? root.getElementById?.(this.selectionFor) : null;
    if (!container)
      return null;
    const holder = container.getRootNode();
    const sel = ("getSelection" in holder ? holder.getSelection?.() : null) ?? document.getSelection();
    if (!sel || !sel.rangeCount || sel.isCollapsed || !sel.toString().trim())
      return null;
    const range = sel.getRangeAt(0);
    return container.contains(range.commonAncestorContainer) ? range : null;
  }
  syncSelection() {
    const range = this.selectionFor && !matchMedia("(pointer: coarse)").matches ? this.currentSelection() : null;
    if (!range) {
      this.selRange = void 0;
      if (this.open)
        this.hide();
      return;
    }
    this.selRange = range.cloneRange();
    this.placeSelectionAnchor();
    if (this.open) {
      this.stopAnchor?.();
      const panel = this.panel;
      if (panel && this.selectionAnchor)
        this.stopAnchor = anchorPopover(panel, this.selectionAnchor, { placement: this.placement, offset: popupOffset(panel) });
    } else
      this.show();
  }
  /** Puts the virtual anchor on the rectangle of the selection. */
  placeSelectionAnchor() {
    const el = this.selectionAnchor ??= this.renderRoot.querySelector(".selection-anchor");
    const r = this.selRange?.getBoundingClientRect();
    if (!el || !r)
      return;
    el.style.left = `${r.left}px`;
    el.style.top = `${r.top}px`;
    el.style.width = `${r.width}px`;
    el.style.height = `${r.height}px`;
  }
  onSelectionScroll = () => {
    cancelAnimationFrame(this.selFrame);
    this.selFrame = requestAnimationFrame(() => this.placeSelectionAnchor());
  };
  /** Moves the focus into the content (the keyboard way into a selection toolbar). */
  focusInside() {
    this.focusOnOpen("first");
  }
}
define("bk-popover", BkPopover);
export {
  BkPopover
};
//# sourceMappingURL=bk-popover.js.map
