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
export const cloakTags: readonly string[] = [
  "bk-accordion", "bk-accordion-item", "bk-action-bar", "bk-alert", "bk-alert-offline", "bk-app-state",
  "bk-attachment", "bk-audio-level", "bk-audio-player", "bk-audio-recorder", "bk-audio-waveform", "bk-avatar", "bk-avatar-group", "bk-badge", "bk-bar", "bk-brand", "bk-breadcrumbs",
  "bk-button", "bk-button-copy", "bk-button-group", "bk-button-share", "bk-button-shutter", "bk-button-top", "bk-button-value", "bk-calendar",
  "bk-calendar-event", "bk-calendar-month", "bk-calendar-week", "bk-card", "bk-carousel", "bk-carousel-controls", "bk-carousel-item", "bk-chart-area",
  "bk-chart-bar", "bk-chart-bar-list", "bk-chart-bridge", "bk-chart-bullet", "bk-chart-calendar", "bk-chart-deviation", "bk-chart-donut", "bk-chart-funnel",
  "bk-chart-heatmap", "bk-chart-histogram", "bk-chart-legend", "bk-chart-levels", "bk-chart-line", "bk-chart-mark",
  "bk-chart-scatter", "bk-chart-sparkline", "bk-chart-stacked-bar", "bk-chart-tracker", "bk-chart-waterfall",
  "bk-checkbox", "bk-checkbox-group", "bk-chip", "bk-chip-group", "bk-cluster", "bk-code", "bk-code-diff", "bk-passcode",
  "bk-code-stack", "bk-color-panel", "bk-columns", "bk-combobox", "bk-command-menu", "bk-command-palette",
  "bk-composer", "bk-delta", "bk-diagram", "bk-dialog", "bk-disclosure", "bk-divider", "bk-drawer",
  "bk-drop-target", "bk-empty-state", "bk-error-summary", "bk-facts", "bk-facts-item", "bk-feature", "bk-fieldset",
  "bk-filter-bar", "bk-float", "bk-folder-browser", "bk-footnote", "bk-footnotes", "bk-footnotes-item", "bk-form-guard", "bk-form-row", "bk-form-steps", "bk-grid", "bk-icon",
  "bk-icon-tile", "bk-image-areas", "bk-image-compare", "bk-image-crop", "bk-image-crops", "bk-image-editor", "bk-image-focus", "bk-image-strip", "bk-image-tile", "bk-image-tile-add", "bk-image-viewer", "bk-input-code",
  "bk-input-color", "bk-input-date", "bk-input-date-range", "bk-input-dial", "bk-input-duration", "bk-input-file", "bk-input-group",
  "bk-input-inline", "bk-input-month", "bk-input-number", "bk-input-rating", "bk-input-rich", "bk-input-search", "bk-input-shortcut",
  "bk-input-slider", "bk-input-slider-range", "bk-input-tags", "bk-input-text", "bk-input-time", "bk-input-time-zone", "bk-input-week", "bk-instruction",
  "bk-item", "bk-item-group", "bk-json", "bk-json-browser", "bk-kbd", "bk-kbd-shortcuts", "bk-keypad", "bk-keypad-key", "bk-lightbox", "bk-lines", "bk-load-more", "bk-link",
  "bk-listbox", "bk-listbox-columns", "bk-listbox-item", "bk-listbox-search", "bk-listbox-transfer",
  "bk-logo", "bk-logo-wall", "bk-menu", "bk-menu-bar", "bk-menu-context", "bk-menu-divider", "bk-menu-item", "bk-menu-label",
  "bk-menu-list", "bk-message", "bk-message-approval", "bk-message-branches", "bk-message-citation",
  "bk-message-feedback", "bk-message-list", "bk-message-rail", "bk-message-reasoning", "bk-message-source", "bk-message-tool",
  "bk-message-tool-group", "bk-meter", "bk-model-viewer", "bk-nav", "bk-nav-divider", "bk-nav-group",
  "bk-nav-item", "bk-nav-toc", "bk-number", "bk-overflow", "bk-page-cta", "bk-page-footer", "bk-page-footer-column",
  "bk-page-header", "bk-page-hero", "bk-page-pager", "bk-page-section", "bk-pagination", "bk-pane", "bk-nav-period",
  "bk-panel", "bk-picture", "bk-popover", "bk-popover-help", "bk-presence-cursor", "bk-preview",
  "bk-progress", "bk-prose", "bk-qr-code", "bk-radio", "bk-radio-group", "bk-rating", "bk-scale", "bk-scroll", "bk-segmented",
  "bk-segmented-item", "bk-select", "bk-select-cascade", "bk-select-tree", "bk-sequence", "bk-sequence-clip", "bk-sequence-gap", "bk-sequence-track", "bk-shell-app",
  "bk-shell-centered", "bk-shell-sites", "bk-skeleton", "bk-sortable", "bk-spinner", "bk-split",
  "bk-split-grid", "bk-stack", "bk-stage", "bk-stat", "bk-stat-group", "bk-status-dot", "bk-steps", "bk-steps-item",
  "bk-surface", "bk-swatch", "bk-swatch-group", "bk-swatch-palette", "bk-switch", "bk-table", "bk-tabs",
  "bk-tabs-item", "bk-tabs-panel", "bk-tasks", "bk-tasks-item", "bk-tasks-tray", "bk-testimonial", "bk-text",
  "bk-time", "bk-time-countdown", "bk-time-relative", "bk-timeline", "bk-timeline-item", "bk-toast", "bk-toast-group",
  "bk-toolbar", "bk-tooltip", "bk-transform", "bk-transport", "bk-tree", "bk-tree-item", "bk-video", "bk-visually-hidden", "bk-zoom",
];

/** The rule of the cloak, in the layer `bk.tokens`, so the CSS of the app overrides it. */
export const cloakCss = `@layer bk.tokens {
  :is(${cloakTags.join(", ")}):not(:defined):not([data-bk-cloak="off"], [data-bk-cloak="off"] *) {
    visibility: hidden;
    animation: bk-cloak-timeout 0s var(--bk-cloak-timeout, 3s) forwards;
  }
  @keyframes bk-cloak-timeout { to { visibility: visible; } }
  /* A table of the server is never wider than its container before its module runs: also a hidden table takes
     space, and a wide one makes the whole page scroll sideways on a phone. It scrolls in its own box. */
  bk-table:not(:defined) { display: block; max-inline-size: 100%; overflow-x: auto; }
}`;
