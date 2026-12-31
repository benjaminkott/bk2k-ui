import { css, nothing } from "lit";
import { BkElement } from "../internal/element.js";
import { define } from "../internal/define.js";
class BkChartMark extends BkElement {
  static properties = {
    axis: { reflect: true, useDefault: true },
    value: {},
    from: {},
    to: {},
    label: {},
    short: {},
    active: { type: Boolean, reflect: true },
    tone: { reflect: true, useDefault: true }
  };
  constructor() {
    super();
    this.axis = "value";
    this.tone = "neutral";
    this.active = false;
  }
  static styles = css`:host { display: none; }`;
  chart;
  updated() {
    this.notify();
  }
  connectedCallback() {
    super.connectedCallback();
    this.notify();
  }
  disconnectedCallback() {
    super.disconnectedCallback();
    this.chart?.requestUpdate?.();
    this.chart = void 0;
  }
  /** The chart draws the marks. This method tells it to render again. */
  notify() {
    this.chart = this.parentElement ?? void 0;
    this.chart?.requestUpdate?.();
  }
  render() {
    return nothing;
  }
}
define("bk-chart-mark", BkChartMark);
export {
  BkChartMark
};
//# sourceMappingURL=bk-chart-mark.js.map
