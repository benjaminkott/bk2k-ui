/**
 * Built-in texts of the chart components. The keys (`chart*`, `stat*`) live in the global catalog
 * (src/i18n.ts), so registerTranslations() overrides them like any other text.
 */
import { translate } from "../i18n.js";
/** Translates a chart text for `locale`, filling {placeholders}. */
export function chartT(locale, key, params = {}) {
    return translate(locale, key, params);
}
//# sourceMappingURL=i18n.js.map