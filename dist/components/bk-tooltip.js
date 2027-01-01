import { css, html, nothing } from "lit";
import { BkElement } from "../internal/element.js";
import { deepActiveElement, focusTarget, rendered, showAnchored } from "../internal/anchor.js";
import { define } from "../internal/define.js";
import { base } from "../internal/styles.js";
import { ariaKeyShortcuts, getShortcut, isKeys, subscribeShortcuts } from "../shortcuts.js";
import "./bk-kbd.js";
const HIDE_GRACE = 100;
const WARM_WINDOW = 300;
let current = null;
let lastHidden = 0;
const spokenText = (node) => node instanceof Element ? node.getAttribute("aria-hidden") === "true" ? "" : [...node.childNodes].map(spokenText).join("") : node.nodeType === Node.TEXT_NODE ? node.textContent ?? "" : "";
class BkTooltip extends BkElement {
  static properties = {
    content: {},
    shortcut: {},
    for: { reflect: true },
    placement: { reflect: true, useDefault: true },
    delay: { type: Number },
    open: { type: Boolean, reflect: true }
  };
  target = null;
  listenEl = null;
  /** What the tooltip changed on the target, to undo when it detaches. `forwarding`: the target renders ARIA itself (bk-button). */
  described = null;
  showTimer;
  hideTimer;
  stopAnchor;
  constructor() {
    super();
    this.content = "";
    this.placement = "top";
    this.delay = 400;
    this.open = false;
  }
  static styles = [base, css`
    :host { display: inline-flex; vertical-align: middle; }
    :host([for]) { display: contents; }
    :host([for]) .anchor { display: none; }
    .anchor { display: inline-flex; max-width: 100%; }
    .tip {
      box-sizing: border-box; margin: 0; padding: var(--bk-tooltip-padding, var(--bk-space-1) var(--bk-space-2)); width: max-content;
      max-width: min(var(--bk-tooltip-max-width, var(--bk-popup-width-sm)), calc(100vw - 2 * var(--bk-space-2))); overflow: visible;
      background: var(--bk-tooltip-bg, var(--bk-text)); color: var(--bk-tooltip-fg, var(--bk-surface));
      border: var(--bk-border-width) solid transparent; border-radius: var(--bk-tooltip-radius, var(--bk-radius-sm));
      box-shadow: var(--bk-tooltip-shadow, var(--bk-layer-overlay-shadow));
      font-family: var(--bk-font); font-size: var(--bk-tooltip-font-size, var(--bk-text-xs));
      font-weight: var(--bk-tooltip-font-weight, var(--bk-weight-medium)); line-height: var(--bk-line-height-tight);
      text-align: start; overflow-wrap: break-word; white-space: normal;
      --_bk-tooltip-from: 0 var(--bk-space-0);
      opacity: 0; translate: var(--_bk-tooltip-from);
      transition: opacity var(--bk-duration-fast) var(--bk-ease), translate var(--bk-duration-fast) var(--bk-ease),
        overlay var(--bk-duration-fast) allow-discrete, display var(--bk-duration-fast) allow-discrete;
    }
    .keys { margin-inline-start: var(--bk-space-1-5); vertical-align: middle; --bk-kbd-bg: transparent; --bk-kbd-fg: inherit; --bk-kbd-border: currentColor; }
    .tip[data-side="bottom"] { --_bk-tooltip-from: 0 calc(-1 * var(--bk-space-0)); }
    .tip[data-side="left"] { --_bk-tooltip-from: var(--bk-space-0) 0; }
    .tip[data-side="right"] { --_bk-tooltip-from: calc(-1 * var(--bk-space-0)) 0; }
    .tip:popover-open { opacity: 1; translate: 0 0; }
    @starting-style { .tip:popover-open { opacity: 0; translate: var(--_bk-tooltip-from); } }
    @media (forced-colors: active) { .tip { border-color: CanvasText; } }
  `];
  unsubscribe;
  /** The control that has `aria-keyshortcuts` from this tooltip. */
  keyed;
  get tip() {
    return this.renderRoot?.querySelector(".tip") ?? null;
  }
  get anchorEl() {
    return this.renderRoot?.querySelector(".anchor") ?? null;
  }
  /** Shows the tooltip now. */
  show() {
    if (this.target && focusTarget(this.target).getAttribute("aria-expanded") === "true")
      return;
    clearTimeout(this.showTimer);
    clearTimeout(this.hideTimer);
    this.open = true;
  }
  /** Hides the tooltip now. */
  hide() {
    clearTimeout(this.showTimer);
    clearTimeout(this.hideTimer);
    this.open = false;
  }
  connectedCallback() {
    super.connectedCallback();
    this.unsubscribe = subscribeShortcuts(() => {
      if (this.shortcut) {
        this.requestUpdate();
        this.describe();
      }
    });
    if (this.hasUpdated)
      this.resolveTarget();
  }
  disconnectedCallback() {
    super.disconnectedCallback();
    this.unsubscribe?.();
    this.hide();
    this.unbind();
    this.stopAnchor?.();
    this.stopAnchor = void 0;
    document.removeEventListener("keydown", this.onDocKeydown, true);
    if (current === this)
      current = null;
  }
  firstUpdated() {
    this.resolveTarget();
  }
  updated(changed) {
    if (changed.has("for"))
      this.resolveTarget();
    if ((changed.has("content") || changed.has("shortcut")) && this.target)
      this.describe();
    if (!changed.has("open"))
      return;
    const tip = this.tip;
    if (!tip || !this.isConnected)
      return;
    if (this.open && !tip.matches(":popover-open")) {
      if (current && current !== this)
        current.hide();
      current = this;
      const anchor = this.for ? this.target : this.anchorEl;
      if (anchor)
        this.stopAnchor = showAnchored(tip, anchor, { placement: this.placement, offset: "var(--bk-tooltip-offset, var(--bk-space-1-5))" });
      else
        tip.showPopover();
      document.addEventListener("keydown", this.onDocKeydown, true);
    } else if (!this.open && tip.matches(":popover-open")) {
      tip.hidePopover();
      this.stopAnchor?.();
      this.stopAnchor = void 0;
      document.removeEventListener("keydown", this.onDocKeydown, true);
      lastHidden = Date.now();
      if (current === this)
        current = null;
    }
  }
  resolveTarget() {
    let next = null;
    if (this.for)
      next = this.getRootNode().getElementById?.(this.for) ?? null;
    else
      next = this.renderRoot?.querySelector("slot:not([name])")?.assignedElements()[0] ?? null;
    const listenEl = this.for ? next : this.anchorEl;
    if (next === this.target && listenEl === this.listenEl)
      return;
    this.unbind();
    this.target = next;
    this.listenEl = next ? listenEl : null;
    const el = this.listenEl;
    if (el) {
      el.addEventListener("pointerenter", this.onEnter);
      el.addEventListener("pointerleave", this.onLeave);
      el.addEventListener("pointerdown", this.onPointerDown);
      el.addEventListener("keydown", this.onTargetKeydown);
      el.addEventListener("focusin", this.onFocusIn);
      el.addEventListener("focusout", this.onFocusOut);
    }
    if (next)
      rendered(next).then(() => this.target === next && this.describe());
  }
  unbind() {
    const el = this.listenEl;
    if (el) {
      el.removeEventListener("pointerenter", this.onEnter);
      el.removeEventListener("pointerleave", this.onLeave);
      el.removeEventListener("pointerdown", this.onPointerDown);
      el.removeEventListener("keydown", this.onTargetKeydown);
      el.removeEventListener("focusin", this.onFocusIn);
      el.removeEventListener("focusout", this.onFocusOut);
    }
    if (this.described) {
      const { el: c, forwarding, description, title } = this.described;
      if (forwarding) {
        c.forwardAria({ description: null, hideTitle: false });
      } else {
        c.ariaDescription = description;
        if (title !== null)
          c.setAttribute("title", title);
      }
      this.described = null;
    }
    this.keyed?.removeAttribute("aria-keyshortcuts");
    this.keyed = void 0;
    this.listenEl = null;
    this.target = null;
  }
  /** The keys in `shortcut` itself. Empty for the id of a registered shortcut, also when the id reads as a key. */
  get ownKeys() {
    return this.shortcut && !getShortcut(this.shortcut) && isKeys(this.shortcut) ? this.shortcut : "";
  }
  /** The tooltip text as plain text. */
  get text() {
    const slotted = [...this.children].filter((c) => c.slot === "content").map(spokenText).join(" ");
    return (this.content || slotted).replace(/\s+/g, " ").trim();
  }
  /** Sets the text as the description of the element that receives the focus. */
  describe() {
    if (!this.target)
      return;
    const target = this.target;
    const control = focusTarget(target);
    const forwarding = typeof target.forwardAria === "function";
    const el = forwarding ? target : control;
    if (!this.described || this.described.el !== el) {
      this.described = { el, forwarding, description: control.ariaDescription, title: control.getAttribute("title") };
      if (!forwarding)
        control.removeAttribute("title");
    }
    const text = this.text;
    const label = (control.getAttribute("aria-label") ?? "").trim();
    const description = text && text.toLowerCase() !== label.toLowerCase() ? text : forwarding ? null : this.described.description;
    if (forwarding)
      target.forwardAria({ description, hideTitle: true });
    else
      control.ariaDescription = description;
    const keys = this.shortcut && (this.ownKeys || getShortcut(this.shortcut)) ? ariaKeyShortcuts(this.shortcut) : "";
    if (keys) {
      control.setAttribute("aria-keyshortcuts", keys);
      this.keyed = control;
    } else if (this.keyed) {
      this.keyed.removeAttribute("aria-keyshortcuts");
      this.keyed = void 0;
    }
  }
  onEnter = (e) => {
    if (e.pointerType === "touch")
      return;
    clearTimeout(this.hideTimer);
    if (this.open)
      return;
    clearTimeout(this.showTimer);
    const warm = Date.now() - lastHidden < WARM_WINDOW || current !== null && current !== this;
    this.showTimer = setTimeout(() => this.show(), warm ? 0 : this.delay);
  };
  onLeave = (e) => {
    if (e.pointerType === "touch")
      return;
    clearTimeout(this.showTimer);
    this.scheduleHide();
  };
  onPointerDown = () => this.hide();
  /** An action key can open a popup. The tooltip hides then. */
  onTargetKeydown = (e) => {
    if (["Enter", " ", "ArrowDown", "ArrowUp"].includes(e.key) && this.target && focusTarget(this.target).hasAttribute("aria-haspopup"))
      this.hide();
  };
  onFocusIn = () => {
    if (deepActiveElement()?.matches(":focus-visible"))
      this.show();
  };
  onFocusOut = () => this.hide();
  onDocKeydown = (e) => {
    if (e.key !== "Escape" || !this.open)
      return;
    e.preventDefault();
    this.hide();
  };
  scheduleHide() {
    clearTimeout(this.hideTimer);
    this.hideTimer = setTimeout(() => this.hide(), HIDE_GRACE);
  }
  onTipEnter = () => clearTimeout(this.hideTimer);
  onTipLeave = () => this.scheduleHide();
  render() {
    return html`<span class="anchor" part="anchor"><slot @slotchange=${() => this.resolveTarget()}></slot></span>
      <div class="tip" part="tooltip" popover="manual" role="tooltip" @pointerenter=${this.onTipEnter} @pointerleave=${this.onTipLeave}>
        <slot name="content" @slotchange=${() => this.describe()}>${this.content}</slot>${this.shortcut ? html`<bk-kbd class="keys" size="sm" keys=${this.ownKeys || nothing} shortcut=${this.ownKeys ? nothing : this.shortcut} aria-hidden="true"></bk-kbd>` : nothing}
      </div>`;
  }
}
define("bk-tooltip", BkTooltip);
export {
  BkTooltip
};
//# sourceMappingURL=bk-tooltip.js.map
