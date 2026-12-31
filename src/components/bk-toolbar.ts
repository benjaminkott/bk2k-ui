import { LitElement, css, html, type PropertyValues } from "lit";
import { BkElement } from "../internal/element.js";
import { define } from "../internal/define.js";
import { base } from "../internal/styles.js";
import "./bk-divider.js";
import { mutationObserver } from "../internal/server.js";

const NATIVE_FOCUSABLE = "button, a[href], input, select, textarea, [tabindex]:not(slot), [contenteditable]:not([contenteditable=false])";
/** Fields where the arrow keys, Home and End move the caret: the toolbar does not handle these keys there. */
const TEXT_ENTRY = /^(?:text|search|url|tel|email|password|number|date|time|datetime-local|month|week)$/;

/**
 * A row of controls that acts as one tab stop (WAI-ARIA APG toolbar): text formatting, viewer
 * controls, zoom, the actions of a selection.
 *
 * ```html
 * <bk-toolbar label="Zoom">
 *   <bk-button variant="ghost" icon="zoom-out" label="Zoom out"></bk-button>
 *   <bk-button variant="ghost" icon="zoom-in" label="Zoom in"></bk-button>
 *   <bk-divider></bk-divider>
 *   <bk-button variant="ghost" icon="refresh" label="Reset"></bk-button>
 * </bk-toolbar>
 * ```
 *
 * Keyboard: Tab moves focus to the control used last. The arrow keys (Left/Right, or
 * Up/Down with `orientation="vertical"`) move between the controls and wrap. Home and End move to
 * the first and the last control. The controls are the focusable children, also inside wrappers
 * such as `<bk-tooltip>`. The toolbar skips hidden controls and controls with `disabled`. A control that
 * is off but focusable (`aria-disabled="true"`, a `<bk-button disabled-reason>`) stays in the
 * order, as the APG toolbar requires, so keyboard and screen reader users can find it and hear why it is off.
 * In a text field the keys move the caret as usual. A control with its own arrow keys (a
 * `<bk-segmented>`) uses them itself.
 *
 * Name the toolbar with `label` (or `aria-label`). `<bk-divider>` elements between groups run across the
 * toolbar and have --bk-toolbar-divider-spacing on both sides, in addition to the gap.
 *
 * Layout and behaviour only, no surface. `variant="floating"` is the intended exception: a
 * toolbar that floats over media (a 3D view, an image, a document) has no container,
 * so it draws its own small surface on the overlay layer (--bk-layer-overlay-*). Place it with
 * the layout of the app (a positioned stage). The toolbar does not position itself.
 *
 * @slot - The controls: buttons, icon buttons, selects, segmented controls, dividers.
 * @csspart base - The row of controls.
 * @cssprop --bk-toolbar-gap - Space between the controls (default --bk-space-1).
 * @cssprop --bk-toolbar-divider-spacing - Extra space on both sides of a divider, in addition to the gap (default --bk-space-1).
 * @cssprop --bk-toolbar-bg - Background of the floating variant (default --bk-layer-overlay-bg).
 * @cssprop --bk-toolbar-border - Border colour of the floating variant (default --bk-layer-overlay-border).
 * @cssprop --bk-toolbar-shadow - Shadow of the floating variant (default --bk-layer-overlay-shadow).
 * @cssprop --bk-toolbar-radius - Corner radius of the floating variant (default --bk-radius-container, else --bk-radius-md).
 * @cssprop --bk-toolbar-padding - Inner padding of the floating variant (default --bk-space-1).
 * @cssprop --bk-toolbar-backdrop - Backdrop filter of the floating variant, for example var(--bk-glass) with a translucent --bk-toolbar-bg (default none).
 *
 * @tag bk-toolbar
 * @keyboard Tab - Enter the toolbar at the control used last, and leave it.
 * @keyboard ←, → - Move to the previous or next control (wrapping); ↑ and ↓ in a vertical toolbar. The arrows follow the writing direction.
 * @keyboard Home, End - Move to the first or last control.
 * @a11y WAI-ARIA APG toolbar: one stop in the tab order. A disabled control stays focusable. In a text field the arrow keys move the caret.
 */
export class BkToolbar extends BkElement {
  static properties = {
    label: {},
    orientation: { reflect: true, useDefault: true },
    variant: { reflect: true, useDefault: true },
  };

  /** Accessible name of the toolbar (alternative: `aria-label`). */
  declare label: string;
  /** `horizontal` (default) or `vertical`. Sets the arrow keys and the direction of the row. */
  declare orientation: "horizontal" | "vertical";
  /** `plain` (default): no surface. `floating`: a small raised surface for use over media. */
  declare variant: "plain" | "floating";

  private internals = this.attachInternals();
  /** The control the user focused last; it has the Tab stop while it is a control. */
  private active: HTMLElement | null = null;
  private observer = mutationObserver(() => this.syncItems());

  constructor() {
    super();
    this.label = "";
    this.orientation = "horizontal";
    this.variant = "plain";
    this.internals.role = "toolbar";
    this.addEventListener("keydown", this.onKeydown);
    this.addEventListener("focusin", this.onFocusin);
  }

  connectedCallback() {
    super.connectedCallback();
    this.observer.observe(this, { childList: true, subtree: true, attributes: true, attributeFilter: ["disabled", "disabled-reason", "hidden"] });
    this.syncItems();
  }

  disconnectedCallback() {
    super.disconnectedCallback();
    this.observer.disconnect();
  }

