import { css, unsafeCSS } from "lit";

/**
 * Type roles of a heading and of display text, as declarations (put them inside a rule: `${headingType}`).
 * The colour is --bk-text-heading (the ink of a palette, else the text colour); a colour after the fragment wins.
 * Each value is an optional knob that an app sets on any ancestor; unset knobs fall back (display, then heading).
 * Heading: --bk-font-heading, --bk-style-heading, --bk-transform-heading, --bk-features-heading.
 * Display: --bk-font-display, --bk-style-display, --bk-transform-display, --bk-features-display.
 * The weight stays in the component (its own token, then --bk-weight-display|heading, then its default).
 */
export const headingType = css`
  color: var(--bk-text-heading, inherit);
  font-family: var(--bk-font-heading, inherit); font-style: var(--bk-style-heading, normal);
  text-transform: var(--bk-transform-heading, none); font-feature-settings: var(--bk-features-heading, normal);
  /* A long word (a German compound) breaks with a hyphen in the language of the page. Short words never break. */
  hyphens: var(--bk-hyphens-heading, auto); hyphenate-limit-chars: 12 5 5;
`;
export const displayType = css`
  color: var(--bk-text-heading, inherit);
  font-family: var(--bk-font-display, var(--bk-font-heading, inherit)); font-style: var(--bk-style-display, var(--bk-style-heading, normal));
  text-transform: var(--bk-transform-display, var(--bk-transform-heading, none));
  font-feature-settings: var(--bk-features-display, var(--bk-features-heading, normal));
  hyphens: var(--bk-hyphens-display, var(--bk-hyphens-heading, auto)); hyphenate-limit-chars: 12 5 5;
`;

/** Box-sizing, font inheritance and the [hidden] contract every component shares. */
export const base = css`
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

/** A surface starts its own content alignment, independent of the band around it. */
export const containerContent = css`
  :host {
    text-align: start;
    --_bk-page-section-items: initial;
    --_bk-page-section-justify: initial;
  }
`;

/** Layout owns the distance between its direct items, including native headings and paragraphs. */
export const layoutItems = css`
  ::slotted(*) { min-inline-size: 0; }
  ::slotted(:is(h1, h2, h3, h4, h5, h6, p, blockquote, figure, pre, dl, ul, ol)) { margin-block: 0; }
`;

/**
 * The grip of a divider (a `role="separator"` that resizes, positioned): put
 * `<span class="bk-grip" aria-hidden="true"></span>` in it. Keyboard focus shows the grip in the
 * middle of the line with the focus ring around it; a ring around the thin line itself reads as
 * three lines. The component sets the colour of its active line with `--_bk-grip-color`.
 */
export const gripRules = unsafeCSS(`
  .bk-grip {
    position: absolute; top: 50%; left: 50%; translate: -50% -50%; z-index: 1; pointer-events: none;
    inline-size: var(--bk-space-1-5); block-size: var(--bk-space-6); border-radius: var(--bk-radius-full);
    background: var(--_bk-grip-color, var(--bk-accent-solid)); opacity: 0;
  }
  [aria-orientation="horizontal"] > .bk-grip { inline-size: var(--bk-space-6); block-size: var(--bk-space-1-5); }
  :focus-visible > .bk-grip { opacity: 1; outline: var(--bk-focus-ring); outline-offset: var(--bk-focus-offset); }
  @media (forced-colors: active) { .bk-grip { background: Highlight; } }
`);
export const grip = css`${gripRules}`;

/** Shared focus ring: apply to the element that actually takes focus. */
export const focusRing = css`
  .focusable:focus-visible { outline: var(--bk-focus-ring); outline-offset: var(--bk-focus-offset); }
