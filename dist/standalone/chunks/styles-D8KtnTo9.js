import { m as e, p as t } from "./define-D5nfJz_H.js";
// dist/internal/styles.js
var n = t`
  color: var(--bk-text-heading, inherit);
  font-family: var(--bk-font-heading, inherit); font-style: var(--bk-style-heading, normal);
  text-transform: var(--bk-transform-heading, none); font-feature-settings: var(--bk-features-heading, normal);
`, r = t`
  color: var(--bk-text-heading, inherit);
  font-family: var(--bk-font-display, var(--bk-font-heading, inherit)); font-style: var(--bk-style-display, var(--bk-style-heading, normal));
  text-transform: var(--bk-transform-display, var(--bk-transform-heading, none));
  font-feature-settings: var(--bk-features-display, var(--bk-features-heading, normal));
`, i = t`
  :host { box-sizing: border-box; font-family: var(--bk-font); }
  :host([hidden]), [hidden] { display: none !important; }
  *, *::before, *::after { box-sizing: inherit; }
  :host, * { scrollbar-width: var(--bk-scrollbar-width, thin); }
  /* A popover opens in the top layer but inherits from where its trigger stands (a cell with
     text-align: end, an uppercase label, a bold heading). Its text starts fresh; the component's
     own rules still win (zero specificity). */
  :where([popover]), :host(:where([popover])) {
    text-align: start; text-indent: 0; text-transform: none; letter-spacing: normal; word-spacing: normal;
    white-space: normal; font-style: normal; font-weight: var(--bk-weight-regular);
  }
`, a = e("\n  .bk-grip {\n    position: absolute; top: 50%; left: 50%; translate: -50% -50%; z-index: 1; pointer-events: none;\n    inline-size: var(--bk-space-1-5); block-size: var(--bk-space-6); border-radius: var(--bk-radius-full);\n    background: var(--_bk-grip-color, var(--bk-accent-solid)); opacity: 0;\n  }\n  [aria-orientation=\"horizontal\"] > .bk-grip { inline-size: var(--bk-space-6); block-size: var(--bk-space-1-5); }\n  :focus-visible > .bk-grip { opacity: 1; outline: var(--bk-focus-ring); outline-offset: var(--bk-focus-offset); }\n  @media (forced-colors: active) { .bk-grip { background: Highlight; } }\n"), o = t`${a}`, s = t`
  .focusable:focus-visible { outline: var(--bk-focus-ring); outline-offset: var(--bk-focus-offset); }
`, c = t`
  .footer ::slotted(div), .footer ::slotted(p), .footer ::slotted(bk-stack), .footer ::slotted(bk-bar) { flex: 1 1 100%; min-width: 0; }
`, l = t`
  position: absolute; inset-block-start: 0; inset-inline-start: 0;
  width: 1px; height: 1px; margin: -1px; padding: 0; border: 0;
  overflow: hidden; clip-path: inset(50%); white-space: nowrap;
`, u = t`
  position: static; inset: auto; width: auto; height: auto; margin: 0;
  overflow: visible; clip-path: none; white-space: inherit;
`, d = t`
  .sr-only { ${l} }
`, f = t`
  ${d}
  .field { display: grid; grid-template-columns: minmax(0, 1fr); gap: var(--bk-field-gap, var(--bk-space-1)); min-width: 0; } /* long values ellipsize instead of widening the field */
  .label {
    font-size: var(--bk-field-label-size, var(--bk-label-size, var(--bk-type-small)));
    font-weight: var(--bk-field-label-weight, var(--bk-label-weight, var(--bk-weight-medium)));
    font-family: var(--bk-font-label, inherit);
    text-transform: var(--bk-label-transform, none); letter-spacing: var(--bk-label-tracking, normal);
    color: var(--bk-field-label-color, var(--bk-label-color, var(--bk-text)));
  }
  /* The label and the label-end slot (a bk-popover-help) share one row. The slotted control reaches over the line above
     and below instead of making the row taller, so a field with help lines up with one without. */
  .label-row { display: flex; align-items: center; gap: var(--bk-space-1); min-width: 0; }
  .label-row ::slotted(*) { margin-block: min(0px, calc((1lh - var(--bk-control-sm)) / 2)); }
  .req { color: var(--bk-field-required-color, var(--bk-danger-text)); margin-inline-start: var(--bk-space-0); }
  .opt { color: var(--bk-field-optional-color, var(--bk-text-muted)); font-weight: var(--bk-weight-regular); text-transform: none; letter-spacing: normal; }
  .hint { font-size: var(--bk-text-xs); color: var(--bk-field-hint-color, var(--bk-text-muted)); }
  .error { font-size: var(--bk-text-xs); color: var(--bk-field-error-color, var(--bk-danger-text)); }
  .foot { display: flex; align-items: baseline; justify-content: flex-end; gap: var(--bk-space-inline); }
  .foot > :not(.foot-end) { flex: 1; min-width: 0; }
  .foot-end { flex: none; font-size: var(--bk-text-xs); color: var(--bk-field-hint-color, var(--bk-text-muted)); }
`, p = t`
  .box {
    display: flex; align-items: center; gap: var(--bk-field-gap-inline, var(--bk-space-inline));
    min-height: var(--bk-field-height-md, var(--bk-control-md));
    padding-inline: var(--bk-field-padding-md, var(--bk-space-3));
    background: var(--bk-field-bg, var(--bk-field-surface)); color: var(--bk-field-fg, var(--bk-text));
    border: var(--bk-field-border-width, var(--bk-border-width)) solid var(--bk-field-border, var(--bk-line-strong));
    border-radius: var(--bk-field-radius, var(--bk-radius-control, var(--bk-radius-md)));
    box-shadow: var(--bk-field-shadow, var(--bk-shadow-control));
    font-size: max(1em, var(--bk-field-font-min, 0px)); /* on touch: at least 16px, or iOS zooms in on focus */
    transition: border-color var(--bk-duration-fast), box-shadow var(--bk-duration-fast);
  }
  @media (hover: hover) { :host(:not([disabled])) .box:hover:not(:focus-within) { border-color: var(--bk-field-border-hover, var(--bk-line-hover)); } }
  /* A field shows focus on any focus, since you type into it: a strong border and a soft halo around it. */
  .box:focus-within, .box:focus-visible {
    outline: none;
    border-color: var(--bk-field-border-focus, var(--bk-focus-color, var(--bk-accent-ring)));
    box-shadow: var(--bk-field-focus-ring, var(--bk-ring-focus)), var(--bk-field-shadow, var(--bk-shadow-control));
  }
  @media (forced-colors: active) { .box:focus-within, .box:focus-visible { outline: 2px solid Highlight; outline-offset: 1px; } }
  :host([size="sm"]) .box {
    min-height: var(--bk-field-height-sm, var(--bk-control-sm));
    padding-inline: var(--bk-field-padding-sm, var(--bk-space-2)); font-size: max(var(--bk-type-small), var(--bk-field-font-min, 0px));
  }
  :host([size="lg"]) .box {
    min-height: var(--bk-field-height-lg, var(--bk-control-lg));
    padding-inline: var(--bk-field-padding-lg, var(--bk-space-4)); font-size: max(var(--bk-type-lead), var(--bk-field-font-min, 0px));
  }
  .box.has-error { border-color: var(--bk-danger-solid); }
  :host([disabled]) .box { opacity: var(--bk-disabled-opacity); cursor: not-allowed; background: var(--bk-field-disabled-bg, var(--bk-layer-sunken-bg)); }
  ::slotted([slot="start"]), ::slotted([slot="end"]) { flex: none; color: var(--bk-text-muted); }
  ::placeholder { color: var(--bk-field-placeholder, var(--bk-text-faint)); opacity: 1; }
`, m = t`
  .count {
    display: inline-grid; place-items: center; min-width: var(--bk-count-size); height: var(--bk-count-size); padding: 0 var(--bk-count-padding); flex: none;
    border-radius: var(--bk-radius-full); font-size: var(--bk-text-2xs); font-weight: var(--bk-weight-semibold);
    font-variant-numeric: tabular-nums; line-height: 1;
    background: var(--bk-count-bg); color: var(--bk-count-fg);
  }
  .count.selected, [aria-selected="true"] .count, [aria-current="page"] .count {
    background: var(--bk-count-selected-bg); color: var(--bk-count-selected-fg);
  }
`, h = t`
  :host { --_bk-control-icon: var(--bk-control-icon-md); }
  :host([size="sm"]) { --_bk-control-icon: var(--bk-control-icon-sm); }
  :host([size="lg"]) { --_bk-control-icon: var(--bk-control-icon-lg); }
`, g = t`
  .interactive { cursor: pointer; -webkit-tap-highlight-color: transparent; transition: background-color var(--bk-duration-fast), color var(--bk-duration-fast), border-color var(--bk-duration-fast); }
  @media (hover: hover) { .interactive:hover:not([aria-disabled="true"]):not(:disabled) { background-color: var(--_bk-interactive-hover, var(--bk-hover)); } }
  .interactive:active:not([aria-disabled="true"]):not(:disabled) { background-color: var(--_bk-interactive-pressed, var(--bk-pressed)); }
  .interactive:focus { outline: none; }
  .interactive:focus-visible { outline: var(--bk-focus-ring); outline-offset: var(--_bk-interactive-focus-offset, var(--bk-focus-offset)); }
  .interactive:disabled, .interactive[aria-disabled="true"] { opacity: var(--bk-disabled-opacity); cursor: not-allowed; }
`, _ = t`
  [popover] {
    --_bk-popup-shift: 0 calc(-1 * var(--bk-space-1));
    opacity: 0; translate: var(--_bk-popup-shift);
    transition: opacity var(--bk-duration-fast) var(--bk-ease), translate var(--bk-duration-fast) var(--bk-ease),
      overlay var(--bk-duration-fast) allow-discrete, display var(--bk-duration-fast) allow-discrete;
  }
  [popover][data-side="top"] { --_bk-popup-shift: 0 var(--bk-space-1); }
  [popover][data-side="left"] { --_bk-popup-shift: var(--bk-space-1) 0; }
  [popover][data-side="right"] { --_bk-popup-shift: calc(-1 * var(--bk-space-1)) 0; }
  [popover]:popover-open { opacity: 1; translate: 0 0; }
  @starting-style { [popover]:popover-open { opacity: 0; translate: var(--_bk-popup-shift); } }
  @media (prefers-reduced-motion: reduce) { [popover], [popover]:popover-open { translate: none; } }
`, v = t`
  [popover] {
    box-sizing: border-box; margin: 0; padding: var(--_bk-popup-padding, var(--bk-space-1));
    max-width: min(var(--_bk-popup-max-width, 100vw), calc(100vw - 2 * var(--bk-space-2)));
    max-height: min(var(--_bk-popup-max-height, 100dvh), calc(100dvh - 2 * var(--bk-space-2)));
    overflow: auto; overscroll-behavior: contain;
    background: var(--_bk-popup-bg, var(--bk-layer-overlay-bg)); color: var(--_bk-popup-fg, var(--bk-text));
    border: var(--bk-border-width) solid var(--_bk-popup-border, var(--bk-layer-overlay-border));
    border-radius: var(--_bk-popup-radius, var(--bk-radius-md));
    box-shadow: var(--_bk-popup-shadow, var(--bk-layer-overlay-shadow)); font-family: var(--bk-font);
  }
  @media (forced-colors: active) { [popover] { border-color: CanvasText; } }
`, y = t`
  .group-label {
    padding: var(--_bk-group-label-padding, var(--bk-space-2) var(--bk-row-pad-inline) var(--bk-space-1));
    font-size: var(--_bk-group-label-size, var(--bk-group-label-size, var(--bk-text-xs)));
    font-weight: var(--_bk-group-label-weight, var(--bk-group-label-weight, var(--bk-label-weight, var(--bk-weight-medium))));
    font-family: var(--bk-font-label, inherit);
    text-transform: var(--bk-group-label-transform, var(--bk-label-transform, none));
    letter-spacing: var(--bk-group-label-tracking, var(--bk-label-tracking, normal));
    color: var(--_bk-group-label-color, var(--bk-group-label-color, var(--bk-text-muted)));
    line-height: var(--bk-leading-tight); user-select: none;
  }
`;
function b(t) {
	let n = (e, n) => `@container (max-width: ${e}px) { ${t(`:host(:is(${n.map((e) => `[collapse="${e}"]`).join(", ")}))`)} }`;
	return e([
		n(480, ["sm"]),
		n(640, ["", "md"]),
		n(960, ["lg"])
	].join("\n"));
}
var x = "position: absolute; inset-block-start: 0; inset-inline-start: 0; width: 1px; height: 1px; margin: -1px; padding: 0; border: 0; overflow: hidden; clip-path: inset(50%); white-space: nowrap;", S = [
	1,
	2,
	3,
	4,
	5,
	6,
	7,
	8
], C = e(S.map((e) => `:host([hue="${e}"]) {
  --_bk-hue-solid: var(--bk-hue-${e}-solid); --_bk-hue-on: var(--bk-on-hue-${e});
  --_bk-hue-soft: var(--bk-hue-${e}-soft); --_bk-hue-text: var(--bk-hue-${e}-text);
}`).join("\n")), w = e(`:host(:is(${S.map((e) => `[hue="${e}"]`).join(", ")}))`);
export { x as S, _, m as a, l as b, s as c, a as d, y as f, g, C as h, h as i, c as l, w as m, b as n, r as o, n as p, p as r, f as s, i as t, o as u, v, u as x, d as y };
