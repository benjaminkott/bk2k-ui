/**
 * Built-in texts of the chart components. The keys (`chart*`, `stat*`) live in the global catalog
 * (src/i18n.ts), so registerTranslations() overrides them like any other text.
 */
import { translate, type MessageKey } from "../i18n.js";
// texts: the texts that this module uses (scripts/text-parts.mjs, `make texts`)
import "#bk/i18n/parts/en/charts/i18n.js";
import "#bk/i18n/parts/de/charts/i18n.js";
import "#bk/i18n/parts/load/charts/i18n.js";
// end of texts

export type ChartMessageKey = Extract<MessageKey, `chart${string}` | `stat${string}`>;

/** Translates a chart text for `locale`, filling {placeholders}. */
export function chartT(locale: string, key: ChartMessageKey, params: Record<string, string | number> = {}): string {
  return translate(locale, key, params);
}