`;

/**
 * A `footer` region (class="footer"): native block content, block layout components and the bars
 * `bk-progress` and `bk-meter` (not their ring) fill the row and lay themselves out. Native text has no browser block margins: the region supplies the spacing.
 * Everything else stays an action at the end.
 */
export const footerRegion = css`
  .footer ::slotted(:is(div, section, article, aside, nav, form, h1, h2, h3, h4, h5, h6, p, blockquote, figure, pre, dl, ul, ol,
    bk-stack, bk-lines, bk-grid, bk-bar, bk-composer, bk-progress:not([variant="ring"]), bk-meter:not([variant="ring"]))) { flex: 1 1 100%; min-width: 0; }
  .footer ::slotted(:is(h1, h2, h3, h4, h5, h6, p, blockquote, figure, pre, dl, ul, ol)) { margin-block: 0; }
`;

/**
 * The rule under the heading of a page band (`.heading`): the knob `--bk-heading-rule` sets its
 * thickness (default 0: no rule, no space). `--bk-heading-rule-length` sets its length.
 * `--bk-heading-rule-start` and `--bk-heading-rule-end` set its colours from the start to the end (a fade:
 * `end` transparent). `--bk-heading-rule-mid` sets the colour in the middle (a fade to both ends: `start` and `end`
 * transparent). Under a centred heading the rule fades from the centre to both ends.
 * `--bk-heading-rule-dash` cuts the rule into dashes of that length (the thickness gives square dots).
 * `--bk-heading-rule-track` draws a hairline in that colour across the heading, under the rule.
 * A component with a centred heading has `align="center"` on its host.
 * `--_bk-heading-rule-pad` is the space that the rule takes under the heading (0 without a rule).
 */
export const headingRule = css`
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

/**
 * The declarations that hide a box from sight and keep it for screen readers. Pinned to the start
 * of its containing block: at its own place an absolute box can reach past the end of a scroll
 * area and make an outer element scroll.
 */
export const srOnlyRules = css`
  position: absolute; inset-block-start: 0; inset-inline-start: 0;
  width: 1px; height: 1px; margin: -1px; padding: 0; border: 0;
  overflow: hidden; clip-path: inset(50%); white-space: nowrap;
`;

/** The declarations that undo `srOnlyRules`: the box shows in its place again. */
export const srOnlyShownRules = css`
  position: static; inset: auto; width: auto; height: auto; margin: 0;
  overflow: visible; clip-path: none; white-space: inherit;
`;

/**
 * Keeps a scroll inside a box that scrolls (`overscroll-behavior: contain`), but only while the box overflows. Chromium 144
 * and later obeys the property on a box without overflow too: the box then takes each swipe and each turn of the wheel, and the
 * page under it stands still. An animation on the scroll position of the box applies only while there is a scroll range, so no
 * script measures the box. Use it for a box that can be short in a page. A popup and a dialog contain the scroll always.
 */
export const containScroll = (selector: string) => css`
  @keyframes bk-contain-scroll { from, to { overscroll-behavior: contain; } }
  @supports (animation-timeline: scroll()) {
    ${unsafeCSS(selector)} { animation: bk-contain-scroll linear both; animation-timeline: scroll(self); }
  }
  @supports not (animation-timeline: scroll()) {
    ${unsafeCSS(selector)} { overscroll-behavior: contain; }
  }
`;

/** Visually hidden but read by screen readers. Use class="sr-only". */
export const srOnly = css`
  .sr-only { ${srOnlyRules} }
`;

/**
 * Label / hint / error around a form control (see fieldTemplate in field.ts). Includes `srOnly`
 * for the announced required marker.
 * Shared tokens: --bk-field-label-{color|size|weight}, --bk-field-hint-color, --bk-field-error-color,
 * --bk-field-required-color, --bk-field-optional-color, --bk-field-gap,
 * --bk-field-label-width and --bk-field-label-gap (the label column of `label-position="start"`).
 * With `label-position="start"` on the host, the label stands before the control on one row. The label is centred
 * on a control of the height `--_bk-control-box-h` (controlBox), in whole pixels; a taller control (a textarea)
 * keeps the label at its first line. Hint and error stay below the control.
 */
