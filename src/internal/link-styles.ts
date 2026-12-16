/**
 * The look of a text link, one source for `bk-link` and for a plain `<a href>`.
 *
 * A plain link has no shadow root: its rule is in `tokens.css` for the page (tokens.ts), and in `base` for the shadow
 * roots of an app (base.ts).
 */

/** The declarations of a link at rest. */
export const linkRest = `
  color: var(--bk-link-fg, var(--bk-accent-text));
  text-decoration: underline; text-decoration-color: var(--bk-link-underline, color-mix(in oklch, currentColor 35%, transparent));
  text-underline-offset: var(--bk-link-underline-offset, 0.15em);
  border-radius: var(--bk-link-radius, var(--bk-radius-sm)); outline: none;`;

/** The declarations of a link under the pointer. */
export const linkHover = "color: var(--bk-link-hover-fg, var(--bk-link-fg, var(--bk-accent-text))); text-decoration-color: currentColor;";

/** The declarations of a link with the keyboard focus. */
export const linkFocus = "outline: var(--bk-focus-ring); outline-offset: var(--bk-focus-offset);";

/**
 * The plain links that have a look of their own: the row link of `bk-table`, and the links that a component styles with
 * `::slotted(a)`. A rule of the page wins over each `::slotted` rule, so the selector must leave them out.
 */
const OWN = "[data-row-link], bk-breadcrumbs > a, bk-page-footer-column > a, bk-shell-sites > a";
const link = (state = "") => `:where(a[href]:not(${OWN})${state})`;

/** The rules for a plain `<a href>`. They have no specificity and are in a layer, so each rule of an app wins. */
export const plainLinkCss = `
@layer bk.components {
  ${link()} {${linkRest}
  }
  @media (hover: hover) { ${link(":hover")} { ${linkHover} } }
  ${link(":focus-visible")} { ${linkFocus} }
  @media (forced-colors: active) { ${link()} { color: LinkText; } ${link(":focus-visible")} { outline-color: Highlight; } }
}
`;
