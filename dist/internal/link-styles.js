const linkRest = `
  color: var(--bk-link-fg, var(--bk-accent-text));
  text-decoration: underline; text-decoration-color: var(--bk-link-underline, color-mix(in oklch, currentColor 35%, transparent));
  text-underline-offset: var(--bk-link-underline-offset, 0.15em);
  border-radius: var(--bk-link-radius, var(--bk-radius-sm)); outline: none;`;
const linkHover = "color: var(--bk-link-hover-fg, var(--bk-link-fg, var(--bk-accent-text))); text-decoration-color: currentColor;";
const linkFocus = "outline: var(--bk-focus-ring); outline-offset: var(--bk-focus-offset);";
const OWN = "[data-row-link], bk-breadcrumbs > a, bk-page-footer-column > a, bk-shell-sites > a";
const link = (state = "") => `:where(a[href]:not(${OWN})${state})`;
const plainLinkCss = `
@layer bk.components {
  ${link()} {${linkRest}
  }
  @media (hover: hover) { ${link(":hover")} { ${linkHover} } }
  ${link(":focus-visible")} { ${linkFocus} }
  @media (forced-colors: active) { ${link()} { color: LinkText; } ${link(":focus-visible")} { outline-color: Highlight; } }
}
`;
export {
  linkFocus,
  linkHover,
  linkRest,
  plainLinkCss
};
//# sourceMappingURL=link-styles.js.map
