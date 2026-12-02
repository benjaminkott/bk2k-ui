/**
 * Type roles of a heading and of display text, as declarations (put them inside a rule: `${headingType}`).
 * The colour is --bk-text-heading (the ink of a palette, else the text colour); a colour after the fragment wins.
 * Each value is an optional knob that an app sets on any ancestor; unset knobs fall back (display, then heading).
 * Heading: --bk-font-heading, --bk-style-heading, --bk-transform-heading, --bk-features-heading.
 * Display: --bk-font-display, --bk-style-display, --bk-transform-display, --bk-features-display.
 * The weight stays in the component (its own token, then --bk-weight-display|heading, then its default).
 */
export declare const headingType: import("lit").CSSResult;
export declare const displayType: import("lit").CSSResult;
/** Box-sizing, font inheritance and the [hidden] contract every component shares. */
export declare const base: import("lit").CSSResult;
/**
 * The grip of a divider (a `role="separator"` that resizes, positioned): put
 * `<span class="bk-grip" aria-hidden="true"></span>` in it. Keyboard focus shows the grip in the
 * middle of the line with the focus ring around it; a ring around the thin line itself reads as
 * three lines. The component sets the colour of its active line with `--_bk-grip-color`.
 */
export declare const gripRules: import("lit").CSSResult;
export declare const grip: import("lit").CSSResult;
/** Shared focus ring: apply to the element that actually takes focus. */
export declare const focusRing: import("lit").CSSResult;
/**
 * A `footer` region (class="footer"): block content (a div, p, stack or bar) fills the row and lays
 * itself out; everything else stays an action at the end.
 */
export declare const footerRegion: import("lit").CSSResult;
/**
 * The declarations that hide a box from sight and keep it for screen readers. Pinned to the start
 * of its containing block: at its own place an absolute box can reach past the end of a scroll
 * area and make an outer element scroll.
 */
export declare const srOnlyRules: import("lit").CSSResult;
/** The declarations that undo `srOnlyRules`: the box shows in its place again. */
export declare const srOnlyShownRules: import("lit").CSSResult;
/** Visually hidden but read by screen readers. Use class="sr-only". */
export declare const srOnly: import("lit").CSSResult;
/**
 * Label / hint / error around a form control (see fieldTemplate in field.ts). Includes `srOnly`
 * for the announced required marker.
 * Shared tokens: --bk-field-label-{color|size|weight}, --bk-field-hint-color, --bk-field-error-color,
 * --bk-field-required-color, --bk-field-optional-color, --bk-field-gap.
 */
export declare const fieldStyles: import("lit").CSSResult;
/**
 * The control box shared by input, select and date picker so they line up with buttons.
 * Fields sit on a surface: background --bk-field-surface (--bk-surface, or the page colour with --bk-field-fill), disabled on the sunken layer.
 * Shared tokens (one set themes every text-like control):
 *   --bk-field-bg, --bk-field-fg, --bk-field-border (default --bk-line-strong, >= 3:1), --bk-field-border-hover (default --bk-line-hover),
 *   --bk-field-border-focus (default --bk-focus-color, else --bk-accent-ring), --bk-field-focus-ring (default --bk-ring-focus,
 *   a soft halo), --bk-field-shadow (default --bk-shadow-control), --bk-field-radius, --bk-field-border-width,
 *   --bk-field-height-{sm|md|lg} (default --bk-control-*), --bk-field-padding-{sm|md|lg},
 *   --bk-field-gap-inline, --bk-field-font-min (16px on a coarse pointer, else none: the text of a field never gets smaller),
 *   --bk-field-placeholder, --bk-field-disabled-bg (default --bk-layer-sunken-bg)
 */
export declare const controlBox: import("lit").CSSResult;
/**
 * The small count badge used by tabs, segments, nav items and buttons (class="count").
 * Global tokens: --bk-count-bg, --bk-count-fg, --bk-count-selected-bg, --bk-count-selected-fg,
 * --bk-count-size, --bk-count-padding;
 * components may layer their own tokens on top.
 */
export declare const countBadge: import("lit").CSSResult;
/**
 * Icon size of a control from its `size` (--bk-control-icon-sm|md|lg) as `--_bk-control-icon`: every icon a
 * control shows (leading, chevron, trigger, slotted) reads it, so controls side by side match.
 */
export declare const controlIcon: import("lit").CSSResult;
/**
 * Shared interaction states for clickable parts (class="interactive"): hover only on devices that
 * hover, pressed, keyboard focus ring, disabled. Components layer their own tokens on top via
 * --_bk-interactive-hover / --_bk-interactive-pressed.
 */
export declare const interactive: import("lit").CSSResult;
/**
 * Enter/exit motion of a `[popover]` placed by anchorPopover(): fades in and slides away from the
 * side it opened on (`data-side`); no slide under reduced motion.
 */
export declare const popupMotion: import("lit").CSSResult;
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
export declare const popupSurface: import("lit").CSSResult;
/**
 * A small heading above a group of rows (class="group-label"): menu labels, listbox and command
 * menu groups. Reads the global knobs --bk-group-label-transform|tracking|weight|size|color
 * (transform, tracking and weight fall back to the --bk-label-* knobs).
 * Components put their own tokens on top with the hooks --_bk-group-label-size|weight|color|padding.
 */
export declare const groupLabel: import("lit").CSSResult;
/**
 * Rules for `collapse` on a control: they apply while the nearest size container is narrow, like
 * `<bk-button collapse>`: `collapse` or `collapse="md"` below 640px, `"sm"` below 480px, `"lg"`
 * below 960px (container queries: the thresholds can't be tokens). `rules` gets the host selector.
 */
export declare function collapseRules(rules: (host: string) => string): import("lit").CSSResult;
/** Visually hidden but read by screen readers, as rules for a selector (see srOnly). */
export declare const visuallyHidden = "position: absolute; inset-block-start: 0; inset-inline-start: 0; width: 1px; height: 1px; margin: -1px; padding: 0; border: 0; overflow: hidden; clip-path: inset(50%); white-space: nowrap;";
/**
 * The category colours of the `hue="1".."8"` attribute, as private variables of the host:
 * `--_bk-hue-solid`, `--_bk-hue-on`, `--_bk-hue-soft` and `--_bk-hue-text` (from the global
 * `--bk-hue-N-*` tokens). A component maps them to its own variables inside `hueSelector`.
 */
export declare const hueStyles: import("lit").CSSResult;
/** The host selector of an element with a valid `hue`: put the mapping of the hue variables on it. */
export declare const hueSelector: import("lit").CSSResult;
//# sourceMappingURL=styles.d.ts.map