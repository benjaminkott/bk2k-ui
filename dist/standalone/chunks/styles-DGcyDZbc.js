import { f as e, p as t } from "./define-DuHOzgPA.js";
// dist/internal/styles.js
var n = e`
  :host { box-sizing: border-box; font-family: var(--bk-font); }
  :host([hidden]), [hidden] { display: none !important; }
  *, *::before, *::after { box-sizing: inherit; }
  :host, * { scrollbar-width: var(--bk-scrollbar-width, thin); }
`, r = e`
  .focusable:focus-visible { outline: var(--bk-focus-ring); outline-offset: var(--bk-focus-offset); }
`, i = e`
  .footer ::slotted(div), .footer ::slotted(p), .footer ::slotted(bk-stack), .footer ::slotted(bk-bar) { flex: 1 1 100%; min-width: 0; }
`, a = e`
  position: absolute; inset-block-start: 0; inset-inline-start: 0;
  width: 1px; height: 1px; margin: -1px; padding: 0; border: 0;
  overflow: hidden; clip-path: inset(50%); white-space: nowrap;
`, o = e`
  position: static; inset: auto; width: auto; height: auto; margin: 0;
  overflow: visible; clip-path: none; white-space: inherit;
`, s = e`
  .sr-only { ${a} }
`, c = e`
  ${s}
  .field { display: grid; grid-template-columns: minmax(0, 1fr); gap: var(--bk-field-gap, var(--bk-space-1)); min-width: 0; } /* long values ellipsize instead of widening the field */
  .label {
    font-size: var(--bk-field-label-size, var(--bk-label-size, var(--bk-type-small)));
    font-weight: var(--bk-field-label-weight, var(--bk-label-weight, var(--bk-weight-medium)));
    text-transform: var(--bk-label-transform, none); letter-spacing: var(--bk-label-tracking, normal);
    color: var(--bk-field-label-color, var(--bk-label-color, var(--bk-text)));
  }
  .req { color: var(--bk-field-required-color, var(--bk-danger-text)); margin-inline-start: var(--bk-space-0); }
  .opt { color: var(--bk-field-optional-color, var(--bk-text-muted)); font-weight: var(--bk-weight-regular); text-transform: none; letter-spacing: normal; }
  .hint { font-size: var(--bk-text-xs); color: var(--bk-field-hint-color, var(--bk-text-muted)); }
  .error { font-size: var(--bk-text-xs); color: var(--bk-field-error-color, var(--bk-danger-text)); }
  .foot { display: flex; align-items: baseline; justify-content: flex-end; gap: var(--bk-space-inline); }
  .foot > :not(.foot-end) { flex: 1; min-width: 0; }
  .foot-end { flex: none; font-size: var(--bk-text-xs); color: var(--bk-field-hint-color, var(--bk-text-muted)); }
`, l = e`
  .box {
    display: flex; align-items: center; gap: var(--bk-field-gap-inline, var(--bk-space-inline));
    min-height: var(--bk-field-height-md, var(--bk-control-md));
    padding-inline: var(--bk-field-padding-md, var(--bk-space-3));
    background: var(--bk-field-bg, var(--bk-field-surface)); color: var(--bk-field-fg, var(--bk-text));
    border: var(--bk-field-border-width, var(--bk-border-width)) solid var(--bk-field-border, var(--bk-line-mid));
    border-radius: var(--bk-field-radius, var(--bk-radius-control, var(--bk-radius-md)));
    box-shadow: var(--bk-field-shadow, var(--bk-shadow-control));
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
    padding-inline: var(--bk-field-padding-sm, var(--bk-space-2)); font-size: var(--bk-type-small);
  }
  :host([size="lg"]) .box {
    min-height: var(--bk-field-height-lg, var(--bk-control-lg));
    padding-inline: var(--bk-field-padding-lg, var(--bk-space-4)); font-size: var(--bk-type-lead);
  }
  .box.has-error { border-color: var(--bk-danger-solid); }
  :host([disabled]) .box { opacity: var(--bk-disabled-opacity); cursor: not-allowed; background: var(--bk-field-disabled-bg, var(--bk-layer-sunken-bg)); }
  ::slotted([slot="start"]), ::slotted([slot="end"]) { flex: none; color: var(--bk-text-muted); }
  ::placeholder { color: var(--bk-field-placeholder, var(--bk-text-faint)); opacity: 1; }
`, u = e`
  .count {
    display: inline-grid; place-items: center; min-width: var(--bk-count-size); height: var(--bk-count-size); padding: 0 var(--bk-count-padding); flex: none;
    border-radius: var(--bk-radius-full); font-size: var(--bk-text-2xs); font-weight: var(--bk-weight-semibold);
    font-variant-numeric: tabular-nums; line-height: 1;
    background: var(--bk-count-bg); color: var(--bk-count-fg);
  }
  .count.selected, [aria-selected="true"] .count, [aria-current="page"] .count {
    background: var(--bk-count-selected-bg); color: var(--bk-count-selected-fg);
  }
`, d = e`
  :host { --_icon: var(--bk-control-icon-md); }
  :host([size="sm"]) { --_icon: var(--bk-control-icon-sm); }
  :host([size="lg"]) { --_icon: var(--bk-control-icon-lg); }
`, f = e`
  .interactive { cursor: pointer; -webkit-tap-highlight-color: transparent; transition: background-color var(--bk-duration-fast), color var(--bk-duration-fast), border-color var(--bk-duration-fast); }
  @media (hover: hover) { .interactive:hover:not([aria-disabled="true"]):not(:disabled) { background-color: var(--_hover, var(--bk-hover)); } }
  .interactive:active:not([aria-disabled="true"]):not(:disabled) { background-color: var(--_pressed, var(--bk-pressed)); }
  .interactive:focus { outline: none; }
  .interactive:focus-visible { outline: var(--bk-focus-ring); outline-offset: var(--_focus-offset, var(--bk-focus-offset)); }
  .interactive:disabled, .interactive[aria-disabled="true"] { opacity: var(--bk-disabled-opacity); cursor: not-allowed; }
`, p = e`
  [popover] {
    --_shift: 0 calc(-1 * var(--bk-space-1));
    opacity: 0; translate: var(--_shift);
    transition: opacity var(--bk-duration-fast) var(--bk-ease), translate var(--bk-duration-fast) var(--bk-ease),
      overlay var(--bk-duration-fast) allow-discrete, display var(--bk-duration-fast) allow-discrete;
  }
  [popover][data-side="top"] { --_shift: 0 var(--bk-space-1); }
  [popover][data-side="left"] { --_shift: var(--bk-space-1) 0; }
  [popover][data-side="right"] { --_shift: calc(-1 * var(--bk-space-1)) 0; }
  [popover]:popover-open { opacity: 1; translate: 0 0; }
  @starting-style { [popover]:popover-open { opacity: 0; translate: var(--_shift); } }
  @media (prefers-reduced-motion: reduce) { [popover], [popover]:popover-open { translate: none; } }
`, m = e`
  [popover] {
    box-sizing: border-box; margin: 0; padding: var(--_popup-padding, var(--bk-space-1));
    max-width: min(var(--_popup-max-width, 100vw), calc(100vw - 2 * var(--bk-space-2)));
    max-height: min(var(--_popup-max-height, 100dvh), calc(100dvh - 2 * var(--bk-space-2)));
    overflow: auto; overscroll-behavior: contain;
    background: var(--_popup-bg, var(--bk-layer-overlay-bg)); color: var(--_popup-fg, var(--bk-text));
    border: var(--bk-border-width) solid var(--_popup-border, var(--bk-layer-overlay-border));
    border-radius: var(--_popup-radius, var(--bk-radius-md));
    box-shadow: var(--_popup-shadow, var(--bk-layer-overlay-shadow)); font-family: var(--bk-font);
  }
  @media (forced-colors: active) { [popover] { border-color: CanvasText; } }
`, h = e`
  .group-label {
    padding: var(--_group-label-padding, var(--bk-space-2) var(--bk-row-pad-inline) var(--bk-space-1));
    font-size: var(--_group-label-size, var(--bk-group-label-size, var(--bk-text-xs)));
    font-weight: var(--_group-label-weight, var(--bk-group-label-weight, var(--bk-label-weight, var(--bk-weight-medium))));
    text-transform: var(--bk-group-label-transform, var(--bk-label-transform, none));
    letter-spacing: var(--bk-group-label-tracking, var(--bk-label-tracking, normal));
    color: var(--_group-label-color, var(--bk-group-label-color, var(--bk-text-muted)));
    line-height: var(--bk-leading-tight); user-select: none;
  }
`;
function g(e) {
	let n = (t, n) => `@container (max-width: ${t}px) { ${e(`:host(:is(${n.map((e) => `[collapse="${e}"]`).join(", ")}))`)} }`;
	return t([
		n(480, ["sm"]),
		n(640, ["", "md"]),
		n(960, ["lg"])
	].join("\n"));
}
var _ = "position: absolute; inset-block-start: 0; inset-inline-start: 0; width: 1px; height: 1px; margin: -1px; padding: 0; border: 0; overflow: hidden; clip-path: inset(50%); white-space: nowrap;";
export { u as a, i as c, p as d, m as f, _ as g, o as h, d as i, h as l, a as m, g as n, c as o, s as p, l as r, r as s, n as t, f as u };
