import { LitElement, css, html, nothing } from "lit";
import { ifDefined } from "lit/directives/if-defined.js";
import { define } from "../internal/define.js";
import { SlotController } from "../internal/slots.js";
import { base } from "../internal/styles.js";
import "./bk-icon.js";

/**
 * A row of content: a leading visual, a title with an optional description, and trailing meta or
 * actions.
 *
 * The building block for settings rows, lists of people, files, payment methods or integrations.
 * Content without a surface: put items in a `<bk-item-group>` for list semantics, dividers and
 * density, and in a `<bk-card>`/`<bk-surface>` for a frame.
 *
 * ```html
 * <bk-item icon="lock" description="Two-factor authentication is on">
 *   Security
 *   <bk-button slot="end" size="sm">Manage</bk-button>
 * </bk-item>
 * ```
 *
 * With `href` the title becomes a link whose hit area covers the whole row (hover and focus ring on
 * the row); controls in `end` stay clickable on their own. Only a linked row has inline padding: a row
 * without `href` has no hover background, so its text lines up with the text around it.
 *
 * In a `<bk-item-group selection="single|multiple">` the item is a row of a grid that the user
 * selects (`aria-selected`): it takes the hover, pressed and selected looks and a check at the
 * end when selected. `value` is the value the group reports.
 *
 * @slot - The title.
 * @slot start - Leading visual: `<bk-avatar>`, `<bk-logo>`, `<bk-icon>`, an image (instead of `icon`).
 * @slot description - Rich secondary line instead of the `description` attribute.
 * @slot end - Trailing content: meta text, a `<bk-chip>`, buttons, a switch.
 * @csspart base - The row.
 * @csspart start - The leading visual wrapper.
 * @csspart title - The title (the `<a>` with `href`).
 * @csspart description - The secondary line.
 * @csspart end - The trailing wrapper.
 * @csspart check - The check of a selected row in a selectable group.
 * @cssprop --bk-item-pad-block - Block padding (default from the group's `density`: --bk-row-pad-*).
 * @cssprop --bk-item-pad-inline - Inline padding (default 0, so the text lines up with the content around it;
 *   --bk-space-3 with `href`, room for the hover background).
 * @cssprop --bk-item-gap - Space between start, text and end (default --bk-space-3).
 * @cssprop --bk-item-text-min - Narrowest the text gets before `end` wraps below it (default --bk-measure-min).
 * @cssprop --bk-item-text-gap - Space between title and description (default --bk-space-0).
 * @cssprop --bk-item-radius - Corner radius of hover and focus (default --bk-radius-md).
 * @cssprop --bk-item-fg - Title colour (default --bk-text).
 * @cssprop --bk-item-font-weight - Title weight (default --bk-weight-medium).
 * @cssprop --bk-item-font-size - Title size (default --bk-type-body).
 * @cssprop --bk-item-description-fg - Description colour (default --bk-text-muted).
 * @cssprop --bk-item-description-font-size - Description size (default --bk-type-small).
 * @cssprop --bk-item-icon-color - Colour of the `icon` (default --bk-text-muted).
 * @cssprop --bk-item-hover-bg - Hover background of a linked or selectable row (default --bk-hover).
 * @cssprop --bk-item-pressed-bg - Pressed background of a linked or selectable row (default --bk-pressed).
 * @cssprop --bk-item-selected-bg - Background of a selected row in a selectable group (default --bk-selected).
 * @cssprop --bk-item-selected-fg - Title and check colour of a selected row (default --bk-accent-text).
 *
 * @tag bk-item
 */
export class BkItem extends LitElement {
  static properties = {
    icon: {},
    description: {},
    href: {},
    truncate: { type: Boolean, reflect: true },
    align: { reflect: true },
    target: {},
    rel: {},
    download: {},
    value: {},
    selectable: { state: true },
    selected: { state: true },
  };

