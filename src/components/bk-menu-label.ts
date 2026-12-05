import { LitElement, css, html } from "lit";
import { define } from "../internal/define.js";
import { base, groupLabel } from "../internal/styles.js";

/**
 * A small heading above a group of `<bk-menu-item>`s in a `<bk-menu-list>` or `<bk-menu>`. It is not
 * focusable. Screen readers read it as plain text in the menu.
 *
 * It looks like every group heading (`groupLabel`). The global --bk-group-label-* knobs style it.
 *
 * A group can show a picture before its name (`start`, for example a project icon) and a quiet note at
 * the end (`end`, for example where it runs). The picture uses the column of the icons of the items, so the
 * name starts where their labels start. A filtering `<bk-menu>` searches the name only.
 * In the panel of a `<bk-menu>`, a heading stays in view while its items scroll under it.
 *
 * ```html
 * <bk-menu-label><bk-icon slot="start" name="folder"></bk-icon>my-project<span slot="end">Local</span></bk-menu-label>
 * ```
 *
 * @slot - Heading text.
 * @slot start - Picture before the name, in the icon column of the items.
 * @slot end - Quiet note at the end of the row.
 * @cssprop --bk-menu-label-color - Text colour (default --bk-group-label-color, else --bk-text-muted).
 * @cssprop --bk-menu-label-size - Text size (default --bk-group-label-size, else --bk-text-xs).
 * @cssprop --bk-menu-label-weight - Font weight (default --bk-group-label-weight, else --bk-label-weight, else --bk-weight-medium).
 * @cssprop --bk-menu-label-padding - Padding (default --bk-space-2 --bk-row-pad-inline --bk-space-1).
 * @cssprop --bk-menu-label-gap - Space between picture, name and note (default --bk-menu-item-gap, else --bk-row-gap).
 * @cssprop --bk-menu-label-start-size - Width of the column of the picture (default --bk-icon-sm, the icon size of the items).
 * @cssprop --bk-menu-label-note-color - Colour of the note (default --bk-text-muted).
 * @cssprop --bk-menu-label-note-size - Text size of the note (default --bk-text-xs).
 * @cssprop --bk-group-label-* - Global group heading knobs (transform, tracking, weight, size, colour). See `tokens.ts`.
 *
 * @tag bk-menu-label
 */
export class BkMenuLabel extends LitElement {
  constructor() {
    super();
    const internals = this.attachInternals();
    internals.role = "presentation";
  }

  /** The heading text, without the content of the named slots (what a filtering menu searches). */
  get text() {
    return [...this.childNodes].filter((n) => !(n instanceof Element && n.slot)).map((n) => n.textContent ?? "").join("").replace(/\s+/g, " ").trim();
  }

  static styles = [base, groupLabel, css`
    /* In a grid of tiles a heading spans the whole row; in a list it is a row anyway. */
    :host { display: block; grid-column: 1 / -1; }
    .group-label {
      display: flex; align-items: center; gap: var(--bk-menu-label-gap, var(--bk-menu-item-gap, var(--bk-row-gap)));
      --_bk-group-label-padding: var(--bk-menu-label-padding);
      --_bk-group-label-size: var(--bk-menu-label-size);
      --_bk-group-label-weight: var(--bk-menu-label-weight);
      --_bk-group-label-color: var(--bk-menu-label-color);
    }
    .name { flex: 1; min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
    ::slotted([slot="start"]) {
      flex: none; display: inline-flex; align-items: center; justify-content: center;
      inline-size: var(--bk-menu-label-start-size, var(--bk-icon-sm)); --bk-icon-size: var(--bk-icon-sm);
    }
    ::slotted([slot="end"]) {
      flex: none; display: inline-flex; align-items: center; gap: var(--bk-space-1);
      color: var(--bk-menu-label-note-color, var(--bk-text-muted)); font-size: var(--bk-menu-label-note-size, var(--bk-text-xs));
      font-weight: var(--bk-weight-regular); text-transform: none; letter-spacing: normal; --bk-icon-size: var(--bk-icon-sm);
    }
  `];

  render() {
    return html`<div class="group-label"><slot name="start"></slot><span class="name"><slot></slot></span><slot name="end"></slot></div>`;
  }
}

define("bk-menu-label", BkMenuLabel);

declare global {
  interface HTMLElementTagNameMap { "bk-menu-label": BkMenuLabel; }
}
