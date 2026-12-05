/**
 * @deprecated Deprecated in this release, removed in the next. The tone of an app is the voice of the app. Import
 * `@bk2k/ui/i18n/de.js` and override the texts of your tone with `registerTranslations("de", {...})`.
 * USAGE.md lists the keys that address the user.
 *
 * The German texts in the informal form ("du"), for an app that addresses its users with "du". Import this module
 * instead of `de.js`; it registers the same locale "de":
 *
 *     import "@bk2k/ui/i18n/de-du.js";
 *
 * Only the messages that address the user differ from `de.js`. `registerTranslations("de", …)` overrides single texts after it.
 */
import { type Messages } from "../i18n.js";
export declare const deDu: Messages;
//# sourceMappingURL=de-du.d.ts.map