export const fieldStyles = css`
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

/**
 * The inline size of a form field host: --bk-field-width, never wider than the container.
 * Without the token the empty fallback makes the declarations invalid, so the host keeps its automatic width.
 * The limit is a `max-inline-size`, not a `min()` in `inline-size`: a container that takes the width of its
 * content (the actions of a page header, the end of a bar) then counts the field at the width of the token.
 * The host resets the token for its shadow tree and its slotted content: a field inside a field
 * (the time inputs of a date range, the number input of a slider) keeps its own width.
 */
export const fieldWidth = css`
  :host { inline-size: var(--bk-field-width,); max-inline-size: min(var(--bk-field-width,), 100%); }
  :host > * { --bk-field-width: initial; }
`;

/**
 * The control box shared by input, select and date picker so they line up with buttons.
 * Fields sit on a surface: background --bk-field-surface (--bk-surface, or the page colour with --bk-field-fill), disabled on the sunken layer.
 * Shared tokens (one set themes every text-like control):
 *   --bk-field-bg, --bk-field-fg, --bk-field-border (default --bk-line-strong, >= 3:1), --bk-field-border-hover (default --bk-line-hover),
 *   --bk-field-border-focus (default --bk-focus-color, else --bk-accent-ring), --bk-field-focus-ring (default --bk-ring-focus,
 *   a soft halo), --bk-field-shadow (default --bk-shadow-control), --bk-field-radius, --bk-field-border-width,
 *   --bk-field-height-{sm|md|lg} (default --bk-control-*), --bk-field-padding-{sm|md|lg},
 *   --bk-field-gap-inline, --bk-field-font-min (16px on a coarse pointer, else none: the text of a field never gets smaller),
 *   --bk-field-placeholder, --bk-field-disabled-bg (default --bk-layer-sunken-bg),
 *   --bk-field-button-inset (the gap around a button inside the box, default --bk-space-0|1|1-5 by size)
 * A button inside the box (calendar, clear, reveal, step) has the same gap on every side. Its size is
 * --_bk-control-box-button-size, and its corner --_bk-control-box-button-radius follows the corner of the
 * box: the radius of the box minus the border and the gap. Its box sets padding-inline-end to
 * --_bk-control-box-inset.
 */
export const controlBox = css`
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

/**
 * The small count badge used by tabs, segments, nav items and buttons (class="count").
 * Global tokens: --bk-count-bg, --bk-count-fg, --bk-count-selected-bg, --bk-count-selected-fg,
 * --bk-count-size, --bk-count-padding;
 * components may layer their own tokens on top.
 */
export const countBadge = css`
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

/**
 * Icon size of a control from its `size` (--bk-control-icon-sm|md|lg) as `--_bk-control-icon`: every icon a
 * control shows (leading, chevron, trigger, slotted) reads it, so controls side by side match.
 */
export const controlIcon = css`
  :host { --_bk-control-icon: var(--bk-control-icon-md); }
  :host([size="sm"]) { --_bk-control-icon: var(--bk-control-icon-sm); }
  :host([size="lg"]) { --_bk-control-icon: var(--bk-control-icon-lg); }
`;

/**
 * Shared interaction states for clickable parts (class="interactive"): hover only on devices that
 * hover, pressed, keyboard focus ring, disabled. Components layer their own tokens on top via
 * --_bk-interactive-hover / --_bk-interactive-pressed.
 *
 * A part with a background of its own (an opaque bar over scrolling content, a chip) adds the class `filled` and sets
 * its background in `--_bk-interactive-bg`. Hover and press then put their tint over that background. Without
 * `filled`, the tint replaces the background, and a translucent tint lets the content below show through.
 */
export const interactive = css`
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

/**
 * Enter/exit motion of a `[popover]` placed by anchorPopover(): fades in and slides away from the
 * side it opened on (`data-side`); no slide under reduced motion.
 */
