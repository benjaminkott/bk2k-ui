import { LitElement, css, html } from "lit";
import { define } from "../internal/define.js";
import { base } from "../internal/styles.js";
import { BkTasksItem } from "./bk-tasks-item.js";
class BkTasks extends LitElement {
  static properties = {
    label: {},
    divided: { type: Boolean, reflect: true }
  };
  internals = this.attachInternals();
  constructor() {
    super();
    this.label = "";
    this.divided = false;
    this.internals.role = "list";
    this.addEventListener("keydown", (e) => this.onKeydown(e));
  }
  static styles = [base, css`
    /* In the content of a task the list gives back the inset of the content, so its rows line up with the task's. */
    :host { display: block; margin-inline: calc(-1 * var(--_bk-tasks-nest, 0px)); }
    /* With hairlines the rows keep a small inset, so the tint of an open row does not touch a line. */
    :host { --_bk-tasks-inset: 0px; }
    :host([divided]) { --_bk-tasks-inset: var(--bk-tasks-inset, var(--bk-space-1)); }
    :host([divided]) ::slotted(bk-tasks-item:not(:first-child)) {
      border-block-start: var(--bk-border-width) solid var(--bk-tasks-divider, var(--bk-line));
    }
  `];
  willUpdate(changed) {
    super.willUpdate(changed);
    this.internals.ariaLabel = this.label || null;
  }
  get rows() {
    return [...this.children].filter((c) => c instanceof BkTasksItem && !c.hidden && !!c.shadowRoot?.querySelector("button.row"));
  }
  onKeydown(e) {
    const origin = e.composedPath()[0];
    if (!(origin instanceof HTMLElement) || !origin.matches("button.row"))
      return;
    const rows = this.rows;
    const at = rows.findIndex((r) => r.shadowRoot === origin.getRootNode());
    if (at < 0)
      return;
    const last = rows.length - 1;
    const next = { ArrowDown: Math.min(at + 1, last), ArrowUp: Math.max(at - 1, 0), Home: 0, End: last }[e.key];
    if (next === void 0)
      return;
    e.preventDefault();
    e.stopPropagation();
    rows[next].focus();
  }
  render() {
    return html`<slot></slot>`;
  }
}
define("bk-tasks", BkTasks);
export {
  BkTasks
};
//# sourceMappingURL=bk-tasks.js.map
