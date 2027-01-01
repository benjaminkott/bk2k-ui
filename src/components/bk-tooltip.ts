import { css, html, nothing, type PropertyValues } from "lit";
import { BkElement } from "../internal/element.js";
import { deepActiveElement, focusTarget, rendered, showAnchored, type AriaForwarding, type Placement } from "../internal/anchor.js";
import { define } from "../internal/define.js";
import { base } from "../internal/styles.js";
import { ariaKeyShortcuts, getShortcut, isKeys, subscribeShortcuts } from "../shortcuts.js";
import "./bk-kbd.js";

/** The tooltip stays open when the pointer moves from the target to the tooltip (or back) within this time. */
const HIDE_GRACE = 100;
/** After a tooltip closes, the next tooltip within this time opens without delay (scanning a toolbar). */
const WARM_WINDOW = 300;

let current: BkTooltip | null = null;
let lastHidden = 0;

/** The text of a node without the parts that are hidden from assistive technology (`aria-hidden="true"`). */
const spokenText = (node: Node): string => node instanceof Element
  ? node.getAttribute("aria-hidden") === "true" ? "" : [...node.childNodes].map(spokenText).join("")
  : node.nodeType === Node.TEXT_NODE ? node.textContent ?? "" : "";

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
export class BkTooltip extends BkElement {
  static properties = {
    content: {},
    shortcut: {},
    for: { reflect: true },
    placement: { reflect: true, useDefault: true },
    delay: { type: Number },
    open: { type: Boolean, reflect: true },
  };

  /** Tooltip text. */
  declare content: string;
  /** Keys of the action, shown as keycaps after the text: a combination (`Mod+K`), a named key (`Space`) or a registered shortcut id. */
  declare shortcut: string | undefined;
  /** Id of the target element, as an alternative to wrapping it. */
  declare for: string | undefined;
  /** Preferred side: `top` (default), `bottom`, `start`, `end`, `left`, `right`, optionally with `-start` or `-end`. `start` and `end` follow the writing direction. The tooltip flips when the side has no space. */
  declare placement: Placement;
  /** Hover delay in ms before the tooltip shows (default 400). */
  declare delay: number;
  /** Whether the tooltip shows. Hover and focus normally set it. Set it to show the tooltip from code. */
  declare open: boolean;

  private target: HTMLElement | null = null;
  private listenEl: HTMLElement | null = null;
  /** What the tooltip changed on the target, to undo when it detaches. `forwarding`: the target renders ARIA itself (bk-button). */
  private described: { el: HTMLElement; forwarding: boolean; description: string | null; title: string | null } | null = null;
  private showTimer?: ReturnType<typeof setTimeout>;
  private hideTimer?: ReturnType<typeof setTimeout>;
  private stopAnchor?: () => void;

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

  private unsubscribe?: () => void;
  /** The control that has `aria-keyshortcuts` from this tooltip. */
  private keyed?: HTMLElement;

  private get tip() {
    return this.renderRoot?.querySelector<HTMLElement>(".tip") ?? null;
  }

  private get anchorEl() {
    return this.renderRoot?.querySelector<HTMLElement>(".anchor") ?? null;
  }

  /** Shows the tooltip now. */
  show() {
    // The target is the trigger of an open popup: the popup is the answer, a tooltip would sit on it and swallow the first Esc.
    if (this.target && focusTarget(this.target).getAttribute("aria-expanded") === "true") return;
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
    // The app can register the shortcut after the tooltip is there, or give it other keys.
    this.unsubscribe = subscribeShortcuts(() => { if (this.shortcut) { this.requestUpdate(); this.describe(); } });
    if (this.hasUpdated) this.resolveTarget();
  }

  disconnectedCallback() {
    super.disconnectedCallback();
    this.unsubscribe?.();
    this.hide();
    this.unbind();
    this.stopAnchor?.();
    this.stopAnchor = undefined;
    document.removeEventListener("keydown", this.onDocKeydown, true);
    if (current === this) current = null;
  }

  protected firstUpdated() {
    this.resolveTarget();
  }

  protected updated(changed: PropertyValues) {
    if (changed.has("for")) this.resolveTarget(); // no-op when the target is unchanged (first render)
    if ((changed.has("content") || changed.has("shortcut")) && this.target) this.describe();
    if (!changed.has("open")) return;
    const tip = this.tip;
    if (!tip || !this.isConnected) return;
    if (this.open && !tip.matches(":popover-open")) {
      if (current && current !== this) current.hide();
      current = this;
      const anchor = this.for ? this.target : this.anchorEl;
      if (anchor) this.stopAnchor = showAnchored(tip, anchor, { placement: this.placement, offset: "var(--bk-tooltip-offset, var(--bk-space-1-5))" });
      else tip.showPopover();
      document.addEventListener("keydown", this.onDocKeydown, true);
    } else if (!this.open && tip.matches(":popover-open")) {
      tip.hidePopover();
      this.stopAnchor?.();
      this.stopAnchor = undefined;
      document.removeEventListener("keydown", this.onDocKeydown, true);
      lastHidden = Date.now();
      if (current === this) current = null;
    }
  }

