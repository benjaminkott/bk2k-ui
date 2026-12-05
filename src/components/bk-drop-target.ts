import { LitElement, css, html } from "lit";
import { define } from "../internal/define.js";
import { base } from "../internal/styles.js";

export type DropEffect = "move" | "copy" | "link";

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
 * `Files` for files). Without `accept`, it accepts every drag. A drag of another type passes
 * through: the content under it (a list that sorts its own items) still receives it. For an accepted
 * drag, it allows the drop with `effect` and stops the own handling of the browser (opening a dropped
 * file). The `drop` event is the native event. Read the data from `event.dataTransfer`.
 * A `disabled` target refuses an accepted drag: the pointer shows no drop, and the browser does not open a
 * dropped file in the tab.
 *
 * Dragging needs a pointer. Also give the same action a keyboard path (a menu item, a button).
 *
 * The component sets the state `:state(receiving)` while an accepted drag is over it.
 *
 * @slot - The content that receives the drop.
 * @cssprop --bk-drop-target-color - Outline while an accepted drag is over it (default --bk-accent-solid).
 * @cssprop --bk-drop-target-width - Thickness of the outline (default 2px).
 * @cssprop --bk-drop-target-offset - Distance of the outline from the content (default --bk-focus-offset).
 * @cssprop --bk-drop-target-radius - Corner radius of the outline (default --bk-radius-container, else --bk-radius-lg).
 * @fires {DragEvent} drop - The native event. The element fires it when the user drops an accepted drag on it.
 *
 * @tag bk-drop-target
 */
export class BkDropTarget extends LitElement {
  static properties = {
    accept: {},
    effect: {},
    disabled: { type: Boolean, reflect: true },
  };

  /** Data types that it accepts, separated by commas or spaces (`Files` for files). Empty: every drag. */
  declare accept: string;
  /** The drop effect that it allows. The pointer shows it: `move` (default), `copy` or `link`. */
  declare effect: DropEffect;
  /** Accepts no drop. */
  declare disabled: boolean;

  private internals = this.attachInternals();
  /** Number of enters minus leaves. `dragenter` and `dragleave` also fire for each element inside. */
  private depth = 0;

  constructor() {
    super();
    this.accept = "";
    this.effect = "move";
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
  `];

  /** True if this drag has a type that the element accepts, also while it is disabled. */
  private acceptsType(e: DragEvent) {
    if (!e.dataTransfer) return false;
    const types = this.accept.split(/[\s,]+/).filter(Boolean);
    return !types.length || types.some((t) => e.dataTransfer!.types.includes(t));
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

  private set receiving(on: boolean) {
    if (on) this.internals.states.add("receiving");
    else this.internals.states.delete("receiving");
  }

  private onEnter = (e: DragEvent) => {
    if (!this.takes(e)) return;
    e.preventDefault();
    this.depth++;
    this.receiving = true;
  };

  private onOver = (e: DragEvent) => {
    if (this.refuse(e) || !this.takes(e)) return;
    e.preventDefault();
    e.dataTransfer!.dropEffect = this.effect;
    this.receiving = true;
  };

  private onLeave = (e: DragEvent) => {
    if (!this.takes(e)) return;
    this.depth = Math.max(0, this.depth - 1);
    if (!this.depth) this.receiving = false;
  };

  private onDrop = (e: DragEvent) => {
    // A disabled target fires no `drop` for the app.
    if (this.refuse(e)) { e.stopImmediatePropagation(); return; }
    if (!this.takes(e)) return;
    e.preventDefault();
    this.depth = 0;
    this.receiving = false;
  };

  protected updated() {
    if (this.disabled) { this.depth = 0; this.receiving = false; }
  }

  render() {
    return html`<slot></slot>`;
  }
}

define("bk-drop-target", BkDropTarget);

declare global {
  interface HTMLElementTagNameMap { "bk-drop-target": BkDropTarget; }
}
