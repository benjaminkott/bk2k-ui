import { css, unsafeCSS } from "lit";
const headingType = css`
  color: var(--bk-text-heading, inherit);
  font-family: var(--bk-font-heading, inherit); font-style: var(--bk-style-heading, normal);
  text-transform: var(--bk-transform-heading, none); font-feature-settings: var(--bk-features-heading, normal);
  /* A long word (a German compound) breaks with a hyphen in the language of the page. Short words never break. */
  hyphens: var(--bk-hyphens-heading, auto); hyphenate-limit-chars: 12 5 5;
`;
const displayType = css`
  color: var(--bk-text-heading, inherit);
  font-family: var(--bk-font-display, var(--bk-font-heading, inherit)); font-style: var(--bk-style-display, var(--bk-style-heading, normal));
  text-transform: var(--bk-transform-display, var(--bk-transform-heading, none));
  font-feature-settings: var(--bk-features-display, var(--bk-features-heading, normal));
  hyphens: var(--bk-hyphens-display, var(--bk-hyphens-heading, auto)); hyphenate-limit-chars: 12 5 5;
`;
const base = css`
  :host { box-sizing: border-box; font-family: var(--bk-font); }
  /* Like the browser: hidden="until-found" keeps the box (content-visibility: hidden), so find-in-page reaches it
     and a closing panel can animate. */
  :host([hidden]:not([hidden="until-found"])), [hidden]:not([hidden="until-found"]) { display: none !important; }
  /* Every box of the shadow tree is border-box, also when the CSS of an app makes the host content-box: a part with a
     size of 100% and a border then stays inside the host. */
  *, *::before, *::after { box-sizing: border-box; }
  :host, * { scrollbar-width: var(--bk-scrollbar-width, thin); }
  /* A popover opens in the top layer but inherits from where its trigger stands (a cell with
     text-align: end, an uppercase label, a bold heading). Its text starts fresh; the component's
     own rules still win (zero specificity). */
  :where([popover]), :host(:where([popover])) {
    text-align: start; text-indent: 0; text-transform: none; letter-spacing: normal; word-spacing: normal;
    white-space: normal; font-style: normal; font-weight: var(--bk-weight-regular);
  }
  /* The header of bk-shell-app can be the title bar of an app window. The window takes each click in a drag region, also
     on an element that is above it: an overlay takes its area out of the region. */
  :where([popover], dialog), :host(:where([popover])) { -webkit-app-region: no-drag; app-region: no-drag; }
`;
const containerContent = css`
  :host {
    text-align: start;
    --_bk-page-section-items: initial;
    --_bk-page-section-justify: initial;
  }
`;
const layoutItems = css`
  ::slotted(*) { min-inline-size: 0; }
  ::slotted(:is(h1, h2, h3, h4, h5, h6, p, blockquote, figure, pre, dl, ul, ol)) { margin-block: 0; }
`;
const gripRules = unsafeCSS(`
  .bk-grip {
    position: absolute; top: 50%; left: 50%; translate: -50% -50%; z-index: 1; pointer-events: none;
    inline-size: var(--bk-space-1-5); block-size: var(--bk-space-6); border-radius: var(--bk-radius-full);
    background: var(--_bk-grip-color, var(--bk-accent-solid)); opacity: 0;
  }
  [aria-orientation="horizontal"] > .bk-grip { inline-size: var(--bk-space-6); block-size: var(--bk-space-1-5); }
  :focus-visible > .bk-grip { opacity: 1; outline: var(--bk-focus-ring); outline-offset: var(--bk-focus-offset); }
  @media (forced-colors: active) { .bk-grip { background: Highlight; } }
`);
const grip = css`${gripRules}`;
const focusRing = css`
  .focusable:focus-visible { outline: var(--bk-focus-ring); outline-offset: var(--bk-focus-offset); }
`;
const footerRegion = css`
  .footer ::slotted(:is(div, section, article, aside, nav, form, h1, h2, h3, h4, h5, h6, p, blockquote, figure, pre, dl, ul, ol,
    bk-stack, bk-lines, bk-grid, bk-bar, bk-composer, bk-progress:not([variant="ring"]), bk-meter:not([variant="ring"]))) { flex: 1 1 100%; min-width: 0; }
  .footer ::slotted(:is(h1, h2, h3, h4, h5, h6, p, blockquote, figure, pre, dl, ul, ol)) { margin-block: 0; }
`;
const headingRule = css`
  :host {
    --_bk-heading-rule-pad: calc(var(--bk-heading-rule, 0px) + min(var(--bk-heading-rule, 0px) * 1000, var(--bk-heading-rule-gap, var(--bk-space-3))));
  }
  .heading {
    --_bk-heading-rule-w: var(--bk-heading-rule, 0px);
    --_bk-heading-rule-l: var(--bk-heading-rule-length, calc(2 * var(--bk-space-16)));
    --_bk-heading-rule-c: var(--bk-heading-rule-start, var(--bk-accent-solid));
    --_bk-heading-rule-e: var(--bk-heading-rule-end, var(--_bk-heading-rule-c));
    --_bk-heading-rule-m: var(--bk-heading-rule-mid, color-mix(in oklab, var(--_bk-heading-rule-c), var(--_bk-heading-rule-e)));
    --_bk-heading-rule-dash: var(--bk-heading-rule-dash, 100%);
    position: relative;
    padding-block-end: var(--_bk-heading-rule-pad);
    /* Below the rule the same room as above it: the text under the heading follows at the gap of the lines, so the
       heading adds the rest. A transparent border, because the rule stands on the edge of the padding and stays. */
    border-block-end: min(var(--bk-heading-rule, 0px) * 1000, max(0px, var(--bk-heading-rule-gap, var(--bk-space-3)) - var(--bk-space-lines))) solid transparent;
  }
  /* The track: a hairline across the heading, on the bottom edge of the rule. It is a pseudo-element, not a
     background of the heading: a heading with a background reads as a surface whose text touches its edge. */
  .heading::before {
    content: ""; position: absolute; inset-inline: 0; inset-block-end: 0;
    block-size: min(var(--_bk-heading-rule-w), var(--bk-border-width));
    background: var(--bk-heading-rule-track, transparent);
  }
  .heading::after {
    content: ""; position: absolute; inset-block-end: 0;
    inset-inline-start: 0;
    inline-size: var(--_bk-heading-rule-l); block-size: var(--_bk-heading-rule-w);
    background: linear-gradient(to right in oklab, var(--_bk-heading-rule-c), var(--_bk-heading-rule-m), var(--_bk-heading-rule-e));
    mask: repeating-linear-gradient(to right, #000 0 var(--_bk-heading-rule-dash), transparent 0 calc(2 * var(--_bk-heading-rule-dash)));
  }
  :host(:dir(rtl)) .heading::after {
    background: linear-gradient(to left in oklab, var(--_bk-heading-rule-c), var(--_bk-heading-rule-m), var(--_bk-heading-rule-e));
    mask: repeating-linear-gradient(to left, #000 0 var(--_bk-heading-rule-dash), transparent 0 calc(2 * var(--_bk-heading-rule-dash)));
  }
  /* Centred: the rule fades from the centre to both ends, and the dashes start at the centre.
     A component that selects its alignment itself (bk-page-hero) marks a centred heading with the class centred. */
  :host([align="center"]) .heading::after, .centred .heading::after {
    inset-inline-start: round(calc((100% - var(--_bk-heading-rule-l)) / 2), 1px);
    background: linear-gradient(to right, var(--_bk-heading-rule-e), var(--_bk-heading-rule-c), var(--_bk-heading-rule-e));
    mask: repeating-linear-gradient(to right, #000 0 var(--_bk-heading-rule-dash), transparent 0 calc(2 * var(--_bk-heading-rule-dash)));
    mask-position: calc(var(--_bk-heading-rule-l) / 2 - var(--_bk-heading-rule-dash) / 2) 0;
  }
  @media (forced-colors: active) { .heading::after { forced-color-adjust: none; background: CanvasText; } }
`;
const srOnlyRules = css`
  position: absolute; inset-block-start: 0; inset-inline-start: 0;
  width: 1px; height: 1px; margin: -1px; padding: 0; border: 0;
  overflow: hidden; clip-path: inset(50%); white-space: nowrap;
`;
const srOnlyShownRules = css`
  position: static; inset: auto; width: auto; height: auto; margin: 0;
  overflow: visible; clip-path: none; white-space: inherit;
`;
const containScroll = (selector) => css`
  @keyframes bk-contain-scroll { from, to { overscroll-behavior: contain; } }
  @supports (animation-timeline: scroll()) {
    ${unsafeCSS(selector)} { animation: bk-contain-scroll linear both; animation-timeline: scroll(self); }
  }
  @supports not (animation-timeline: scroll()) {
    ${unsafeCSS(selector)} { overscroll-behavior: contain; }
  }
`;
const srOnly = css`
  .sr-only { ${srOnlyRules} }
`;
const fieldStyles = css`
  ${srOnly}
  .field { display: grid; grid-template-columns: minmax(0, 1fr); gap: var(--bk-field-gap, var(--bk-space-1)); min-width: 0; } /* long values ellipsize instead of widening the field */
  /* A field grid shares the label, box and message tracks through the host's subgrid. Outside one,
     the host has no row template and the field keeps its intrinsic rows. */
  .field-root { display: var(--_bk-field-root-display, block); grid-template-rows: subgrid; grid-row: 1 / -1; row-gap: 0; min-width: 0; }
  .field { grid-template-rows: var(--_bk-field-grid-template, none); grid-row: var(--_bk-field-grid-span, auto); row-gap: var(--_bk-field-grid-gap, var(--bk-field-gap, var(--bk-space-1))); }
  .field > .label-row { grid-row: 1; align-self: var(--_bk-field-label-align, normal); padding-block-end: var(--_bk-field-label-pad, 0px); }
  .field > :not(.label-row, .hint, .error, .foot) { grid-row: var(--_bk-field-box-row, auto); align-self: var(--_bk-field-box-align, normal); }
  .field > :is(.hint, .error, .foot) { grid-row: var(--_bk-field-message-row, auto); padding-block-start: var(--_bk-field-message-pad, 0px); }
  /* An inner control (for example a picker inside a field) starts its own layout. */
  .field > * > * {
    --_bk-field-root-display: initial; --_bk-field-grid-template: initial; --_bk-field-grid-span: initial; --_bk-field-grid-gap: initial;
    --_bk-field-label-align: initial; --_bk-field-box-align: initial; --_bk-field-label-pad: initial; --_bk-field-message-pad: initial;
    --_bk-field-box-row: initial; --_bk-field-message-row: initial;
  }
  /* Label, hint and error set their own line, in whole pixels: an inherited 1.5 × 13px puts the control on half a pixel. */
  .label {
    font-size: var(--bk-field-label-size, var(--bk-label-size, var(--bk-type-small))); line-height: var(--bk-line-height-body);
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
  .hint { font-size: var(--bk-text-xs); line-height: var(--bk-line-height-body); color: var(--bk-field-hint-color, var(--bk-text-muted)); }
  .error { font-size: var(--bk-text-xs); line-height: var(--bk-line-height-body); color: var(--bk-field-error-color, var(--bk-danger-text)); }
  .foot { display: flex; align-items: baseline; justify-content: flex-end; gap: var(--bk-space-inline); }
  .foot > :not(.foot-end) { flex: 1; min-width: 0; }
  :host([label-position="start"]) .field {
    /* The control keeps at least half of a narrow field (a cell of a grid), and the label wraps first. */
    grid-template-columns: minmax(0, var(--bk-field-label-width, var(--bk-measure-min))) minmax(min(50%, var(--bk-measure-min)), 1fr);
    column-gap: var(--bk-field-label-gap, var(--bk-space-3));
  }
  :host([label-position="start"]) .field > * { align-self: start; }
  :host([label-position="start"]) .field > .label-row { grid-column: 1; grid-row: 1; align-items: start; }
  :host([label-position="start"]) .field > :not(.label-row) { grid-column: 2; }
  :host([label-position="start"]) .label {
    padding-block-start: max(0px, round(down, calc((var(--_bk-control-box-h, var(--bk-control-md)) - var(--bk-line-height-body)) / 2), 1px));
  }
  .foot-end { flex: none; font-size: var(--bk-text-xs); line-height: var(--bk-line-height-body); color: var(--bk-field-hint-color, var(--bk-text-muted)); }
`;
const fieldWidth = css`
  :host { inline-size: var(--bk-field-width,); max-inline-size: min(var(--bk-field-width,), 100%); }
  :host > * { --bk-field-width: initial; }
`;
const controlBox = css`
  :host {
    --_bk-control-box-h: var(--bk-field-height-md, var(--bk-control-md));
    --_bk-control-box-inset: var(--bk-field-button-inset, var(--bk-space-1));
  }
  :host([size="sm"]) {
    --_bk-control-box-h: var(--bk-field-height-sm, var(--bk-control-sm));
    --_bk-control-box-inset: var(--bk-field-button-inset, var(--bk-space-0));
  }
  :host([size="lg"]) {
    --_bk-control-box-h: var(--bk-field-height-lg, var(--bk-control-lg));
    --_bk-control-box-inset: var(--bk-field-button-inset, var(--bk-space-1-5));
  }
  .box {
    --_bk-control-box-bw: var(--bk-field-border-width, var(--bk-border-width));
    --_bk-control-box-button-size: calc(var(--_bk-control-box-h) - 2 * var(--_bk-control-box-bw) - 2 * var(--_bk-control-box-inset));
    --_bk-control-box-button-radius: max(0px, calc(var(--bk-field-radius, var(--bk-radius-control, var(--bk-radius-md))) - var(--_bk-control-box-bw) - var(--_bk-control-box-inset)));
  }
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
`;
const countBadge = css`
  .count {
    display: inline-grid; place-items: center; min-width: var(--bk-count-size); height: var(--bk-count-size); padding: 0 var(--bk-count-padding); flex: none;
    border-radius: var(--bk-radius-full); font-size: var(--bk-text-2xs); font-weight: var(--bk-weight-semibold);
    font-variant-numeric: tabular-nums; line-height: 1;
    background: var(--bk-count-bg); color: var(--bk-count-fg);
  }
  .count.selected, [aria-selected="true"] .count, [aria-current="page"] .count {
    background: var(--bk-count-selected-bg); color: var(--bk-count-selected-fg);
  }
`;
const controlIcon = css`
  :host { --_bk-control-icon: var(--bk-control-icon-md); }
  :host([size="sm"]) { --_bk-control-icon: var(--bk-control-icon-sm); }
  :host([size="lg"]) { --_bk-control-icon: var(--bk-control-icon-lg); }
`;
const interactive = css`
  .interactive { cursor: pointer; -webkit-tap-highlight-color: transparent; transition: background-color var(--bk-duration-fast), color var(--bk-duration-fast), border-color var(--bk-duration-fast); }
  @media (hover: hover) { .interactive:hover:not([aria-disabled="true"]):not(:disabled) { background-color: var(--_bk-interactive-hover, var(--bk-hover)); } }
  .interactive:active:not([aria-disabled="true"]):not(:disabled) { background-color: var(--_bk-interactive-pressed, var(--bk-pressed)); }
  .interactive.filled { background: var(--_bk-interactive-bg); }
  @media (hover: hover) {
    .interactive.filled:hover:not([aria-disabled="true"]):not(:disabled) {
      background-color: var(--_bk-interactive-bg);
      background-image: linear-gradient(var(--_bk-interactive-hover, var(--bk-hover)), var(--_bk-interactive-hover, var(--bk-hover)));
    }
  }
  .interactive.filled:active:not([aria-disabled="true"]):not(:disabled) {
    background-color: var(--_bk-interactive-bg);
    background-image: linear-gradient(var(--_bk-interactive-pressed, var(--bk-pressed)), var(--_bk-interactive-pressed, var(--bk-pressed)));
  }
  .interactive:focus { outline: none; }
  .interactive:focus-visible { outline: var(--bk-focus-ring); outline-offset: var(--_bk-interactive-focus-offset, var(--bk-focus-offset)); }
  .interactive:disabled, .interactive[aria-disabled="true"] { opacity: var(--bk-disabled-opacity); cursor: not-allowed; }
`;
const popupMotion = css`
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
`;
const popupSurface = css`
  [popover] {
    box-sizing: border-box; margin: 0; padding: var(--_bk-popup-padding, var(--bk-space-1));
    max-width: min(var(--_bk-popup-max-width, 100vw), calc(100vw - 2 * var(--bk-space-2)));
    max-height: min(var(--_bk-popup-max-height, 100dvh), calc(100dvh - 2 * var(--bk-space-2)));
    overflow: auto; overscroll-behavior: contain;
    background: var(--_bk-popup-bg, var(--bk-layer-overlay-bg)); color: var(--_bk-popup-fg, var(--bk-text));
    border: var(--bk-border-width) solid var(--_bk-popup-border, var(--bk-layer-overlay-border));
    border-radius: var(--_bk-popup-radius, var(--bk-radius-md));
    /* A popup of rows (menu, list of options, nav flyout) uses this radius: concentric with the rows, so the corners
       of a highlighted row and of the frame keep one distance. */
    --_bk-popup-row-radius: calc(var(--bk-row-radius) + var(--_bk-popup-padding, var(--bk-space-1)) + var(--bk-border-width));
    box-shadow: var(--_bk-popup-shadow, var(--bk-layer-overlay-shadow)); font-family: var(--bk-font);
    /* The rows of a popup do not take the start column of a card around it. */
    --_bk-card-start-size: initial; --_bk-card-start-gap: initial;
  }
  @media (forced-colors: active) { [popover] { border-color: CanvasText; } }
`;
const groupLabel = css`
  .group-label {
    padding: var(--_bk-group-label-padding, var(--bk-space-2) var(--bk-row-pad-inline) var(--bk-space-1));
    font-size: var(--_bk-group-label-size, var(--bk-group-label-size, var(--bk-text-xs)));
    font-weight: var(--_bk-group-label-weight, var(--bk-group-label-weight, var(--bk-label-weight, var(--bk-weight-medium))));
    font-family: var(--bk-font-label, inherit);
    text-transform: var(--bk-group-label-transform, var(--bk-label-transform, none));
    letter-spacing: var(--bk-group-label-tracking, var(--bk-label-tracking, normal));
    color: var(--_bk-group-label-color, var(--bk-group-label-color, var(--bk-text-muted)));
    line-height: var(--bk-line-height-tight); user-select: none;
  }
`;
function collapseRules(rules) {
  const at = (width, values) => `@container (max-width: ${width}px) { ${rules(`:host(:is(${values.map((v) => `[collapse="${v}"]`).join(", ")}))`)} }`;
  return unsafeCSS([at(480, ["sm"]), at(640, ["", "md"]), at(960, ["lg"])].join("\n"));
}
const visuallyHidden = "position: absolute; inset-block-start: 0; inset-inline-start: 0; width: 1px; height: 1px; margin: -1px; padding: 0; border: 0; overflow: hidden; clip-path: inset(50%); white-space: nowrap;";
const HUES = [1, 2, 3, 4, 5, 6, 7, 8];
const hueStyles = unsafeCSS(HUES.map((n) => `:host([hue="${n}"]) {
  --_bk-hue-solid: var(--bk-hue-${n}-solid); --_bk-hue-on: var(--bk-on-hue-${n});
  --_bk-hue-soft: var(--bk-hue-${n}-soft); --_bk-hue-text: var(--bk-hue-${n}-text);
}`).join("\n"));
const hueSelector = unsafeCSS(`:host(:is(${HUES.map((n) => `[hue="${n}"]`).join(", ")}))`);
export {
  base,
  collapseRules,
  containScroll,
  containerContent,
  controlBox,
  controlIcon,
  countBadge,
  displayType,
  fieldStyles,
  fieldWidth,
  focusRing,
  footerRegion,
  grip,
  gripRules,
  groupLabel,
  headingRule,
  headingType,
  hueSelector,
  hueStyles,
  interactive,
  layoutItems,
  popupMotion,
  popupSurface,
  srOnly,
  srOnlyRules,
  srOnlyShownRules,
  visuallyHidden
};
//# sourceMappingURL=styles.js.map
