import { css, html } from "lit";
import { BkElement } from "../internal/element.js";
import { define } from "../internal/define.js";
import { base } from "../internal/styles.js";

export type DropEffect = "move" | "copy" | "link";

/** Where a drop target receives a drag: on its own content, or on the whole page with an overlay. */
export type DropTargetScope = "self" | "page";

/**
 * The name of the custom state that marks a data type over a drop target: `receiving-` and the type in lower case,
 * with each character that is not a letter, a digit or a hyphen replaced by a hyphen.
 * `application/x-card` → `receiving-application-x-card`, `Files` → `receiving-files`.
 */
export function receivingState(type: string): string {
  return `receiving-${type.toLowerCase().replace(/[^a-z0-9-]/g, "-")}`;
}

/** Time without a `dragover` after which a drag is no longer over the target (the browser fires one at least every 550 ms). */
const STALE_MS = 1000;

/**
 * A place to drop something that the user drags: a card onto a column, an item onto a group, a file
 * onto a page. It is behaviour only. It wraps any content, and while a drag that it accepts is over
 * it, it draws a dashed outline around that content.
 *
 * ```html
 * <bk-drop-target accept="application/x-card" @drop=${(e) => add(e.dataTransfer.getData("application/x-card"))}>
 *   <bk-sortable orientation="grid">…</bk-sortable>
 * </bk-drop-target>
 * ```
 *
 * `accept` lists the data types that it accepts (`DataTransfer.types`, separated by commas or spaces;
 * `Files` for files). The comparison ignores case: a browser gives the types of `setData()` in lower case. Without
 * `accept`, it accepts every drag. A drag of another type passes through: the content under it (a list that sorts
 * its own items) still receives it. For an accepted drag, it allows the drop with `effect` and stops the own handling
 * of the browser (opening a dropped file). The `drop` event is the native event. Read the data from `event.dataTransfer`.
 * A `disabled` target refuses an accepted drag: the pointer shows no drop, and the browser does not open a
 * dropped file in the tab.
 *
 * **Which type.** While an accepted drag is over it, the target has `:state(receiving)`. It also has one state for
 * each accepted type of the drag (`receivingState()` makes the name): `:state(receiving-application-x-card)`,
 * `:state(receiving-files)`. So one target can show an item and a group that the user drags over it in two ways.
 * `receivingTypes` contains the same types. To refuse one type for a moment (a group over itself), remove it from `accept`.
 *
 * ```css
 * bk-drop-target:state(receiving-application-x-group) { --bk-drop-target-color: var(--bk-info-solid); }
 * ```
 *
 * **The whole page.** With `scope="page"` the target receives an accepted drag anywhere on the page. It takes
 * no space. While the drag is over the page, it shows its content in an overlay over the page, and a drop
 * anywhere fires `drop` on the target. Use it to drop files on the page of a document:
 *
 * ```html
 * <bk-drop-target scope="page" accept="Files" @drop=${upload}>Drop the files to upload a new revision.</bk-drop-target>
 * ```
 *
 * The overlay covers the page, also frames and other drop targets. Set `disabled` while a dialog with its own drop
 * zone is open. The overlay goes away when the drag leaves the window, when the user drops or presses Escape,
 * and when the drag ends somewhere else.
 *
 * Dragging needs a pointer. Also give the same action a keyboard path (a menu item, a button).
 *
 * @slot - The content that receives the drop. With `scope="page"`: the content of the overlay.
 * @csspart overlay - With `scope="page"`: the layer over the page.
 * @csspart panel - With `scope="page"`: the frame in the middle of the overlay that contains the content.
 * @cssprop --bk-drop-target-color - Outline while an accepted drag is over it, and the frame of the panel (default --bk-accent-solid).
 * @cssprop --bk-drop-target-width - Thickness of the outline and of the frame of the panel (default 2px).
 * @cssprop --bk-drop-target-offset - Distance of the outline from the content (default --bk-focus-offset).
 * @cssprop --bk-drop-target-radius - Corner radius of the outline (default --bk-radius-container, else --bk-radius-lg).
 * @cssprop --bk-drop-target-overlay-bg - Background of the overlay of `scope="page"` (default --bk-scrim).
 * @cssprop --bk-drop-target-overlay-blur - Backdrop filter of the overlay (default --bk-blur-scrim).
 * @cssprop --bk-drop-target-panel-bg - Background of the panel (default --bk-layer-modal-bg).
 * @cssprop --bk-drop-target-panel-fg - Text colour of the panel (default --bk-text).
 * @cssprop --bk-drop-target-panel-padding - Padding of the panel (default --bk-space-8).
 * @cssprop --bk-drop-target-panel-radius - Corner radius of the panel (default --bk-radius-container, else --bk-radius-lg).
 * @cssprop --bk-drop-target-panel-shadow - Shadow of the panel (default --bk-layer-modal-shadow).
 * @cssprop --bk-drop-target-panel-font-size - Text size in the panel (default --bk-text-lg).
 * @fires {DragEvent} drop - The native event. The element fires it when the user drops an accepted drag on it (with `scope="page"`: anywhere on the page).
 * @keyboard Escape - Ends the drag: the outline and the overlay go away.
 * @a11y Behaviour only: it adds no role. Dragging needs a pointer, so the app gives the same action a keyboard path. The overlay of `scope="page"` is a visual hint while the pointer drags.
 *
 * @tag bk-drop-target
 */
