import { css, html, type PropertyValues } from "lit";
import { BkElement } from "../internal/element.js";
import { define } from "../internal/define.js";
import { readSoon } from "../internal/layout.js";
import { base } from "../internal/styles.js";
import { BkTasksItem } from "./bk-tasks-item.js";

/**
 * A list of tasks with their state: the history of the jobs of an app, the steps of one job, the background tasks of
 * an app. Each `<bk-tasks-item>` is a row that opens to show the output of the task. It is content and has no surface.
 *
 * ```html
 * <bk-tasks label="Jobs" divided>
 *   <bk-tasks-item state="running" heading="Deploy to staging" description="Started 2 minutes ago" open>
 *     <span slot="end">2:00</span>
 *     <bk-tasks label="Steps">
 *       <bk-tasks-item state="done" heading="Install packages"><span slot="end">0:42</span></bk-tasks-item>
 *       <bk-tasks-item state="running" heading="Run migrations" open>
 *         <span slot="end">0:08</span>
 *         <bk-code variant="plain" line-numbers ansi live>…</bk-code>
 *       </bk-tasks-item>
 *     </bk-tasks>
 *   </bk-tasks-item>
 * </bk-tasks>
 * ```
 *
 * `divided` draws a hairline between the rows (a history). Without it the rows have no line between them
 * (the steps of one job). A list in the content of a row starts under the title of the row. Its symbols, details
 * and chevrons are in line with those of the row.
 *
 * For running jobs, a row also has a thumbnail, a bar and its own buttons (see `<bk-tasks-item>`). The list works inline,
 * in a `<bk-popover>` and in a `<bk-toast>`. The rows keep a column for the chevrons, so their ends are on one edge. A list of
 * such jobs or of `clickable` rows in which no row has content does not have this column.
 *
 * The element is a list for assistive technology. Arrow Down and Arrow Up move between the rows that are a button or a link. Home and
 * End move to the first and the last row. The app decides which rows are open.
 *
 * @slot - `<bk-tasks-item>` elements.
 * @cssprop --bk-tasks-divider - Hairline between the rows with `divided` (default --bk-line).
 * @cssprop --bk-tasks-inset - Space between a hairline and the tint of a row with `divided` (default --bk-space-1).
 * @keyboard ArrowDown, ArrowUp - Move to the next or previous row that is a button or a link.
 * @keyboard Home, End - Move to the first or last row that is a button or a link.
 * @keyboard Enter, Space - Open or close a row with content. A `clickable` row fires `open`.
 * @a11y The list has the role `list` and each task has the role `listitem`. The title of a task with content is a button with
 * `aria-expanded`. A `clickable` task is a button. Screen readers read the state after the title.
 *
 * @tag bk-tasks
 */
export class BkTasks extends BkElement {
  static properties = {
    label: {},
    divided: { type: Boolean, reflect: true },
  };

  /** Accessible name of the list (alternative: `aria-label`). */
  declare label: string;
  /** A hairline between the rows. */
  declare divided: boolean;

  private internals = this.attachInternals();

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
    const rows = [...this.children].filter((c): c is BkTasksItem => c instanceof BkTasksItem).map((c) => c.columns);
    const flat = rows.some((r) => r.job || r.button) && !rows.some((r) => r.chevron) && !this.parentElement?.closest("bk-tasks-item");
    if (flat) this.internals.states.add("flat");
    else this.internals.states.delete("flat");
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

  protected willUpdate(changed: PropertyValues) {
    super.willUpdate(changed);
    this.internals.ariaLabel = this.label || null;
  }

  private get rows() {
    return [...this.children].filter((c): c is BkTasksItem => c instanceof BkTasksItem && !c.hidden
      && !!c.shadowRoot?.querySelector("button.row, a.row"));
  }

  private onKeydown(e: KeyboardEvent) {
    const origin = e.composedPath()[0];
    if (!(origin instanceof HTMLElement) || !origin.matches("button.row, a.row, button.toggle")) return;
    const rows = this.rows;
    const at = rows.findIndex((r) => r.shadowRoot === origin.getRootNode());
    if (at < 0) return;
    const last = rows.length - 1;
    const next = { ArrowDown: Math.min(at + 1, last), ArrowUp: Math.max(at - 1, 0), Home: 0, End: last }[e.key];
    if (next === undefined) return;
    e.preventDefault();
    e.stopPropagation();
    rows[next].focus();
  }

  /** The places of the rows at the last change of the list. */
  private places = new Map<Element, number>();

  private onSlot = () => {
    this.updateColumns();
    const rows = [...this.children] as HTMLElement[], before = this.places, known = [...before.keys()].filter((r) => r.parentElement === this);
    const order = rows.filter((r) => before.has(r)), moved = order.filter((r, i) => r !== known[i]);
    // One row cannot change its place.
    if (rows.length < 2) { this.places = new Map(); return; }
    readSoon(() => {
      const now = new Map(rows.filter((r) => r.isConnected).map((r) => [r, r.offsetTop]));
      this.places = now;
      return () => {
        if (!moved.length || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
        for (const row of moved) {
          const by = before.get(row)! - (now.get(row) ?? before.get(row)!);
          if (by) row.animate({ translate: [`0 ${by}px`, "0 0"] }, { duration: 300, easing: "cubic-bezier(0.2, 0, 0, 1)" });
        }
      };
    });
  };

  render() {
    return html`<slot @slotchange=${this.onSlot}></slot>`;
  }
}

define("bk-tasks", BkTasks);

declare global {
  interface HTMLElementTagNameMap { "bk-tasks": BkTasks; }
}