  /** Leading icon name (shorthand for a `<bk-icon>` in `start`). */
  declare icon: string | undefined;
  /** Secondary line under the title. */
  declare description: string;
  /** Makes the row a link. */
  declare href: string | undefined;
  /** Title and description stay on one line each. Text that does not fit ends with an ellipsis. */
  declare truncate: boolean;
  /** `start`: the leading visual and the end sit on the first line, for rows with long text. Unset (default): centred. */
  declare align: "start" | undefined;
  /** Link target, passed to the inner `<a>` when `href` is set. */
  declare target: string | undefined;
  /** Link `rel`, passed to the inner `<a>` when `href` is set. */
  declare rel: string | undefined;
  /** File name for a download, passed to the inner `<a>` when `href` is set. */
  declare download: string | undefined;
  /** The value a selectable `<bk-item-group>` reports for this row (default: the title text). */
  declare value: string | undefined;
  /** In a selectable group: the row is one row of a grid. Set by `<bk-item-group>`. */
  private declare selectable: boolean;
  /** In a selectable group: the row is selected. Set by `<bk-item-group>`. */
  private declare selected: boolean;

  private slots = new SlotController(this);
  private internals = this.attachInternals();

  constructor() {
    super();
    this.truncate = false;
    this.description = "";
    this.selectable = false;
    this.selected = false;
  }

  connectedCallback() {
    super.connectedCallback();
    if (!this.selectable) this.internals.role = this.parentElement?.localName === "bk-item-group" ? "listitem" : null;
  }

  /** The value of the row: `value`, else the title text. */
  get itemValue() {
    return this.value ?? [...this.childNodes].filter((n) => !(n instanceof Element && n.slot)).map((n) => n.textContent).join("").trim();
  }

  /**
   * Makes the item a row of a selectable grid (`state`) or a list item again (null). Called by
   * `<bk-item-group>`.
   */
  setSelectState(state: { selected: boolean } | null) {
    const i = this.internals;
    this.selectable = !!state;
    this.selected = !!state?.selected;
    i.role = state ? "row" : this.parentElement?.localName === "bk-item-group" ? "listitem" : null;
    i.ariaSelected = state ? String(this.selected) : null;
    if (state) {
      i.states.add("selectable");
      this.selected ? i.states.add("selected") : i.states.delete("selected");
    } else {
      i.states.delete("selectable");
      i.states.delete("selected");
    }
  }

