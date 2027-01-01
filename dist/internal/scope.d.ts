/**
 * Makes a component's host a scope root, like `data-bk-scope` on a light-DOM element: base colours
 * and knobs set on the host (inline, for example with applyPalette) re-derive every token inside its shadow
 * tree. Document styles can't reach into a shadow root, so a host there needs this. One shared
 * stylesheet.
 */
export declare const scopeRoot: import("lit").CSSResult;
/**
 * Makes the elements of a shadow tree that the selector matches the base of a new level. An overlay uses it on the
 * elements that contain its slots, with a higher `--bk-level` there: the content steps up from the colour of the
 * overlay. Only the tokens that depend on the level derive again (surfaces, lines, muted text, layers). All other
 * tokens and the knobs inherit, also a value that the app sets above the overlay.
 */
export declare function levelScope(selector: string): import("lit").CSSResult;
//# sourceMappingURL=scope.d.ts.map