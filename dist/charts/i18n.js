import { translate } from "../i18n.js";
import "#bk/i18n/parts/en/charts/i18n.js";
import "#bk/i18n/parts/de/charts/i18n.js";
import "#bk/i18n/parts/load/charts/i18n.js";
function chartT(locale, key, params = {}) {
  return translate(locale, key, params);
}
export {
  chartT
};
//# sourceMappingURL=i18n.js.map