  static styles = [base, css`
    :host { display: block; }
    .row {
      display: flex; flex-wrap: wrap; align-items: center; gap: var(--bk-toolbar-gap, var(--bk-space-1));
    }
    :host([orientation="vertical"]) { display: inline-block; vertical-align: top; }
    :host([orientation="vertical"]) .row { flex-direction: column; flex-wrap: nowrap; }
    /* Dividers run across the row, from edge to edge of the controls. */
    ::slotted(bk-divider) { align-self: stretch; margin-inline: var(--bk-toolbar-divider-spacing, var(--bk-space-1)); }
    :host([orientation="vertical"]) ::slotted(bk-divider) { margin-inline: 0; margin-block: var(--bk-toolbar-divider-spacing, var(--bk-space-1)); }
    :host([variant="floating"]) { display: inline-block; vertical-align: middle; max-inline-size: 100%; }
    :host([variant="floating"]) .row {
      padding: var(--bk-toolbar-padding, var(--bk-space-1));
      background: var(--bk-toolbar-bg, var(--bk-layer-overlay-bg));
      border: var(--bk-border-width) solid var(--bk-toolbar-border, var(--bk-layer-overlay-border));
      border-radius: var(--bk-toolbar-radius, var(--bk-radius-container, var(--bk-radius-md)));
      box-shadow: var(--bk-toolbar-shadow, var(--bk-layer-overlay-shadow));
      backdrop-filter: var(--bk-toolbar-backdrop, none); -webkit-backdrop-filter: var(--bk-toolbar-backdrop, none);
    }
    @media (forced-colors: active) { :host([variant="floating"]) .row { border-color: CanvasText; } }
  `];

  protected willUpdate(changed: PropertyValues) {
    super.willUpdate(changed);
    this.internals.ariaLabel = this.label || null;
    this.internals.ariaOrientation = this.orientation === "vertical" ? "vertical" : "horizontal";
  }

  protected updated(changed: PropertyValues) {
    super.updated(changed);
    // Dividers run across the toolbar: they read the orientation again.
    if (changed.has("orientation")) for (const el of this.children) if (el.localName === "bk-divider") (el as LitElement).requestUpdate();
  }

  /** The controls in DOM order: focusable children, also inside wrappers (not inside a control). */
  get items(): HTMLElement[] {
    const found: HTMLElement[] = [];
    const walk = (parent: Element) => {
      for (const el of parent.children) {
        if (!(el instanceof HTMLElement) || el.hidden || el.localName === "bk-divider") continue;
        if (isControl(el)) {
          if (!isDisabled(el)) found.push(el);
        } else walk(el);
      }
    };
    walk(this);
    return found;
  }

  /** Sets Tab focus on one control and removes it from the others (roving tabindex). */
  private syncItems(chosen?: HTMLElement) {
    if (chosen) this.active = chosen;
    const items = this.items;
    const active = this.active && items.includes(this.active) ? this.active : items[0] ?? null;
    for (const el of items) el.tabIndex = el === active ? 0 : -1;
    // A component defined later is no control yet (no shadow root): count it once it is.
    for (const el of this.querySelectorAll(":not(:defined)")) customElements.whenDefined(el.localName).then(() => this.syncItems());
  }

  /** Focuses the control used last, or the first one. */
  focus(options?: FocusOptions) {
    const items = this.items;
    (this.active && items.includes(this.active) ? this.active : items[0])?.focus(options);
  }

  private itemOf(e: Event) {
    const items = this.items;
    return e.composedPath().find((n): n is HTMLElement => items.includes(n as HTMLElement)) ?? null;
  }

  private onFocusin = (e: FocusEvent) => {
    const item = this.itemOf(e);
    if (item && item !== this.active) this.syncItems(item);
  };

  private onKeydown = (e: KeyboardEvent) => {
    if (e.defaultPrevented || e.altKey || e.ctrlKey || e.metaKey) return;
    const origin = e.composedPath()[0];
    if (origin instanceof HTMLElement && (origin.isContentEditable || origin.localName === "textarea"
      || (origin instanceof HTMLInputElement && TEXT_ENTRY.test(origin.type)))) return;
    const item = this.itemOf(e);
    if (!item) return;
    const vertical = this.orientation === "vertical";
    const rtl = this.matches(":dir(rtl)");
    const next = vertical ? "ArrowDown" : rtl ? "ArrowLeft" : "ArrowRight";
    const prev = vertical ? "ArrowUp" : rtl ? "ArrowRight" : "ArrowLeft";
    const items = this.items;
    const at = items.indexOf(item);
    const target = e.key === next ? items[(at + 1) % items.length]
      : e.key === prev ? items[(at - 1 + items.length) % items.length]
      : e.key === "Home" ? items[0]
      : e.key === "End" ? items[items.length - 1] : null;
    if (!target) return;
    e.preventDefault();
    this.syncItems(target);
    target.focus();
  };

  render() {
    return html`<div class="row" part="base"><slot @slotchange=${() => this.syncItems()}></slot></div>`;
  }
}

/** A single control: a native focusable element or a component that delegates focus inside. */
function isControl(el: HTMLElement) {
  return !!el.shadowRoot?.delegatesFocus || el.matches(NATIVE_FOCUSABLE);
}

/** Off and out of the focus order. A control with `aria-disabled` or `disabled-reason` stays focusable. */
function isDisabled(el: HTMLElement) {
  if (el.matches(":disabled")) return true;
  return (el as HTMLElement & { disabled?: boolean }).disabled === true && !el.getAttribute("disabled-reason");
}

define("bk-toolbar", BkToolbar);

declare global {
  interface HTMLElementTagNameMap { "bk-toolbar": BkToolbar; }
}
