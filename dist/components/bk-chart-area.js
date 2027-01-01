import { define } from "../internal/define.js";
import { BkChartLine } from "./bk-chart-line.js";
class BkChartArea extends BkChartLine {
  static properties = {
    ...BkChartLine.properties,
    variant: { reflect: true, useDefault: true }
  };
  get defaultVariant() {
    return "stacked";
  }
  get filled() {
    return true;
  }
  get stackMode() {
    return this.variant === "percent" ? "percent" : "stacked";
  }
}
define("bk-chart-area", BkChartArea);
export {
  BkChartArea
};
//# sourceMappingURL=bk-chart-area.js.map
