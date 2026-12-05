/**
 * The cloak: the elements of the library stay hidden until their module defines them. A page that
 * links `tokens.css` before its scripts never shows them as plain text. The rule names only the tags
 * of the library, so other undefined elements keep their look.
 *
 * A page must never stay blank, so the cloak has two limits. Both need no CSS of the app:
 * - A timeout. After `--bk-cloak-timeout` (default 3s) an animation sets the elements visible again: a
 *   page whose scripts load slowly or fail shows its server HTML. The animation has no duration: it only
 *   ends the cloak. `--bk-cloak-timeout: 0s` switches the cloak off for a scope.
 * - An opt-out. `data-bk-cloak="off"` on an element (usually `<html>`) switches the cloak off for it and
 *   for all elements in it. An app that renders its own markup on a server (React, any framework
 *   without Declarative Shadow DOM) sets it, so the page shows that markup at once.
 *
 * Before its module runs, a `bk-table` is a block that is never wider than its container: the table of the server
 * scrolls in it and does not widen the page.
 *
 * The token stays undeclared: the rule reads it with a fallback, so a value on any ancestor applies.
 * `scripts/tokens-css.mjs` writes the rule into `dist/tokens.css`; `cloak` in `base.ts` brings it into
 * the shadow root of an app's own component.
 */
/** The tags of the library, one for each module in `src/components` (`src/base.test.ts` checks the list). */
export declare const cloakTags: readonly string[];
/** The rule of the cloak, in the layer `bk.tokens`, so the CSS of the app overrides it. */
export declare const cloakCss: string;
//# sourceMappingURL=cloak.d.ts.map