export class BkDropTarget extends BkElement {
  static properties = {
    accept: {},
    effect: {},
    scope: { reflect: true, useDefault: true },
    disabled: { type: Boolean, reflect: true },
  };

  /** Data types that it accepts, separated by commas or spaces (`Files` for files). Empty: every drag. */
  declare accept: string;
  /** The drop effect that it allows. The pointer shows it: `move` (default), `copy` or `link`. */
  declare effect: DropEffect;
  /** `self` (default): a drag over the content. `page`: a drag anywhere on the page, with the content as an overlay. */
  declare scope: DropTargetScope;
  /** Accepts no drop. */
  declare disabled: boolean;

  private internals = this.attachInternals();
  /** Number of enters minus leaves. `dragenter` and `dragleave` also fire for each element inside. */
  private depth = 0;
  /** The accepted types of the drag that is over the target now. */
  private types: string[] = [];
  /** Ends a drag that sends no more `dragover` (it left through a frame, the user pressed Escape). */
  private stale: ReturnType<typeof setTimeout> | undefined;

  constructor() {
    super();
    this.accept = "";
    this.effect = "move";
    this.scope = "self";
    this.disabled = false;
    this.addEventListener("dragenter", this.onEnter);
    this.addEventListener("dragover", this.onOver);
    this.addEventListener("dragleave", this.onLeave);
    this.addEventListener("drop", this.onDrop);
  }

