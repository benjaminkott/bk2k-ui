import { css, html } from "lit";
import { BkElement } from "../internal/element.js";
import { define } from "../internal/define.js";
import { base } from "../internal/styles.js";
import "./bk-timeline-item.js";
class BkTimeline extends BkElement {
  static properties = {
    label: {}
  };
  internals = this.attachInternals();
  constructor() {
    super();
    this.label = "";
    this.internals.role = "list";
  }
  static styles = [base, css`
    /* The items read these private variables; their own tokens still win. */
    :host {
      display: block;
      --_bk-tl-m: var(--bk-icon-lg); --_bk-tl-sp: var(--bk-space-flow); --_bk-tl-title: var(--bk-type-body);
      --_bk-tl-line-min: var(--bk-space-2); --_bk-tl-dot: var(--bk-space-2-5); --_bk-tl-wrap: wrap;
    }
    .list { display: flex; flex-direction: column; }
  `];
  willUpdate(changed) {
    super.willUpdate(changed);
    this.internals.ariaLabel = this.label || null;
  }
  render() {
    return html`<div class="list" part="base"><slot></slot></div>`;
  }
}
define("bk-timeline", BkTimeline);
export {
  BkTimeline
};
//# sourceMappingURL=bk-timeline.js.map
