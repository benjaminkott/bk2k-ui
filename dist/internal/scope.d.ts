/**
 * Makes a component's host a scope root, like `data-bk-scope` on a light-DOM element: base colours
 * and knobs set on the host (inline, for example with applyPalette) re-derive every token inside its shadow
 * tree. Document styles can't reach into a shadow root, so a host there needs this. One shared
 * stylesheet.
 */
export declare const scopeRoot: import("lit").CSSResult;
//# sourceMappingURL=scope.d.ts.map