  static styles = [base, css`
    :host { display: block; }
    :host(:state(receiving)) {
      outline: var(--bk-drop-target-width, 2px) dashed var(--bk-drop-target-color, var(--bk-accent-solid));
      outline-offset: var(--bk-drop-target-offset, var(--bk-focus-offset));
      border-radius: var(--bk-drop-target-radius, var(--bk-radius-container, var(--bk-radius-lg)));
    }
    @media (forced-colors: active) { :host(:state(receiving)) { outline-color: Highlight; } }

    /* scope="page": the host takes no space; the overlay lies in the top layer over the whole page. */
    :host([scope="page"]) { display: contents; }
    :host([scope="page"]:state(receiving)) { outline: none; }
    .overlay {
      position: fixed; inset: 0; width: auto; height: auto; max-width: none; max-height: none; margin: 0; border: 0;
      padding: var(--bk-space-section);
      display: grid; place-items: center;
      background: var(--bk-drop-target-overlay-bg, var(--bk-scrim));
      backdrop-filter: var(--bk-drop-target-overlay-blur, var(--bk-blur-scrim));
      color: inherit;
      opacity: 0;
      transition: opacity var(--bk-duration-fast) var(--bk-ease-enter), overlay var(--bk-duration-fast) allow-discrete, display var(--bk-duration-fast) allow-discrete;
    }
    .overlay:not(:popover-open) { display: none; }
    .overlay:popover-open { opacity: 1; }
    @starting-style { .overlay:popover-open { opacity: 0; } }
    .overlay::backdrop { display: none; }
    .panel {
      max-width: var(--bk-measure-md, 40rem);
      padding: var(--bk-drop-target-panel-padding, var(--bk-space-8));
      border: var(--bk-drop-target-width, 2px) dashed var(--bk-drop-target-color, var(--bk-accent-solid));
      border-radius: var(--bk-drop-target-panel-radius, var(--bk-radius-container, var(--bk-radius-lg)));
      background: var(--bk-drop-target-panel-bg, var(--bk-layer-modal-bg));
      color: var(--bk-drop-target-panel-fg, var(--bk-text));
      box-shadow: var(--bk-drop-target-panel-shadow, var(--bk-layer-modal-shadow));
      font-size: var(--bk-drop-target-panel-font-size, var(--bk-text-lg)); font-weight: var(--bk-weight-semibold);
      line-height: var(--bk-line-height-body); text-align: center;
    }
    @media (prefers-reduced-motion: reduce) { .overlay { transition: none; } }
    @media (forced-colors: active) { .overlay { background: Canvas; } .panel { border-color: Highlight; } }
  `];

  private get page() {
    return this.scope === "page";
  }

  /** The accepted types of this drag (all its types without `accept`), also while the target is disabled. */
  private matched(e: DragEvent): string[] {
    const types = [...(e.dataTransfer?.types ?? [])];
    const wanted = this.accept.split(/[\s,]+/).filter(Boolean).map((t) => t.toLowerCase());
    return wanted.length ? types.filter((t) => wanted.includes(t.toLowerCase())) : types;
  }

  /** True if this drag has a type that the element accepts, also while it is disabled. */
  private acceptsType(e: DragEvent) {
    if (!e.dataTransfer) return false;
    return !this.accept.trim() || this.matched(e).length > 0;
  }

  /** True if this drag has a type that the element accepts and the element is enabled. */
  private takes(e: DragEvent) {
    return !this.disabled && this.acceptsType(e);
  }

  /** A disabled target refuses an accepted drag, so the browser does not open a dropped file in the tab. */
  private refuse(e: DragEvent) {
    if (!this.disabled || !this.acceptsType(e)) return false;
    e.preventDefault();
    e.dataTransfer!.dropEffect = "none";
    return true;
  }

  /** The accepted types of the drag over the target now (empty without a drag). Each one also has a custom state, see `receivingState()`. */
  get receivingTypes(): readonly string[] {
    return this.types;
  }

  /** Shows the drag of `types` over the target, or no drag (`null`). */
  private receive(types: string[] | null) {
    this.session(!!types);
    const states = this.internals.states;
    const next = types ?? [];
    if (states.has("receiving") === !!types && next.length === this.types.length && next.every((t, i) => t === this.types[i])) return;
    for (const t of this.types) states.delete(receivingState(t));
    this.types = next;
    for (const t of next) states.add(receivingState(t));
    if (types) states.add("receiving");
    else states.delete("receiving");
    const overlay = this.renderRoot.querySelector<HTMLElement>(".overlay");
    if (overlay && "showPopover" in overlay) {
      const open = overlay.matches(":popover-open");
      if (types && !open) overlay.showPopover();
      else if (!types && open) overlay.hidePopover();
    }
  }

  /** Ends the drag: no state, no overlay. */
  private end = () => {
    this.depth = 0;
    this.receive(null);
  };

  private onKey = (e: KeyboardEvent) => {
    if (e.key === "Escape") this.end();
  };

  /** While a drag is over the target: it ends with a drop or a `dragend` anywhere, Escape, or no more `dragover`. */
  private session(on: boolean) {
    clearTimeout(this.stale);
    this.stale = on ? setTimeout(this.end, STALE_MS) : undefined;
    if (on === this.listening) return;
    this.listening = on;
    const listen = on ? document.addEventListener.bind(document) : document.removeEventListener.bind(document);
    listen("drop", this.onAnyDrop as EventListener, true);
    listen("dragend", this.end, true);
    listen("keydown", this.onKey as EventListener, true);
  }
  private listening = false;

