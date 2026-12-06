import { LitElement, css, html } from "lit";
import { define } from "../internal/define.js";
import { base } from "../internal/styles.js";
class BkDropTarget extends LitElement {
  static properties = {
    accept: {},
    effect: {},
    disabled: { type: Boolean, reflect: true }
  };
  internals = this.attachInternals();
  /** Number of enters minus leaves. `dragenter` and `dragleave` also fire for each element inside. */
  depth = 0;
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
  acceptsType(e) {
    if (!e.dataTransfer)
      return false;
    const types = this.accept.split(/[\s,]+/).filter(Boolean);
    return !types.length || types.some((t) => e.dataTransfer.types.includes(t));
  }
  /** True if this drag has a type that the element accepts and the element is enabled. */
  takes(e) {
    return !this.disabled && this.acceptsType(e);
  }
  /** A disabled target refuses an accepted drag, so the browser does not open a dropped file in the tab. */
  refuse(e) {
    if (!this.disabled || !this.acceptsType(e))
      return false;
    e.preventDefault();
    e.dataTransfer.dropEffect = "none";
    return true;
  }
  set receiving(on) {
    if (on)
      this.internals.states.add("receiving");
    else
      this.internals.states.delete("receiving");
  }
  onEnter = (e) => {
    if (!this.takes(e))
      return;
    e.preventDefault();
    this.depth++;
    this.receiving = true;
  };
  onOver = (e) => {
    if (this.refuse(e) || !this.takes(e))
      return;
    e.preventDefault();
    e.dataTransfer.dropEffect = this.effect;
    this.receiving = true;
  };
  onLeave = (e) => {
    if (!this.takes(e))
      return;
    this.depth = Math.max(0, this.depth - 1);
    if (!this.depth)
      this.receiving = false;
  };
  onDrop = (e) => {
    if (this.refuse(e)) {
      e.stopImmediatePropagation();
      return;
    }
    if (!this.takes(e))
      return;
    e.preventDefault();
    this.depth = 0;
    this.receiving = false;
  };
  updated() {
    if (this.disabled) {
      this.depth = 0;
      this.receiving = false;
    }
  }
  render() {
    return html`<slot></slot>`;
  }
}
define("bk-drop-target", BkDropTarget);
export {
  BkDropTarget
};
//# sourceMappingURL=bk-drop-target.js.map
