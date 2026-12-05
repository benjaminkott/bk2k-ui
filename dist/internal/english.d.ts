import { en } from "../i18n.js";
/**
 * The catalog that i18n.ts uses as the built-in English texts. The condition `bk-static` replaces this module with
 * english-static.ts: then an app loads English like any other language (`import "@bk2k/ui/i18n/en.js"`).
 * A function, not a value: i18n.ts calls it after `en` exists (the two modules import each other).
 */
export declare const builtInEnglish: () => typeof en | undefined;
//# sourceMappingURL=english.d.ts.map