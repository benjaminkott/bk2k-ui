import { css, html } from "lit";
import { BkElement } from "../internal/element.js";
import { layoutItems } from "../internal/styles.js";
import { define } from "../internal/define.js";

/**
 * Vertical layout for lines that belong together: a caption over its content, an eyebrow over a
 * text, the notes under a report. The lines are close together, closer than the parts of a `<bk-stack>`.
 *
 * ```html
 * <bk-lines>
 *   <bk-text variant="eyebrow" faint>Last reply · 2 min ago</bk-text>
 *   <bk-text overflow="lines" lines="2">The tests pass. I pushed the branch.</bk-text>
 * </bk-lines>
 * ```
 *
 * Use a `<bk-stack>` for the parts of a page or a form. Use `<bk-lines>` inside one part.
 *
 * Native headings and paragraphs need no margin reset: the layout supplies their spacing.
 *
 * @slot - The lines.
 * @cssprop --bk-lines-gap - Gap between the lines (default --bk-space-lines). Spacing is global: there is no gap for one element. Change the role token or this token in CSS.
 *
 * @tag bk-lines
 */
export class BkLines extends BkElement {
  static properties = {
    align: { reflect: true },
  };

  /** Cross-axis alignment: `stretch` (default), `start`, `center`, `end`. */
  declare align: "stretch" | "start" | "center" | "end" | undefined;

  static styles = [layoutItems, css`
    /* The align attribute is also a legacy HTML presentational hint that aligns text; only !important beats it. inherit = as if it weren't there. */
    :host { display: flex; flex-direction: column; gap: var(--bk-lines-gap, var(--bk-space-lines)); min-width: 0; text-align: inherit !important; }
    :host([hidden]) { display: none; }
    :host([align="start"]) { align-items: flex-start; }
    :host([align="center"]) { align-items: center; }
    :host([align="end"]) { align-items: flex-end; }
  `];

  render() {
    return html`<slot></slot>`;
  }
}

define("bk-lines", BkLines);

declare global {
  interface HTMLElementTagNameMap { "bk-lines": BkLines; }
}
