/**
 * The English texts of the components, as a module of its own. An app needs it only in a bundle with the condition
 * `bk-static` (USAGE.md, "A bundle without code splitting"): there English is not built in. Elsewhere it changes nothing.
 *
 *     import "@bk2k/ui/i18n/en.js";
 *
 * Import it before `registerTranslations("en", …)`: it registers every English text again.
 */
import { en, registerTranslations } from "../i18n.js";

registerTranslations("en", en);