export const popupMotion = css`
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

/**
 * The overlay surface of an anchored popup (a `[popover]` placed by anchorPopover()): layer
 * `overlay` background, border and shadow, radius, padding, and scrolling inside the viewport.
 * Use it with `popupMotion`, and pass `popupOffset(popover)` (anchor.ts) as the anchor offset.
 *
 * Token scheme. Every popup has the same public tokens, with one prefix for each popup:
 *   `--bk-<popup>-bg`       background (default --bk-layer-overlay-bg)
 *   `--bk-<popup>-border`   border colour (default --bk-layer-overlay-border)
 *   `--bk-<popup>-radius`   corner radius (default --bk-radius-md)
 *   `--bk-<popup>-shadow`   shadow (default --bk-layer-overlay-shadow)
 *   `--bk-<popup>-padding`  space between the edge and the content (default --bk-space-1)
 *   `--bk-<popup>-offset`   gap between the anchor and the popup, a length (default --bk-space-1)
 * The prefix is the component when the component is the popup (`--bk-popover-`, `--bk-menu-`),
 * and the component plus its popup part when the popup is a part of a control
 * (`--bk-select-popup-`, `--bk-input-date-popup-`, `--bk-nav-flyout-`).
 *
 * The component maps its tokens to the private hooks on the `[popover]`, for example
 * `[popover] { --_bk-popup-bg: var(--bk-select-popup-bg); }`. An unset token leaves the hook
 * invalid, so the default here applies. Set every hook (`initial` when there is no token): hooks
 * inherit into slotted content, so a popup inside another popup must not take the outer values.
 * Hooks: --_bk-popup-bg|border|radius|shadow|padding|offset, and --_bk-popup-fg (default --bk-text),
 * --_bk-popup-max-width, --_bk-popup-max-height (both stay inside the viewport).
 */
export const popupSurface = css`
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

/**
 * A small heading above a group of rows (class="group-label"): menu labels, listbox and command
 * menu groups. Reads the global knobs --bk-group-label-transform|tracking|weight|size|color
 * (transform, tracking and weight fall back to the --bk-label-* knobs).
 * Components put their own tokens on top with the hooks --_bk-group-label-size|weight|color|padding.
 */
export const groupLabel = css`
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

/**
 * Rules for `collapse` on a control: they apply while the nearest size container is narrow, like
 * `<bk-button collapse>`: `collapse` or `collapse="md"` below 640px, `"sm"` below 480px, `"lg"`
 * below 960px (container queries: the thresholds can't be tokens). `rules` gets the host selector.
 */
export function collapseRules(rules: (host: string) => string) {
  const at = (width: number, values: string[]) =>
    `@container (max-width: ${width}px) { ${rules(`:host(:is(${values.map((v) => `[collapse="${v}"]`).join(", ")}))`)} }`;
  return unsafeCSS([at(480, ["sm"]), at(640, ["", "md"]), at(960, ["lg"])].join("\n"));
}

/** Visually hidden but read by screen readers, as rules for a selector (see srOnly). */
export const visuallyHidden = "position: absolute; inset-block-start: 0; inset-inline-start: 0; width: 1px; height: 1px; margin: -1px; padding: 0; border: 0; overflow: hidden; clip-path: inset(50%); white-space: nowrap;";

const HUES = [1, 2, 3, 4, 5, 6, 7, 8];

/**
 * The category colours of the `hue="1".."8"` attribute, as private variables of the host:
 * `--_bk-hue-solid`, `--_bk-hue-on`, `--_bk-hue-soft` and `--_bk-hue-text` (from the global
 * `--bk-hue-N-*` tokens). A component maps them to its own variables inside `hueSelector`.
 */
export const hueStyles = unsafeCSS(HUES.map((n) => `:host([hue="${n}"]) {
  --_bk-hue-solid: var(--bk-hue-${n}-solid); --_bk-hue-on: var(--bk-on-hue-${n});
  --_bk-hue-soft: var(--bk-hue-${n}-soft); --_bk-hue-text: var(--bk-hue-${n}-text);
}`).join("\n"));

/** The host selector of an element with a valid `hue`: put the mapping of the hue variables on it. */
export const hueSelector = unsafeCSS(`:host(:is(${HUES.map((n) => `[hue="${n}"]`).join(", ")}))`);
