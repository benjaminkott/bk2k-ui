/**
 * The look of a text link, one source for `bk-link` and for a plain `<a href>`.
 *
 * A plain link has no shadow root: its rule is in `tokens.css` for the page (tokens.ts), and in `base` for the shadow
 * roots of an app (base.ts).
 */
/** The declarations of a link at rest. */
export declare const linkRest = "\n  color: var(--bk-link-fg, var(--bk-accent-text));\n  text-decoration: underline; text-decoration-color: var(--bk-link-underline, color-mix(in oklch, currentColor 35%, transparent));\n  text-underline-offset: var(--bk-link-underline-offset, 0.15em);\n  border-radius: var(--bk-link-radius, var(--bk-radius-sm)); outline: none;";
/** The declarations of a link under the pointer. */
export declare const linkHover = "color: var(--bk-link-hover-fg, var(--bk-link-fg, var(--bk-accent-text))); text-decoration-color: currentColor;";
/** The declarations of a link with the keyboard focus. */
export declare const linkFocus = "outline: var(--bk-focus-ring); outline-offset: var(--bk-focus-offset);";
/** The rules for a plain `<a href>`. They have no specificity and are in a layer, so each rule of an app wins. */
export declare const plainLinkCss: string;
//# sourceMappingURL=link-styles.d.ts.map