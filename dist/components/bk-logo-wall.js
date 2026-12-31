import { css, html } from "lit";
import { BkElement } from "../internal/element.js";
import { define } from "../internal/define.js";
import { base } from "../internal/styles.js";
class BkLogoWall extends BkElement {
  static styles = [base, css`
    :host {
      display: flex; flex-wrap: wrap; align-items: center; justify-content: center; min-width: 0;
      gap: var(--bk-logo-wall-gap, var(--bk-space-6) var(--bk-space-12));
      color: var(--bk-logo-wall-fg, var(--bk-text-muted));
      /* The brands in the wall: the muted colour, the size of the lead text and the height of the marks. */
      --bk-brand-fg: var(--bk-logo-wall-fg, var(--bk-text-muted));
      --bk-brand-font-size: var(--bk-logo-wall-font-size, var(--bk-type-lead));
      --bk-brand-mark-size: var(--bk-logo-wall-mark-size, var(--bk-icon-xl));
      --bk-logo-size: var(--bk-logo-wall-mark-size, var(--bk-icon-xl));
    }
    ::slotted(*) { flex: none; margin: 0; filter: var(--bk-logo-wall-filter, grayscale(1)); }
    ::slotted(:is(img, svg)) { display: block; block-size: var(--bk-logo-wall-mark-size, var(--bk-icon-xl)); inline-size: auto; }
    @media (forced-colors: active) { ::slotted(*) { filter: none; } }
  `];
  render() {
    return html`<slot></slot>`;
  }
}
define("bk-logo-wall", BkLogoWall);
export {
  BkLogoWall
};
//# sourceMappingURL=bk-logo-wall.js.map
