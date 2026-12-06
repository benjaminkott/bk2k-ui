/**
 * All English texts of the components. Each element loads the English texts that it uses, so an app needs this module
 * only in two cases: a bundle with the condition `bk-static` (USAGE.md, "A bundle without code splitting"), and an app
 * control that renders texts of the library with `LocalizeController`.
 *
 *     import "@bk2k/ui/i18n/en.js";
 *
 * Import it before `registerTranslations("en", …)`: it registers every English text again.
 */
import { en, registerTranslations } from "../i18n.js";

registerTranslations("en", en);
