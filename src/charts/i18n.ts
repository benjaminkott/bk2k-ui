/**
 * Built-in texts of the chart components. The keys (`chart*`, `stat*`) live in the global catalog
 * (src/i18n.ts), so registerTranslations() overrides them like any other text.
 */
import { translate, type MessageKey } from "../i18n.js";

export type ChartMessageKey = Extract<MessageKey, `chart${string}` | `stat${string}`>;

/** Translates a chart text for `locale`, filling {placeholders}. */
export function chartT(locale: string, key: ChartMessageKey, params: Record<string, string | number> = {}): string {
  return translate(locale, key, params);
}