  /** A drop somewhere else ends the drag here. The own drop ends it in `onDrop`, after the app has the event. */
  private onAnyDrop = (e: DragEvent) => {
    if (!e.composedPath().includes(this)) queueMicrotask(this.end);
  };

  private onEnter = (e: DragEvent) => {
    if (this.page || !this.takes(e)) return;
    e.preventDefault();
    this.depth++;
    this.receive(this.matched(e));
  };

  private onOver = (e: DragEvent) => {
    if (this.page) return;
    if (this.refuse(e) || !this.takes(e)) return;
    e.preventDefault();
    e.dataTransfer!.dropEffect = this.effect;
    this.receive(this.matched(e));
  };

  private onLeave = (e: DragEvent) => {
    if (this.page || !this.takes(e)) return;
    this.depth = Math.max(0, this.depth - 1);
    if (!this.depth) this.receive(null);
  };

  private onDrop = (e: DragEvent) => {
    // A disabled target fires no `drop` for the app.
    if (this.refuse(e)) { e.stopImmediatePropagation(); return; }
    if (!this.takes(e)) return;
    e.preventDefault();
    this.end();
  };

  // scope="page": the document sends every drag. The listeners use the capture phase, so no handler of the page hides an event.
  private onPageEnter = (e: DragEvent) => {
    if (!this.takes(e)) return;
    e.preventDefault();
    this.depth++;
    this.receive(this.matched(e));
  };

  private onPageOver = (e: DragEvent) => {
    if (!this.takes(e)) return;
    e.preventDefault();
    e.dataTransfer!.dropEffect = this.effect;
    this.receive(this.matched(e));
  };

  private onPageLeave = (e: DragEvent) => {
    if (!this.takes(e)) return;
    this.depth = Math.max(0, this.depth - 1);
    if (!this.depth) this.receive(null);
  };

  /**
   * A drop on the page. The overlay covers the page, so the drop is on the overlay, and the native event reaches the
   * target (`onDrop`). A drop that misses the overlay goes to the target as a new `drop` event with the same data.
   */
  private onPageDrop = (e: DragEvent) => {
    if (!this.takes(e) || e.composedPath().includes(this)) return;
    e.preventDefault();
    e.stopPropagation();
    this.end();
    this.dispatchEvent(new DragEvent("drop", {
      dataTransfer: e.dataTransfer, bubbles: true, composed: true, cancelable: true,
      clientX: e.clientX, clientY: e.clientY, shiftKey: e.shiftKey, ctrlKey: e.ctrlKey, altKey: e.altKey, metaKey: e.metaKey,
    }));
  };

  private pageOn = false;

  /** Connects the listeners of the page while `scope="page"` and connected. */
  private listenPage(on: boolean) {
    if (on === this.pageOn) return;
    this.pageOn = on;
    const listen = on ? document.addEventListener.bind(document) : document.removeEventListener.bind(document);
    listen("dragenter", this.onPageEnter as EventListener, true);
    listen("dragover", this.onPageOver as EventListener, true);
    listen("dragleave", this.onPageLeave as EventListener, true);
    listen("drop", this.onPageDrop as EventListener, true);
  }

  connectedCallback() {
    super.connectedCallback();
    if (this.hasUpdated) this.listenPage(this.page);
  }

  disconnectedCallback() {
    super.disconnectedCallback();
    this.listenPage(false);
    this.end();
  }

  protected updated() {
    this.listenPage(this.page && this.isConnected);
    if (this.disabled) this.end();
  }

  render() {
    return this.page
      ? html`<div class="overlay" part="overlay" popover="manual"><div class="panel" part="panel"><slot></slot></div></div>`
      : html`<slot></slot>`;
  }
}

define("bk-drop-target", BkDropTarget);

declare global {
  interface HTMLElementTagNameMap { "bk-drop-target": BkDropTarget; }
}
