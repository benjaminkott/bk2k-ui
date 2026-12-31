import { css, html } from "lit";
import { BkElement } from "../internal/element.js";
import { define } from "../internal/define.js";
import { base } from "../internal/styles.js";
class BkFloat extends BkElement {
  static properties = {
    placement: { reflect: true, useDefault: true },
    contained: { type: Boolean, reflect: true }
  };
  constructor() {
    super();
    this.placement = "bottom-end";
    this.contained = false;
  }
  static styles = [base, css`
    :host {
      --_bk-float-top: var(--bk-safe-top);
      --_bk-float-bottom: var(--bk-safe-bottom);
      --_bk-float-start: var(--bk-safe-start);
      --_bk-float-end: var(--bk-safe-end);
      display: block;
      position: fixed;
      /* Over the title bar of an app window (the header of bk-shell-app), it takes the clicks. */
      -webkit-app-region: no-drag; app-region: no-drag;
      z-index: var(--bk-float-z-index, var(--bk-z-dropdown));
      inline-size: max-content;
      max-inline-size: max(0px, calc(100% - 2 * var(--bk-float-inset, var(--bk-space-4)) - var(--_bk-float-start) - var(--_bk-float-end)));
      inset-inline-end: calc(var(--bk-float-inset, var(--bk-space-4)) + var(--_bk-float-end));
      inset-block-end: calc(var(--bk-float-inset, var(--bk-space-4)) + var(--_bk-float-bottom));
    }
    :host(:dir(rtl)) {
      --_bk-float-start: var(--bk-safe-end);
      --_bk-float-end: var(--bk-safe-start);
    }
    :host([contained]) {
      position: absolute;
      --_bk-float-top: 0px;
      --_bk-float-bottom: 0px;
      --_bk-float-start: 0px;
      --_bk-float-end: 0px;
    }
    :host(:is([placement="top-start"], [placement="top-end"], [placement="top-center"])) {
      inset-block-end: auto;
      inset-block-start: calc(var(--bk-float-inset, var(--bk-space-4)) + var(--_bk-float-top));
    }
    :host(:is([placement="top-start"], [placement="bottom-start"], [placement="center-start"])) {
      inset-inline-end: auto;
      inset-inline-start: calc(var(--bk-float-inset, var(--bk-space-4)) + var(--_bk-float-start));
    }
    /* Auto margins centre the intrinsic box without transforms or half-pixel offsets. */
    :host(:is([placement="top-center"], [placement="bottom-center"])) {
      inset-inline-start: calc(var(--bk-float-inset, var(--bk-space-4)) + var(--_bk-float-start));
      margin-inline: auto;
    }
    :host(:is([placement="center-start"], [placement="center-end"])) {
      inset-block-start: calc(var(--bk-float-inset, var(--bk-space-4)) + var(--_bk-float-top));
      block-size: max-content;
      margin-block: auto;
    }
  `];
  render() {
    return html`<slot></slot>`;
  }
}
define("bk-float", BkFloat);
export {
  BkFloat
};
//# sourceMappingURL=bk-float.js.map