  private resolveTarget() {
    let next: HTMLElement | null = null;
    if (this.for) next = (this.getRootNode() as Document | ShadowRoot).getElementById?.(this.for) ?? null;
    else next = (this.renderRoot?.querySelector<HTMLSlotElement>("slot:not([name])")?.assignedElements()[0] as HTMLElement | undefined) ?? null;
    const listenEl = this.for ? next : this.anchorEl;
    if (next === this.target && listenEl === this.listenEl) return;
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
    if (next) rendered(next).then(() => this.target === next && this.describe());
  }

  private unbind() {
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
        (c as unknown as AriaForwarding).forwardAria({ description: null, hideTitle: false });
      } else {
        c.ariaDescription = description;
        if (title !== null) c.setAttribute("title", title);
      }
      this.described = null;
    }
    this.keyed?.removeAttribute("aria-keyshortcuts");
    this.keyed = undefined;
    this.listenEl = null;
    this.target = null;
  }

  /** The keys in `shortcut` itself. Empty for the id of a registered shortcut, also when the id reads as a key. */
  private get ownKeys() {
    return this.shortcut && !getShortcut(this.shortcut) && isKeys(this.shortcut) ? this.shortcut : "";
  }

  /** The tooltip text as plain text. */
  get text() {
    const slotted = [...this.children].filter((c) => c.slot === "content").map(spokenText).join(" ");
    return (this.content || slotted).replace(/\s+/g, " ").trim();
  }

  /** Sets the text as the description of the element that receives the focus. */
  private describe() {
    if (!this.target) return;
    const target = this.target;
    const control = focusTarget(target);
    const forwarding = typeof (target as Partial<AriaForwarding>).forwardAria === "function";
    const el = forwarding ? target : control;
    if (!this.described || this.described.el !== el) {
      this.described = { el, forwarding, description: control.ariaDescription, title: control.getAttribute("title") };
      if (!forwarding) control.removeAttribute("title");
    }
    const text = this.text;
    const label = (control.getAttribute("aria-label") ?? "").trim();
    const description = text && text.toLowerCase() !== label.toLowerCase() ? text : forwarding ? null : this.described.description;
    if (forwarding) (target as unknown as AriaForwarding).forwardAria({ description, hideTitle: true });
    else control.ariaDescription = description;
    const keys = this.shortcut && (this.ownKeys || getShortcut(this.shortcut)) ? ariaKeyShortcuts(this.shortcut) : "";
    if (keys) {
      control.setAttribute("aria-keyshortcuts", keys);
      this.keyed = control;
    } else if (this.keyed) {
      this.keyed.removeAttribute("aria-keyshortcuts");
      this.keyed = undefined;
    }
  }

  private onEnter = (e: PointerEvent) => {
    if (e.pointerType === "touch") return;
    clearTimeout(this.hideTimer);
    if (this.open) return;
    clearTimeout(this.showTimer);
    const warm = Date.now() - lastHidden < WARM_WINDOW || (current !== null && current !== this);
    this.showTimer = setTimeout(() => this.show(), warm ? 0 : this.delay);
  };

  private onLeave = (e: PointerEvent) => {
    if (e.pointerType === "touch") return;
    clearTimeout(this.showTimer);
    this.scheduleHide();
  };

  private onPointerDown = () => this.hide();

  /** An action key can open a popup. The tooltip hides then. */
  private onTargetKeydown = (e: KeyboardEvent) => {
    if (["Enter", " ", "ArrowDown", "ArrowUp"].includes(e.key) && this.target && focusTarget(this.target).hasAttribute("aria-haspopup")) this.hide();
  };

  private onFocusIn = () => {
    // Keyboard focus only: a mouse click focusing the button shouldn't pop a tooltip up.
    if (deepActiveElement()?.matches(":focus-visible")) this.show();
  };

  private onFocusOut = () => this.hide();

  private onDocKeydown = (e: KeyboardEvent) => {
    if (e.key !== "Escape" || !this.open) return;
    e.preventDefault(); // dismiss the tooltip only: a surrounding dialog or menu sees `defaultPrevented` and stays open
    this.hide();
  };

  private scheduleHide() {
    clearTimeout(this.hideTimer);
    this.hideTimer = setTimeout(() => this.hide(), HIDE_GRACE);
  }

  private onTipEnter = () => clearTimeout(this.hideTimer);

  private onTipLeave = () => this.scheduleHide();

  render() {
    return html`<span class="anchor" part="anchor"><slot @slotchange=${() => this.resolveTarget()}></slot></span>
      <div class="tip" part="tooltip" popover="manual" role="tooltip" @pointerenter=${this.onTipEnter} @pointerleave=${this.onTipLeave}>
        <slot name="content" @slotchange=${() => this.describe()}>${this.content}</slot>${this.shortcut
          ? html`<bk-kbd class="keys" size="sm" keys=${this.ownKeys || nothing} shortcut=${this.ownKeys ? nothing : this.shortcut} aria-hidden="true"></bk-kbd>` : nothing}
      </div>`;
  }
}

define("bk-tooltip", BkTooltip);

declare global {
  interface HTMLElementTagNameMap { "bk-tooltip": BkTooltip; }
}