  static styles = [base, css`
    /* The align attribute is also a legacy HTML presentational hint that aligns text; only !important beats it. */
    :host { display: block; text-align: inherit !important; }
    .row {
      /* Set here, not inherited: a private padding of a container around the item must not reach it. */
      --_item-pad-inline: 0px;
      position: relative; display: flex; flex-wrap: wrap; align-items: center; gap: var(--bk-item-gap, var(--bk-space-3));
      padding: var(--bk-item-pad-block, var(--_bk-item-pad, var(--bk-row-pad-default))) var(--bk-item-pad-inline, var(--_item-pad-inline));
      border-radius: var(--bk-item-radius, var(--bk-radius-md));
      transition: background-color var(--bk-duration-fast);
    }
    .start { flex: none; display: inline-flex; color: var(--bk-item-icon-color, var(--bk-text-muted)); --bk-icon-size: var(--bk-icon-md); }
    /* Start and text stay on one line. With too little room, only the end moves to a line of its own. */
    .lead {
      flex: 1 1 var(--bk-item-text-min, var(--bk-measure-min)); min-inline-size: 0;
      display: flex; align-items: center; gap: var(--bk-item-gap, var(--bk-space-3));
    }
    /* One column that never grows past the row: a description with a truncated text in it (a long prompt) cuts the text
       instead of running under the end. */
    .text { flex: 1; min-inline-size: 0; display: grid; grid-template-columns: minmax(0, 1fr); gap: var(--bk-item-text-gap, var(--bk-space-0)); }
    .title {
      color: var(--bk-item-fg, var(--bk-text)); font-size: var(--bk-item-font-size, var(--bk-type-body));
      font-weight: var(--bk-item-font-weight, var(--bk-weight-medium)); line-height: var(--bk-leading-heading);
      text-decoration: none; overflow-wrap: anywhere;
    }
    .desc {
      color: var(--bk-item-description-fg, var(--bk-text-muted)); font-size: var(--bk-item-description-font-size, var(--bk-type-small));
      line-height: var(--bk-leading-body);
    }
    /* align="start": the visual and the end line up with the title, not with the middle of a long text. */
    :host([align="start"]) .row, :host([align="start"]) .lead { align-items: flex-start; }
    :host([align="start"]) .start, :host([align="start"]) .end {
      margin-block-start: max(0px, calc((1em * var(--bk-leading-heading) - var(--bk-icon-md)) / 2));
    }
    /* truncate: one line each. The row does not wrap: the text gives way with an ellipsis. */
    :host([truncate]) .row { flex-wrap: nowrap; }
    :host([truncate]) .lead { flex-basis: 0; }
    :host([truncate]) .title, :host([truncate]) .desc { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; overflow-wrap: normal; }
    .end { flex: none; margin-inline-start: auto; display: inline-flex; align-items: center; gap: var(--bk-space-cluster); color: var(--bk-text-muted); font-size: var(--bk-type-small); }

    /* href: the title link covers the row; end controls sit above it */
    .link { outline: none; }
    .link::after { content: ""; position: absolute; inset: 0; border-radius: inherit; }
    .end { position: relative; z-index: 1; }
    :host([href]) .row { --_item-pad-inline: var(--bk-space-3); }
    @media (hover: hover) { :host([href]) .row:hover { background: var(--bk-item-hover-bg, var(--bk-hover)); } }
    :host([href]) .row:active { background: var(--bk-item-pressed-bg, var(--bk-pressed)); }
    .row:has(.link:focus-visible) { outline: var(--bk-focus-ring); outline-offset: var(--bk-focus-offset-inset); }

    /* A row of a selectable group: the host takes focus, the ring sits on the row. */
    :host(:state(selectable)) { outline: none; }
    :host(:state(selectable)) .row { --_item-pad-inline: var(--bk-space-3); cursor: pointer; user-select: none; -webkit-tap-highlight-color: transparent; }
    @media (hover: hover) { :host(:state(selectable)) .row:hover { background: var(--bk-item-hover-bg, var(--bk-hover)); } }
    :host(:state(selectable)) .row:active { background: var(--bk-item-pressed-bg, var(--bk-pressed)); }
    :host(:state(selected)) .row { background: var(--bk-item-selected-bg, var(--bk-selected)); }
    :host(:state(selected)) .title { color: var(--bk-item-selected-fg, var(--bk-accent-text)); }
    :host(:state(selectable):focus-visible) .row { outline: var(--bk-focus-ring); outline-offset: var(--bk-focus-offset-inset); }
    .check { flex: none; display: inline-flex; visibility: hidden; color: var(--bk-item-selected-fg, var(--bk-accent-text)); --bk-icon-size: var(--bk-icon-sm); }
    :host(:state(selected)) .check { visibility: inherit; }
    @media (forced-colors: active) {
      .row:has(.link:focus-visible), :host(:state(selectable):focus-visible) .row { outline-color: Highlight; }
      :host(:state(selected)) .row { outline: var(--bk-border-width) solid Highlight; }
      :host(:state(selected)) .check { color: Highlight; }
    }
  `];

  render() {
    const hasStart = !!this.icon || this.slots.has("start");
    const hasDesc = !!this.description || this.slots.has("description");
    const title = this.href
      ? html`<a class="title link" part="title" href=${this.href} target=${ifDefined(this.target)}
          rel=${ifDefined(this.rel ?? (this.target === "_blank" ? "noopener noreferrer" : undefined))}
          download=${ifDefined(this.download)}><slot></slot></a>`
      : html`<span class="title" part="title"><slot></slot></span>`;
    // A row of a grid holds cells: the content, and the end with its controls.
    const cell = this.selectable ? "gridcell" : nothing;
    return html`<div class="row" part="base">
      <span class="lead" role=${cell}><span class="start" part="start" ?hidden=${!hasStart}><slot name="start">${this.icon ? html`<bk-icon name=${this.icon}></bk-icon>` : nothing}</slot></span>
      <span class="text">
        ${title}
        <span class="desc" part="description" ?hidden=${!hasDesc}><slot name="description">${this.description}</slot></span>
      </span></span>
      <span class="end" part="end" role=${cell} ?hidden=${!this.slots.has("end")}><slot name="end"></slot></span>
      ${this.selectable ? html`<span class="check" part="check" aria-hidden="true"><bk-icon name="check"></bk-icon></span>` : nothing}
    </div>`;
  }
}

define("bk-item", BkItem);

declare global {
  interface HTMLElementTagNameMap { "bk-item": BkItem; }
}
