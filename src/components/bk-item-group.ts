import { LitElement, css, html, nothing, type PropertyValues } from "lit";
import { define } from "../internal/define.js";
import { base, groupLabel } from "../internal/styles.js";

/**
 * A list of `<bk-item>`s: list semantics (`list` / `listitem`), row density and, with `divided`,
 * hairlines between the rows. No surface of its own; put it in a `<bk-card>` or `<bk-surface>`.
 *
 * ```html
 * <bk-item-group label="Notifications" divided>
 *   <bk-item icon="mail" description="Weekly">Email digest</bk-item>
 *   <bk-item icon="notifications" description="Mentions only">Push</bk-item>
 * </bk-item-group>
 * ```
 *
 * `heading` shows a small heading above the rows, in the look of every group heading (the
 * global --bk-group-label-* knobs), and names the list. Use it where one panel lists several
 * groups (servers by where they are configured, settings by topic).
 *
 * ```html
 * <bk-item-group heading="This project" density="compact">…</bk-item-group>
 * ```
 *
 * @slot - The `<bk-item>`s.
 * @csspart heading - The heading above the rows.
 * @csspart list - The list that holds the rows.
 * @cssprop --bk-item-group-divider - Hairline between rows with `divided` (default --bk-line).
 * @cssprop --bk-group-label-* - Global group heading knobs (transform, tracking, weight, size, colour), see `tokens.ts`.
 *
 * @tag bk-item-group
 */
export class BkItemGroup extends LitElement {
  static properties = {
    density: { reflect: true },
    divided: { type: Boolean, reflect: true },
    label: {},
    heading: {},
    level: { type: Number },
  };

  /** Block padding of the rows: `compact`, `default`, `comfortable` (--bk-row-pad-*). */
  declare density: "compact" | "default" | "comfortable";
  /** Hairlines between the rows. */
  declare divided: boolean;
  /** Accessible name of the list (default: `heading`). */
  declare label: string | undefined;
  /** Visible heading above the rows; it also names the list. */
  declare heading: string | undefined;
  /** Heading level of `heading` (default 4: a group inside a card or a section). */
  declare level: 1 | 2 | 3 | 4 | 5 | 6;

  private internals = this.attachInternals();

  constructor() {
    super();
    this.density = "default";
    this.divided = false;
    this.level = 4;
  }

  static styles = [base, groupLabel, css`
    :host { display: block; --_bk-item-pad: var(--bk-row-pad-default); }
    :host([density="compact"]) { --_bk-item-pad: var(--bk-row-pad-compact); }
    :host([density="comfortable"]) { --_bk-item-pad: var(--bk-row-pad-comfortable); }
    /* The heading lines up with the items' text: no inset of its own, unless the items have one. */
    .group-label { --_group-label-padding: var(--bk-space-2) var(--bk-item-pad-inline, 0px) var(--bk-space-1); }
    :host([divided]) ::slotted(:not(:first-child)) { border-block-start: var(--bk-border-width) solid var(--bk-item-group-divider, var(--bk-line)); }
  `];

  protected willUpdate(changed: PropertyValues) {
    // Without a heading the element itself is the list. With one, the heading stands before an inner list (a list
    // holds list items only).
    if (changed.has("label") || changed.has("heading")) {
      this.internals.role = this.heading ? null : "list";
      this.internals.ariaLabel = this.heading ? null : this.label || null;
    }
  }

  render() {
    if (!this.heading) return html`<slot></slot>`;
    return html`<div class="group-label" part="heading" id="heading" role="heading" aria-level=${this.level}>${this.heading}</div>
      <div part="list" role="list" aria-label=${this.label || nothing} aria-labelledby=${this.label ? nothing : "heading"}><slot></slot></div>`;
  }
}

define("bk-item-group", BkItemGroup);

declare global {
  interface HTMLElementTagNameMap { "bk-item-group": BkItemGroup; }
}
