import { css, html } from "lit";
import { BkElement } from "../internal/element.js";
import { define } from "../internal/define.js";
import { readSoon } from "../internal/layout.js";
import { base } from "../internal/styles.js";
import { BkTasksItem } from "./bk-tasks-item.js";
class BkTasks extends BkElement {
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
  connectedCallback() {
    super.connectedCallback();
    this.updateColumns();
  }
  /** Removes the column of the chevrons from a list of jobs or of `clickable` rows in which no row has content. A nested list keeps the columns of its row. @internal */
  updateColumns() {
    const rows = [...this.children].filter((c) => c instanceof BkTasksItem).map((c) => c.columns);
    const flat = rows.some((r) => r.job || r.button) && !rows.some((r) => r.chevron) && !this.parentElement?.closest("bk-tasks-item");
    if (flat)
      this.internals.states.add("flat");
    else
      this.internals.states.delete("flat");
  }
  static styles = [base, css`
    /* In the content of a task the list gives back the inset of the content, so its rows line up with the task's. */
    :host { display: block; margin-inline: calc(-1 * var(--_bk-tasks-nest, 0px)); }
    /* With hairlines the rows keep a small inset, so the tint of an open row does not touch a line. */
    :host { --_bk-tasks-inset: 0px; }
    :host { --_bk-tasks-chevron: grid; }
    :host(:state(flat)) { --_bk-tasks-chevron: none; }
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
    return [...this.children].filter((c) => c instanceof BkTasksItem && !c.hidden && !!c.shadowRoot?.querySelector("button.row, a.row"));
  }
  onKeydown(e) {
    const origin = e.composedPath()[0];
    if (!(origin instanceof HTMLElement) || !origin.matches("button.row, a.row, button.toggle"))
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
  /** The places of the rows at the last change of the list. */
  places = /* @__PURE__ */ new Map();
  onSlot = () => {
    this.updateColumns();
    const rows = [...this.children], before = this.places, known = [...before.keys()].filter((r) => r.parentElement === this);
    const order = rows.filter((r) => before.has(r)), moved = order.filter((r, i) => r !== known[i]);
    if (rows.length < 2) {
      this.places = /* @__PURE__ */ new Map();
      return;
    }
    readSoon(() => {
      const now = new Map(rows.filter((r) => r.isConnected).map((r) => [r, r.offsetTop]));
      this.places = now;
      return () => {
        if (!moved.length || matchMedia("(prefers-reduced-motion: reduce)").matches)
          return;
        for (const row of moved) {
          const by = before.get(row) - (now.get(row) ?? before.get(row));
          if (by)
            row.animate({ translate: [`0 ${by}px`, "0 0"] }, { duration: 300, easing: "cubic-bezier(0.2, 0, 0, 1)" });
        }
      };
    });
  };
  render() {
    return html`<slot @slotchange=${this.onSlot}></slot>`;
  }
}
define("bk-tasks", BkTasks);
export {
  BkTasks
};
//# sourceMappingURL=bk-tasks.js.map
