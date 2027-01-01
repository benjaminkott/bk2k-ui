/**
 * Design tokens: the single source of truth for every --bk-* custom property.
 *
 * Two tiers, both overridable by apps:
 *   1. Global tokens (this file): --bk-accent, --bk-surface, --bk-radius-md, ... retheme everything.
 *   2. Component tokens: `--bk-<component>-<property>`, for example `--bk-button-radius` or
 *      --bk-button-accent-solid. Each falls back to a global token and is documented with @cssprop
 *      on its component. Set them on :root or on the element (`bk-button { ... }`).
 *
 * Importing any component puts these tokens into the document (see adoptTokens). `npm run build`
 * also writes them to `dist/tokens.css` for pages that want them before JavaScript runs; link it
 * with `<link rel="stylesheet" href=".../tokens.css" data-bk-tokens>` as the first stylesheet.
 *
 * Colours use `light-dark()`, so a theme is only a `color-scheme`: the page follows the OS unless
 * an element (usually `<html>`) carries `data-theme="light"` or `data-theme="dark"`. Themes nest:
 * any subtree can set its own `data-theme`.
 *
 * Contrast guarantees (checked by tokens.test.ts for a sweep of brand colours and neutrals, both
 * themes): --bk-text >= 7:1 on --bk-surface; --bk-text-muted/-faint >= 4.5:1 on bg, surface,
 * surface-2 and surface-float; --bk-on-X >= 4.5:1 on --bk-X-solid and --bk-X-hover; --bk-X-text
 * >= 4.5:1 on the surface and on --bk-X-soft; the focus ring (--bk-accent-solid) and
 * --bk-line-strong (the border of every control in a row: fields, checkboxes, outline buttons,
 * segmented tracks) >= 3:1 against the surface.
 *
 * Beyond colours:
 *   --bk-text-px               one px of text, controls, rows and icons (calc(1rem / 16)): they follow the root font size
 *   --bk-icon-xs|sm|md|lg|xl   icon sizes, scale with --bk-text-scale like text and controls
 *   --bk-border-width          every hairline; --bk-indicator-width  bars on current tabs and nav items
 *   --bk-row-height            minimum height of selectable rows (menu items, listbox and select options)
 *   --bk-target-floor          24px, the least size of a control at any --bk-control-scale
 *   --bk-heading-wrap, --bk-body-wrap  text-wrap of headings (balance) and running text (pretty)
 *   --bk-target-min            smallest interactive target (WCAG 2.5.8): 24px, 44px on a coarse pointer (touch)
 *   --bk-track                 fill behind progress (meter, progress bar, switch when off)
 *   --bk-count-*               count badges in tabs, segments, nav items and buttons
 *   --bk-popup-width-sm|md|lg|xl, --bk-popup-height-sm|md|lg, --bk-popup-min-width  anchored popups
 *   --bk-focus-offset-inset    negative outline offset for items inside clipping lists/menus
 *   --bk-selected              neutral selected state (current row/item), distinct from --bk-accent-soft
 *   --bk-line-mid              softer frame for keycaps, dashed areas and table cells (< 3:1 is fine there)
 *   --bk-line-hover            hovered field border, stronger than --bk-line-strong
 *   --bk-model-part            a mid grey for a 3D part (bk-model-viewer): light on the light bed, clear of the grid
 *   --bk-line-ink              translucent hairline over content (the edge of a colour swatch): it
 *                              darkens the colour below a little and shows on the page as a soft line
 *   --bk-blur-scrim, --bk-glass  backdrop-filter values: behind modals / under translucent sticky
 *                              bars (with background: var(--bk-surface-glass))
 *   --bk-z-sticky, --bk-z-dropdown  stacking for content outside the top layer
 *   --bk-shadow-control        small shadow under fields, outline buttons and checkboxes
 *   --bk-elev-1..3             contact + ambient shadow per level; in dark, levels 2 and 3 add an
 *                              inset 1px top highlight (always a valid box-shadow list)
 *   --bk-media-backdrop, --bk-on-media(-muted|-success|-danger)  image/video viewer, in the dark theme of the app in both themes;
 *                              --bk-media-control-bg  translucent buttons over the media
 *                              --bk-media-line  edge of such a surface, shows on a dark page only
 *   --bk-duration-fast|-|slow  transition lengths (120, 200, 320ms × --bk-motion; 0 with reduced motion)
 *   --bk-ease                  standard easing: a state change in place (hover, a thumb that moves)
 *   --bk-ease-enter            something comes in (a popup opens, a toast appears): it slows down at the end
 *   --bk-ease-exit             something goes away (a popup closes): it speeds up at the end
 *   --bk-ease-emphasized       a large movement the eye follows (a drawer, a panel that expands)
 *
 * Preferences of the user:
 *   prefers-reduced-motion: reduce  every duration is 0
 *   prefers-contrast: more          sets --bk-contrast: 1 (stronger lines, darker muted text, stronger tints)
 *   pointer: coarse                 --bk-target-min is 44px (touch targets), --bk-field-font-min is 16px (no zoom on focus in iOS)
 */
import { plainLinkCss } from "./internal/link-styles.js";
/**
 * The six base colours and their defaults. More are optional:
 *   --bk-accent-2   a second accent for gradients, highlights and bands (default: the accent)
 *   --bk-accent-3   a third accent (default: the second accent)
 *   --bk-attention  the tone `attention`: something waits for the user (default: the third accent if
 *                   set, else the accent)
 *   --bk-canvas     hue and chroma of the page and its surfaces, in both themes (default: a tint of the
 *                   neutral); the lightness is --bk-bg-light and --bk-bg-dark
 *   --bk-ink        the text and the headings, in both themes (default: a tint of the neutral)
 *   Any base colour can be light-dark(light, dark): a palette names its colours for each theme. The
 *   roles do not change with the theme: the canvas is always the page, the ink always the text.
 *   --bk-ink-lightness  lightness of a dark band (bk-page-section band="ink"): the dark canvas, a step
 *                   above the dark page
 *   --bk-hue-1 … --bk-hue-8  category colours (labels, people, projects: the `hue` attribute)
 * Roles of a palette: the accent fills, marks the current item and colours links; the second accent
 * colours bands, gradients, category colours and chart series; a third accent, when set, is the
 * tone `attention`; the ink colours headings (--bk-text-heading).
 * Every other colour token is derived from them. A palette of five colours sets them at once:
 * applyPalette() in palette.ts.
 */
/** The default category colours (`--bk-hue-1` … `--bk-hue-8`): the hue families of the chart palette. */
export const defaultHues = ["#396ed6", "#eb6834", "#00a470", "#c08204", "#d86d96", "#008300", "#6250d6", "#e34948"] as const;

export const defaultBaseColors = {
  accent: "oklch(0.55 0.2 264)", // indigo: the accents show at a glance; an app sets its brand colour
  neutral: "oklch(0.55 0.006 286)", // hue + chroma tint of all greys; chroma 0 = pure grey
  success: "oklch(0.58 0.15 150)",
  warning: "oklch(0.78 0.15 75)",
  danger: "oklch(0.58 0.2 25)",
  info: "oklch(0.6 0.13 235)",
} as const;

/** Elevation distances in px (level 1 resting, 2 floating, 3 modal) and shadow alphas per theme. */
const ELEVATION = {
  distance: [4, 12, 32],
  light: { contact: [0.07, 0.07, 0.08], ambient: [0.04, 0.12, 0.2], highlight: [0, 0, 0] },
  dark: { contact: [0.3, 0.35, 0.4], ambient: [0.4, 0.55, 0.7], highlight: [0, 0.06, 0.08] },
};

/**
 * Lightness `base`, lowered by up to `k` around hue 190 (green-cyan-azure). sRGB holds little
 * chroma there, so the browser clips a saturated colour when it paints it, and it comes out lighter than its
 * OKLCH lightness; the dip keeps white text on such fills at >= 4.5:1.
 */
const cyan = (base: number, k: number) => `calc(${base} - ${k} * max(0, cos((h - 190) * 1deg)))`;

/**
 * Accent text in the light theme. A warm colour that only gets darker turns to a dull brown or red. So the lightness is
 * up to 0.045 higher between the hues 15 and 105, as far as the contrast of 4.5:1 allows.
 */
const accentTextL = `calc(min(l, ${cyan(0.48, 0.04)} + 0.045 * max(0, min(1, min(h - 15, 105 - h) / 30))) - 0.05 * var(--bk-contrast))`;
/**
 * The chroma that goes with `accentTextL`: up to 30% lower between the hues 32 and 130. sRGB holds little chroma for a dark
 * orange or yellow, and the browser moves the hue to red when it clips the colour.
 */
const accentTextC = "calc(c * (1 - 0.3 * max(0, min(1, (h - 32) / 50)) * max(0, min(1, (130 - h) / 20))))";

function elevation() {
  const px = (v: number) => (v ? `${v}px` : "0");
  // The shadow ink is a near-black tinted by the neutral; the highlight a near-white.
  // --bk-shadow-strength scales every alpha (0 = flat, 1 = default, 2 = deep).
  const ink = (light: number, dark: number) =>
    `light-dark(oklch(from var(--_bk-neutral) 0.2 c h / calc(${light} * var(--bk-shadow-strength))), oklch(from var(--_bk-neutral) 0.1 calc(c * 0.5) h / calc(${dark} * var(--bk-shadow-strength))))`;
  const { distance: D, light: L, dark: K } = ELEVATION;
  return D.map((d, i) => {
    const layers = [
      `0 ${px(d / 4)} ${px(d / 2)} ${ink(L.contact[i], K.contact[i])}`,
      `0 ${px(d)} ${px(d * 2.5)} ${px(-d / 2)} ${ink(L.ambient[i], K.ambient[i])}`,
    ];
    if (K.highlight[i]) layers.unshift(`inset 0 1px 0 light-dark(transparent, oklch(from var(--_bk-neutral) 1 0 h / calc(${K.highlight[i]} * min(1, var(--bk-shadow-strength)))))`);
    return `    --bk-elev-${i + 1}: ${layers.join(", ")};`;
  }).join("\n");
}

/**
 * The tokens of category colour N: a fill with its text, a soft tint and readable text, with the
 * limits of the status colours (white text on the fill >= 4.5:1, the text >= 4.5:1 on surfaces).
 */
/**
 * Dark theme fills of the accents. A colourful accent keeps its own colour (a red stays red, with
 * white text); only a grey accent (chroma < 0.04) or a light one (--bk-accent-light: 1) turns
 * light, with dark text. `k` is 1 for the first case, 0 for the second.
 */
const accentK = `calc(clamp(0, (c - 0.04) * 1000, 1) * (1 - var(--bk-accent-light)))`;
const accentDarkL = `calc(${accentK} * clamp(0.5, l, ${cyan(0.56, 0.06)}) + (1 - ${accentK}) * clamp(0.66, max(l, 1.13 - l), 0.92))`;
const onAccentDark = (base: string) => `oklch(from ${base} calc(${accentK} + (1 - ${accentK}) * 0.18) calc(c * 0.2 * (1 - ${accentK})) h)`;
/** Hover and press of a dark theme fill: darker for a colourful fill with white text, lighter for a light fill. */
const darkStep = (d: number) => `calc(l + ${d} - ${2 * d} * clamp(0, (0.6 - l) * 100, 1))`;
/**
 * A colour in OKLCH that keeps its hue. Chromium drops the hue of a colour with a chroma below about 0.02 when it
 * converts the colour to OKLCH (a dark green #151811 becomes oklch(0.2 0.014 none), and none paints as hue 0: pink).
 * The base colours of an app are often such quiet colours. The helper converts in OKLab with 16 times the chroma,
 * reads the hue there and divides the chroma again.
 */
const hueSafe = (colour: string) => `oklch(from oklab(from ${colour} l calc(a * 16) calc(b * 16)) l calc(c / 16) h)`;

function hues() {
  return defaultHues.map((_, i) => {
    const n = i + 1;
    const hue = `var(--bk-hue-${n})`;
    return [
      `    --bk-hue-${n}-solid: light-dark(oklch(from ${hue} clamp(0.38, l, ${cyan(0.5, 0.05)}) c h), oklch(from ${hue} clamp(0.66, l, 0.8) c h));`,
      `    --bk-on-hue-${n}: light-dark(oklch(1 0 0), oklch(from ${hue} 0.18 calc(c * 0.2) h));`,
      `    --bk-hue-${n}-soft: oklch(from var(--bk-hue-${n}-solid) calc(l + (0.85 - l) * var(--bk-tint)) calc(c * (1 + 0.2 * var(--bk-tint))) h / calc(0.12 * (1 + 0.8 * var(--bk-contrast)) * (1 + 1.15 * var(--bk-tint) * clamp(0, (0.62 - l) * 100, 1))));`,
      `    --bk-hue-${n}-text: light-dark(oklch(from ${hue} calc(${cyan(0.46, 0.04)} - 0.05 * var(--bk-contrast)) c h), oklch(from ${hue} 0.84 c h));`,
    ].join("\n");
  }).join("\n");
}

export const tokensCss = String.raw`
@layer bk.tokens {
  :root {
    /* Both schemes. An app with one scheme writes <meta name="color-scheme" content="light"> and data-theme="light" on <html>: data-theme overrides this line. */
    color-scheme: light dark;
    /* A marker: adoptTokens() reads it and adds no second copy when the tokens are in the page already (a bundle of tokens.css). */
    --bk-tokens-loaded: yes;

    /*
     * Base colours: the only colours an app needs to set. Any CSS colour works (also light-dark()).
     * Every other colour below is derived from these, per theme, with lightness clamped so text
     * and fills keep >= 4.5:1 contrast whatever the brand colour is.
     */
    --bk-accent: ${defaultBaseColors.accent};
    --bk-neutral: ${defaultBaseColors.neutral}; /* hue + chroma tint of all greys; chroma 0 = pure grey */
    --bk-success: ${defaultBaseColors.success};
    --bk-warning: ${defaultBaseColors.warning};
    --bk-danger: ${defaultBaseColors.danger};
    --bk-info: ${defaultBaseColors.info};
    /* Category colours: any CSS colour; the fills and texts below keep their contrast. */
${defaultHues.map((h, i) => `    --bk-hue-${i + 1}: ${h};`).join("\n")}

    /*
     * Elevation knobs: play with the whole depth model through three values.
     *   --bk-shadow-strength  0 = flat (no shadows), 1 = light, 1.5 = default (soft depth), 2 = deep
     *   --bk-surface-lift     dark mode: how much lighter each layer above the page gets (OKLCH L per level)
     *   --bk-layer-border     border colour of raised/overlay/modal layers (transparent = borderless)
     * Presets: applyElevation() in elevation.ts.
     */
    --bk-shadow-strength: 1.5;
    --bk-surface-lift: 0.06;
    /*
     * --bk-level  elevation level of the base under a subtree (0 = the page). A layered container
     *             (bk-surface layered) sets 1 on itself: its content steps up from its own colour.
     *             An overlay steps its content up by the step of its layer: a modal dialog 1, a popover 2.
     */
    --bk-level: 0;
    /*
     * Page lightness per theme (OKLCH L of --bk-bg): every surface and line steps from it, text keeps its
     * contrast. A darker dark page: --bk-bg-dark: 0.12; a paper-grey light page: --bk-bg-light: 0.95.
     */
    --bk-bg-light: 0.985;
    --bk-bg-dark: 0.15;
    /* Corners: every radius step scales with it (0 = square, 1 = medium, 1.4 = default, 1.8 = round) */
    --bk-radius-scale: 1.4;
    /*
     * Character knobs. Each one changes every component at once.
     *   --bk-space-scale    spacing: every space step (0.85 = compact, 1 = default, 1.2 = airy)
     *   --bk-section-scale  space between the bands of a page, --bk-space-section (1 = default,
     *                       1.75 = a site with more space between its topics; above 1 the space
     *                       grows with the width, and a phone keeps the base step)
     *   --bk-type-fluid     growth of the large headings (display, h1, h2) with the width of their
     *                       container (0 = default, fixed sizes; 1 = the reading ramp of a site: the
     *                       headings grow from a phone to a wide screen, up to a cap)
     *   --bk-control-scale  height of controls and rows, apart from the text size
     *   --bk-line-strength  how strong lines and frames are (0.6 = quiet, 1 = default, 1.6 = strong)
     *   --bk-motion         length of transitions (0 = none, 1 = default, 1.5 = slower)
     *   --bk-contrast       0 = default, 1 = more contrast: lines at least twice as strong, darker
     *                       muted and faint text, stronger soft tints. prefers-contrast: more sets 1.
     *   --bk-tint           style of the soft tints (0 = translucent, 1 = light and vivid)
     *   --bk-control-shadow-strength  shadow of buttons, fields, checkboxes, switches (0 = flat
     *                       controls; popups and cards keep --bk-shadow-strength)
     *   --bk-line-translucent  0 = opaque lines in the page colour, 1 = translucent ink lines that
     *                       show on any surface
     *   --bk-accent-light   0 = dark accent fills with white text (light theme), 1 = light accent
     *                       fills with dark text
     *   --bk-current-tint   current nav item and checked segment: 0 = neutral, 1 = accent tint
     *   --bk-canvas-chroma  how much colour the canvas gives the light page and its surfaces
     *                       (0 = grey, 0.35 = default, a hint of the canvas; 1 = the full canvas)
     *   --bk-canvas-vivid   optional: 1 = the dark page keeps the full chroma of --bk-canvas, a page in the
     *                       colour of the brand (with data-theme="dark"); 0 = a calm dark tint (default)
     *   --bk-field-fill     field background: 0 = surface, 1 = page colour (a well)
     *   --bk-glow-strength  coloured glow under solid buttons (0 = none, 1 = clear)
     *   --bk-gradient       accent fills (solid accent buttons, solid accent chips, bars) run
     *                       from --bk-accent to --bk-accent-2 (0 = flat, 1 = gradient)
     *   --bk-gradient-angle direction of the accent gradients (default 120deg)
     * Optional, unset by default (components fall back to the default):
     *   --bk-radius-control    corners of buttons, fields, segmented controls (default --bk-radius-md)
     *   --bk-radius-chip       corners of chips (default --bk-radius-sm; a pill: --bk-radius-full)
     *   --bk-radius-container  corners of cards, surfaces, alerts, panels (default --bk-radius-lg)
     *   --bk-label-transform   field labels, fact labels, table heads, nav group labels (default none)
     *   --bk-label-tracking    their letter spacing (default normal)
     *   --bk-label-weight      their weight (default --bk-weight-medium)
     *   --bk-label-size, --bk-label-color  size and colour of field and fact labels
     *   --bk-group-label-transform|tracking|weight|size|color  labels over a group: nav group
     *                          labels, table heads, menu labels, listbox and command menu groups
     *                          (transform, tracking, weight fall back to the --bk-label-* knobs)
     *   --bk-control-weight    text weight of buttons, segments, tabs, chips (default medium)
     *   --bk-padding-container padding of cards (default --bk-space-5)
     *   --bk-radius-row        corners of rows: nav items, list and menu rows (default --bk-radius-sm)
     *   Type roles: display (hero, display text), heading, body, label (labels, eyebrows), mono.
     *   Each role takes optional knobs; an unset one falls back: display → heading → body.
     *   --bk-font-display|heading|label   font family (--bk-font is the body font)
     *   --bk-weight-display|heading|body  weight (heading default --bk-weight-semibold; body regular)
     *   --bk-style-display|heading        font-style: italic for an editorial look (default normal)
     *   --bk-transform-display|heading    text-transform (default none)
     *   --bk-features|-display|-heading   font-feature-settings of body, display and heading text
     *                                     (default normal): "ss01", "tnum", "case"
     *   The tracking and leading of each role are the declared --bk-tracking-* and --bk-leading-*.
     *   Components read the leading through --bk-line-height-*: the line in whole pixels.
     *   --bk-focus-color       colour of the keyboard focus ring and the focused field border
     *                          (default --bk-accent-solid)
     * Looks made of the knobs of form: looks.ts; palettes of the colours and their knobs: palettes.ts.
     */
    --bk-space-scale: 1;
    --bk-section-scale: 1;
    --bk-type-fluid: 0;
    --bk-control-scale: 1;
    --bk-line-strength: 1;
    --bk-motion: 1;
    --bk-contrast: 0;
    --bk-tint: 0;
    --bk-control-shadow-strength: 1;
    --bk-line-translucent: 0;
    --bk-accent-light: 0;
    --bk-current-tint: 0;
    --bk-canvas-chroma: 0.35;
    --bk-field-fill: 0;
    --bk-glow-strength: 0;
    --bk-gradient: 0;
    --bk-gradient-angle: 120deg;

    /* Type */
    --bk-font: "Inter Variable", "Inter", system-ui, -apple-system, "Segoe UI", sans-serif;
    --bk-font-mono: "JetBrains Mono Variable", "JetBrains Mono", ui-monospace, "SF Mono", Menlo, Consolas, monospace;
    --bk-text-scale: 1;
    /* One px of the type ramp: 1px at the root font size of 16px. The user sets a larger text in the browser, and the
       text, the controls, the rows and the icons grow with it. An app whose root font size is not the setting of the
       user gives the length for 16px here (html { font-size: 62.5% }: 0.1rem). */
    --bk-text-px: calc(1rem / 16);

    /* Line heights and tracking. The sizes and type registers scale: they are in the scope block below. */
    --bk-leading: 1.5;
    --bk-leading-tight: 1.25;
    --bk-leading-solid: 1;
    --bk-leading-display: 1.1;
    --bk-leading-heading: 1.25;
    --bk-leading-body: var(--bk-leading);
    --bk-tracking-display: -0.02em;
    --bk-tracking-heading: -0.02em;
    --bk-tracking-body: 0;
    --bk-tracking-label: 0.06em; /* uppercase eyebrows and group labels */
    /* Measures: comfortable line lengths */
    --bk-measure-prose: 68ch;
    --bk-measure-lead: 56ch;
    --bk-measure-display: 24ch;
    --bk-measure-heading: 36ch;  /* headings of page sections, measured in the size of the heading */
    --bk-measure-subtitle: 76ch; /* one-line subtitles under a page title */
    --bk-measure-min: 16ch;      /* narrowest a text column gets before its neighbour wraps below it */
    --bk-weight-thin: 200;       /* a very large number, a display word in a quiet look */
    --bk-weight-light: 300;      /* display text and headings of a quiet, editorial look */
    --bk-weight-regular: 400;
    --bk-weight-medium: 500;
    --bk-weight-semibold: 600;
    --bk-weight-bold: 700;
    --bk-weight-extrabold: 800;  /* display text of a bold look */

    /* Space: 4px grid */
    /* Role spacing: use these between things, the numbered steps inside things */
    /* Row padding: vertical padding of rows in lists, menus, tables, panels (--bk-row-pad below) */
    /* Selectable rows (listbox and select options, menu items, nav items, command-menu options) share one geometry. */

    /* Radius: the steps scale (scope block below) */
    --bk-radius-full: 999px;

    /* Lines: hairlines around things, bars that mark the current tab or nav item */
    --bk-border-width: 1px;
    --bk-indicator-width: 2px;

    /* Smallest interactive target (WCAG 2.5.8) */
    --bk-target-min: 24px;
    /* Safe areas of the device (notch, home bar, rounded corners), in logical directions. Regions at a screen edge
       (shell header, status bar, bottom nav, sheets, full dialogs, toasts, lightbox) pad themselves with them.
       They need viewport-fit=cover in the viewport meta tag; without it they are 0. */
    --bk-safe-top: env(safe-area-inset-top, 0px);
    --bk-safe-bottom: env(safe-area-inset-bottom, 0px);
    --bk-safe-start: env(safe-area-inset-left, 0px);
    --bk-safe-end: env(safe-area-inset-right, 0px);
    /* The height of the window controls that lie over the page at the top left (start) and the top right (end) of an app
       window (window controls overlay, Electron's titleBarOverlay). 0 on a side without controls and in a browser tab. */
    --bk-window-controls-start: min(env(titlebar-area-height, 0px), env(titlebar-area-x, 0px) * 999);
    --bk-window-controls-end: min(env(titlebar-area-height, 0px), max(0px, 100vw - env(titlebar-area-x, 0px) - env(titlebar-area-width, 100vw)) * 999);
    /* The height of the on-screen keyboard over the layout viewport (set by the viewport helper; 0 without it).
       Footers at the bottom edge (composer, sheet footers, action bar, bottom nav) lift by it. */
    --bk-keyboard-inset: 0px;
    /* A loading visual (spinner, skeleton, busy veil) shows after the delay and stays at least the minimum, so a fast
       answer does not flash. 0 turns it off. Read through a probe (internal/loading.ts). */
    --bk-loading-delay: 200ms;
    --bk-loading-min: 400ms;
    --bk-target-floor: 24px; /* the WCAG 2.5.8 minimum, also on touch: controls never get smaller, at any --bk-control-scale */

    /* Count badges in tabs, segments, nav items and buttons */
    --bk-count-size: round(calc(18 * var(--bk-text-px)), 1px);
    --bk-count-padding: 5px;

    /*
     * Focus (the ring colour is derived, see below). Keyboard focus is an outline in the accent:
     * outside a standalone control (--bk-focus-offset), inside items of lists and menus that clip
     * their overflow (--bk-focus-offset-inset).
     */
    --bk-focus-width: 2px;
    --bk-focus-offset: 2px;
    /* Interaction states (see AGENTS.md "Interaction states") */
    --bk-disabled-opacity: 0.5;
    --bk-focus-offset-inset: -2px;

    /* Effects: backdrop-filter values. --bk-blur-scrim behind modals, --bk-glass under translucent sticky bars */
    --bk-blur-scrim: blur(3px);
    --bk-glass: blur(14px) saturate(1.4);

    /* Motion: easings (the durations scale with --bk-motion: scope block below) */
    --bk-ease: cubic-bezier(0.2, 0, 0, 1);
    --bk-ease-enter: cubic-bezier(0, 0, 0, 1);
    --bk-ease-exit: cubic-bezier(0.3, 0, 1, 1);
    --bk-ease-emphasized: cubic-bezier(0.05, 0.7, 0.1, 1);

    /* Layers (top-layer elements such as dialogs and popovers need none) */
    --bk-z-sticky: 10;
    --bk-z-dropdown: 100;

    /* Layout widths and heights */
    --bk-width-page: 1200px;
    --bk-width-narrow: 720px;   /* a reading column (bk-page-section width="narrow") */
    --bk-width-wide: 1440px;    /* bk-page-section width="wide" */
    --bk-width-sidebar: 248px;
    --bk-width-panel: 320px;
    /* The width scale of attributes: a minimum column width (bk-grid min), a column (bk-columns start-width),
       a pane (data-min). An attribute takes the name (min="md"), never a length. */
    --bk-width-2xs: 8rem;
    --bk-width-xs: 10rem;
    --bk-width-sm: 12.5rem;
    --bk-width-md: 15rem;
    --bk-width-lg: 20rem;
    --bk-width-xl: 25rem;
    /* The breakpoint scale of attributes: the width of an element below which its layout changes
       (bk-split stack-below="md"). The collapse of bk-button, bk-select and bk-segmented-item uses the same
       widths; a container query cannot read a token, so those stay fixed. */
    --bk-breakpoint-sm: 480px;
    --bk-breakpoint-md: 640px;
    --bk-breakpoint-lg: 960px;
    --bk-breakpoint-xl: 1200px;
    --bk-dialog-width-sm: 400px;
    --bk-dialog-width-md: 560px;
    --bk-dialog-width-lg: 800px;
    --bk-drawer-size-sm: 320px;
    --bk-drawer-size-md: 400px;
    --bk-drawer-size-lg: 560px;
    --bk-avatar-size-xs: 20px;
    --bk-avatar-size-sm: 24px;
    --bk-avatar-size-md: 32px;
    --bk-avatar-size-lg: 40px;
    --bk-avatar-size-xl: 56px;
    /* Anchored popups. Widths: tooltip, menu and chart tooltip, popover and toast. Heights: select list, menu, popover */
    /* Below this viewport width a popover or menu opens as a bottom sheet (0 = never). Read once when it opens. */
    --bk-sheet-below: 40rem;
    --bk-popup-min-width: 180px;
    --bk-popup-width-sm: 280px;
    --bk-popup-width-md: 320px;
    --bk-popup-width-lg: 360px;
    --bk-popup-width-xl: 460px;  /* a menu of long entries: a name with a second line */
    --bk-popup-height-sm: 320px;
    --bk-popup-height-md: 360px;
    --bk-popup-height-lg: 480px;

    /*
     * App frame (bk-shell-app). The frame exists once per app, so its values are global; the shell
     * only reads them. Widths: --bk-width-sidebar, --bk-width-panel (aside), --bk-width-page (page
     * max width). The tokens of the frame below are optional: this file does not declare them, and the
     * shell reads each with its default. So a value of the app in :root also reaches a shell inside a
     * scope root (data-theme, data-bk-scope), and the defaults still follow the knobs of that scope.
     *   --bk-height-header       header height (unset: --bk-control-md + --bk-space-5, 56px at the default scale)
     *   --bk-height-header-narrow  header height below the breakpoint of the shell (unset: --bk-height-header)
     *   --bk-app-breakpoint      shell width below which the navigation is a drawer (unset: 900px; the breakpoint attribute has priority)
     *   --bk-app-aside-breakpoint  shell width below which the aside is an overlay (unset: 1200px; aside-breakpoint has priority)
     *   --bk-height-header-nav   the nav row of nav-placement="below" (unset: --bk-height-header)
     *   --bk-app-bg              app background (unset: --bk-layer-base-bg)
     *   --bk-app-header-border, --bk-app-sidebar-border, --bk-app-statusbar-border  lines between the regions (unset: --bk-line)
     *   --bk-app-region-padding  header, sidebar, drawers (unset: --bk-space-4); below the breakpoint the optional
     *                            --bk-app-region-padding-narrow
     *   --bk-app-header-gap      (unset: --bk-space-3), --bk-app-header-end-gap (unset: --bk-space-cluster)
     *   --bk-app-nav-offset      top nav from the brand (unset: --bk-space-4)
     *   --bk-app-bar-padding-block  status bar, sidebar footer, drawer footer (unset: --bk-space-2)
     *   --bk-app-bar-font-size   footer, status bar (unset: --bk-type-small)
     *   --bk-app-statusbar-padding-inline  (unset: --bk-app-region-padding, in line with header and sidebar)
     *   --bk-app-statusbar-gap   facts side by side (unset: --bk-space-4)
     *   --bk-app-footer-padding-block  (unset: --bk-space-4)
     *   --bk-app-drawer-width    navigation drawer (unset: --bk-width-sidebar + --bk-space-8); the aside drawer is --bk-width-panel
     *   --bk-app-drawer-gap      (unset: --bk-space-4)
     *   --bk-app-centered-gap    bk-shell-centered (unset: --bk-space-components)
     *   --bk-app-aside-padding   (unset: --bk-space-5)
     *   --bk-app-aside-min, --bk-app-aside-max  an aside-resizable aside: the narrowest and widest the user can drag it (unset: 240px, 640px)
     *   --bk-app-page-padding-block-start, --bk-app-page-padding-block-end, --bk-app-page-padding-inline  (unset: --bk-space-8;
     *                            the inline one is also the padding of the footer)
     *   --bk-app-page-padding-inline-start  page padding beside the sidebar (unset: the inline one; without a line between them,
     *                            0px makes the padding of the sidebar the only gap)
     *   --bk-app-sidebar-border-width  width of the line after the sidebar (unset: --bk-border-width; 0px without a line)
     *   --bk-app-page-padding-narrow  page padding below the breakpoint (unset: --bk-space-4)
     *   --bk-app-page-gap        between the parts of a page (unset: --bk-space-components)
     *   --bk-app-header-bg       header background (unset: --bk-app-bg); glass: --bk-surface-glass
     *   --bk-app-header-backdrop header backdrop-filter (unset: none); glass: --bk-glass
     *   --bk-app-header-shadow   shadow under the header (unset: none)
     *   --bk-app-header-width    width of the header content, in the middle (unset: --bk-width-page in a page without
     *                            a sidebar, so the header lines up with the content; the full width in a workspace);
     *                            100% makes the header of a page as wide as the window
     *                            (not with a sidebar: the header then starts at the sidebar)
     *   --bk-app-centered-media-bg  media area of bk-shell-centered (unset: --bk-layer-sunken-bg)
     *   --bk-app-nav-panel-width  the column of the navigation panel (unset: --bk-width-sidebar)
     *   --bk-app-nav-panel-min, --bk-app-nav-panel-max  the narrowest and widest the user can drag it (unset: 200px, 480px)
     *   --bk-app-nav-panel-bg    its background (unset: --bk-app-content-bg, then --bk-app-bg); --bk-app-nav-panel-border  the line after it, its
     *                            drag edge (unset: --bk-line). With a panel, --bk-app-content-radius rounds the panel, not the content
     *   --bk-app-aside-bg        docked aside (unset: --bk-app-bg)
     *   --bk-app-aside-border    line before the aside (unset: --bk-line)
     *   --bk-app-footer-border   line above the footer (unset: --bk-line)
     *   --bk-app-footer-bg       footer background (unset: transparent)
     *   --bk-app-content-bg      background of the main content (unset: the app background)
     *   --bk-app-frame-scheme    the colour scheme of the frame: header, sidebar, drawer of the modules and the ground
     *                            around the content (dark or light; unset: the scheme of the page)
     *   --bk-app-content-radius  its corner towards header and sidebar (unset: 0)
     *   --bk-app-footer-padding-inline  footer, for a page without padding of its own (unset: the page padding)
     *   --bk-app-statusbar-bg    status bar (unset: --bk-app-bg)
     *   --bk-app-bar-fg          text of footer and status bar (unset: --bk-text-muted)
     *   --bk-app-rail-width      collapsed sidebar (unset: icons stay where they are expanded)
     *   --bk-app-bottom-nav-*    bottom bar of nav-placement="bottom": bg (unset: the status bar bg), border
     *                            (unset: the status bar border), fg, current-fg, hover, pressed, height, icon-size,
     *                            font-size, gap (unset: the nav item values)
     */
    --bk-app-viewport-height: 100dvh; /* a frame the app lives in (embedded preview) sets its height */
    --bk-app-frame-width: none; /* centres the header content, and the body of an app with a sidebar */
    --bk-app-sidebar-bg: transparent;
    --bk-app-centered-width: var(--bk-dialog-width-sm); /* content column of bk-shell-centered */
  }


  /*
   * Derived colours. Declared on :root AND on every theme or scope root: the browser computes custom
   * properties where they are declared, so overriding a base colour on a subtree (data-theme or
   * data-bk-scope) re-derives everything inside it. Override any derived token directly if needed.
   */
  :root, [data-theme], [data-bk-scope], :is(:state(bk-scope)) {
    /* The neutral with its hue, also when the app gives a quiet hex colour (see hueSafe). Every formula reads it. */
    --_bk-neutral: ${hueSafe("var(--bk-neutral)")};
    /*
     * Sizes that scale with --bk-text-scale or --bk-radius-scale, and the tokens made from them. They are
     * declared here only, on every theme and scope root, so the knobs work on a subtree. To change one of
     * them for a subtree, set a knob, or set the token on the element that has data-theme or data-bk-scope:
     * a value from an ancestor does not pass a theme or scope root.
     */
    --bk-text-2xs: round(calc(11 * var(--bk-text-px) * var(--bk-text-scale)), 1px);
    --bk-text-xs: round(calc(12 * var(--bk-text-px) * var(--bk-text-scale)), 1px);
    --bk-text-sm: round(calc(13 * var(--bk-text-px) * var(--bk-text-scale)), 1px);
    --bk-text-md: round(calc(14 * var(--bk-text-px) * var(--bk-text-scale)), 1px);
    --bk-text-lg: round(calc(16 * var(--bk-text-px) * var(--bk-text-scale)), 1px);
    --bk-text-xl: round(calc(20 * var(--bk-text-px) * var(--bk-text-scale)), 1px);
    --bk-text-2xl: round(calc(24 * var(--bk-text-px) * var(--bk-text-scale)), 1px);
    --bk-text-3xl: round(calc(30 * var(--bk-text-px) * var(--bk-text-scale)), 1px);

    /* Type registers: name the role, not the size (headings, lead paragraphs, small print) */
    /*
     * The large headings grow with the width of their container (cqi; the viewport where no container is set)
     * when --bk-type-fluid is 1, up to a cap. With 0 they keep the size of the step.
     */
    --bk-type-display: round(clamp(calc(40 * var(--bk-text-px) * var(--bk-text-scale)), calc(40 * var(--bk-text-px) * var(--bk-text-scale) + var(--bk-type-fluid) * (2cqi - 10 * var(--bk-text-px) * var(--bk-text-scale))), calc((40 * var(--bk-text-px) + 12 * var(--bk-text-px) * var(--bk-type-fluid)) * var(--bk-text-scale))), 1px);
    --bk-type-h1: round(clamp(calc(30 * var(--bk-text-px) * var(--bk-text-scale)), calc(30 * var(--bk-text-px) * var(--bk-text-scale) + var(--bk-type-fluid) * (1.8cqi - 10 * var(--bk-text-px) * var(--bk-text-scale))), calc((30 * var(--bk-text-px) + 10 * var(--bk-text-px) * var(--bk-type-fluid)) * var(--bk-text-scale))), 1px);
    --bk-type-h2: round(clamp(calc(24 * var(--bk-text-px) * var(--bk-text-scale)), calc(24 * var(--bk-text-px) * var(--bk-text-scale) + var(--bk-type-fluid) * (1.5cqi - 8 * var(--bk-text-px) * var(--bk-text-scale))), calc((24 * var(--bk-text-px) + 11 * var(--bk-text-px) * var(--bk-type-fluid)) * var(--bk-text-scale))), 1px);
    --bk-type-h3: var(--bk-text-xl);
    --bk-type-page: var(--bk-text-2xl); /* title of an app page (page header): quieter than a document h1 */
    --bk-type-lead: var(--bk-text-lg);
    --bk-type-body: var(--bk-text-md);
    --bk-type-small: var(--bk-text-sm);
    --bk-heading-wrap: balance; /* text-wrap of headings: even lines, no single word on the last line */
    --bk-body-wrap: pretty; /* text-wrap of running text: no orphan on the last line */
    --bk-type-eyebrow: var(--bk-text-xs); /* uppercase eyebrows and group labels, with --bk-tracking-label */
    /*
     * Line heights in whole pixels: the leading of a role (--bk-leading-*) times the size of the text, rounded
     * up. A line of 19.5px puts all that follows on half a pixel, and edges and centred parts then blur. Use these
     * for line-height and for heights that follow a line; 1em is the size of the element that uses them.
     */
    --bk-line-height-body: round(up, calc(var(--bk-leading-body) * 1em), 1px);
    --bk-line-height-tight: round(up, calc(var(--bk-leading-tight) * 1em), 1px);
    --bk-line-height-heading: round(up, calc(var(--bk-leading-heading) * 1em), 1px);
    --bk-line-height-display: round(up, calc(var(--bk-leading-display) * 1em), 1px);
    --bk-row-height: calc(32 * var(--bk-text-px) * var(--bk-text-scale) * var(--bk-control-scale)); /* minimum height of a selectable row at the default size */
    --bk-radius-xs: calc(4px * var(--bk-radius-scale));
    --bk-radius-sm: calc(6px * var(--bk-radius-scale));
    --bk-radius-md: calc(8px * var(--bk-radius-scale));
    --bk-radius-lg: calc(12px * var(--bk-radius-scale));
    --bk-radius-xl: calc(16px * var(--bk-radius-scale));
    /* Controls and icons are a whole, even number of pixels at every scale: an icon in the middle of a control then
       sits on whole pixels, and its lines are sharp (19.2px in 33.6px puts every icon on a different half pixel). */
    --bk-control-sm: max(round(calc(28 * var(--bk-text-px) * var(--bk-text-scale) * var(--bk-control-scale)), 2px), var(--bk-target-floor));
    --bk-control-md: max(round(calc(36 * var(--bk-text-px) * var(--bk-text-scale) * var(--bk-control-scale)), 2px), var(--bk-target-floor));
    --bk-control-lg: max(round(calc(44 * var(--bk-text-px) * var(--bk-text-scale) * var(--bk-control-scale)), 2px), var(--bk-target-floor));

    /* Icons grow with the text scale, like the controls they sit in */
    --bk-icon-xs: round(calc(12 * var(--bk-text-px) * var(--bk-text-scale)), 2px);
    --bk-icon-sm: round(calc(16 * var(--bk-text-px) * var(--bk-text-scale)), 2px);
    --bk-icon-md: round(calc(20 * var(--bk-text-px) * var(--bk-text-scale)), 2px);
    --bk-icon-lg: round(calc(24 * var(--bk-text-px) * var(--bk-text-scale)), 2px);
    --bk-icon-xl: round(calc(32 * var(--bk-text-px) * var(--bk-text-scale)), 2px);
    /* Icons inside controls, per control size: every control of one size shows the same icon size */
    --bk-control-icon-sm: var(--bk-icon-sm);
    --bk-control-icon-md: var(--bk-icon-sm);
    --bk-control-icon-lg: var(--bk-icon-md);
    --bk-row-radius: var(--bk-radius-row, var(--bk-radius-sm));
    /* Space and motion (they scale with --bk-space-scale and --bk-motion), and the tokens made from them */
    --bk-space-1: calc(4px * var(--bk-space-scale));
    --bk-space-5: calc(20px * var(--bk-space-scale));
    --bk-space-2: calc(8px * var(--bk-space-scale));
    --bk-space-6: calc(24px * var(--bk-space-scale));
    --bk-duration-fast: calc(120ms * var(--bk-motion));
    --bk-space-16: calc(64px * var(--bk-space-scale));
    --bk-space-10: calc(40px * var(--bk-space-scale));
    --bk-space-12: calc(48px * var(--bk-space-scale));
    --bk-space-3: calc(12px * var(--bk-space-scale));
    --bk-space-4: calc(16px * var(--bk-space-scale));
    --bk-duration: calc(200ms * var(--bk-motion));
    --bk-duration-slow: calc(320ms * var(--bk-motion));
    --bk-space-8: calc(32px * var(--bk-space-scale));
    --bk-space-2-5: calc(10px * var(--bk-space-scale));
    --bk-space-1-5: calc(6px * var(--bk-space-scale));
    --bk-space-0: calc(2px * var(--bk-space-scale));
    --bk-space-inline: var(--bk-space-2);   /* icon to label, items in a row */
    --bk-space-cluster: var(--bk-space-2);  /* buttons in a group, chips */
    --bk-space-lines: var(--bk-space-1);    /* lines of one block: a caption and its content */
    --bk-space-flow: var(--bk-space-4);     /* paragraphs, form fields */
    --bk-space-components: var(--bk-space-6); /* cards, tables, figures in a page */
    /*
     * Optional --bk-page-space: the length unit of a reading page's inner rhythm, usually --bk-space-4.
     * Titles use one unit, hero groups two, container groups 2.5, section content three and media rows four.
     * It stays undeclared so each relationship keeps its ordinary app default when the knob is absent.
     * The owner sets it on a scope root; component tokens still have priority. Outer band padding is separate.
     */
    /* Page sections. A scale above 1 grows with the width: on a phone the bands keep the base step. */
    --bk-space-section: round(min(calc(var(--bk-space-12) * var(--bk-section-scale)), max(var(--bk-space-12), 6cqi)), 1px);
    --bk-row-pad: var(--bk-space-2); /* block padding of a row */
    --bk-row-pad-inline: var(--bk-space-2);
    --bk-row-gap: var(--bk-space-inline); /* icon, label and trailing content */
    --bk-row-spacing: var(--bk-space-0); /* between rows, so adjacent highlights stay apart */
    /* Lightness of the base at this level: --bk-bg-light/-dark on the page; one level up, the colour
       of a raised surface (white in light mode, one lift lighter in dark mode). The content of an overlay is
       above level 1 (a popover: 2): in light mode the base stays white, so every light token is that of level 1. */
    --bk-base-light: min(1, calc(var(--bk-bg-light) + var(--bk-level) * (1 - var(--bk-bg-light))));
    --bk-base-dark: calc(var(--bk-bg-dark) + var(--bk-level) * var(--bk-surface-lift));
    /* Hue and chroma of the light page (--bk-canvas) and of the dark page and the text (--bk-ink); default: tints of the neutral.
       The formula caps the chroma, so a page stays a page (and its greys keep their contrast) with any colour.
       --bk-canvas-chroma scales it: by default the light page takes only a hint of the canvas. */
    --bk-canvas-tint: oklch(from ${hueSafe("var(--bk-canvas, oklch(from var(--_bk-neutral) l calc(c * 0.15) h))")} l calc(min(c, 0.035) * var(--bk-canvas-chroma)) h);
    --bk-ink-tint: oklch(from ${hueSafe("var(--bk-ink, oklch(from var(--_bk-neutral) l calc(c * 0.5) h))")} l min(c, 0.07) h);
    /*
     * The roles stay the same in both themes: the canvas is the page, the ink the text. A base colour
     * can be light-dark(light, dark): every formula takes the value of its theme.
     * The canvas as the dark page: little chroma, and least for yellow, olive and orange, which turn
     * brown and look dirty when they are dark. Cool hues (navy, petrol, violet) keep more.
     * A dark band (bk-page-section band="ink") sets --bk-dark-true: 1 and keeps the chroma of its colour.
     * The optional knob --bk-canvas-vivid: 1 keeps the full chroma of the canvas: a page in the colour of the brand.
     */
    --bk-canvas-dark: oklch(from ${hueSafe("var(--bk-canvas, oklch(from var(--_bk-neutral) l calc(c * 0.5) h))")} l calc(min(c, calc(0.035 + 0.035 * var(--bk-dark-true, 0) + 0.4 * var(--bk-canvas-vivid, 0))) * (max(var(--bk-dark-true, 0), var(--bk-canvas-vivid, 0)) + (1 - max(var(--bk-dark-true, 0), var(--bk-canvas-vivid, 0))) * (1 - 0.8 * max(0, cos((h - 85) * 1deg))))) h);
    /* The dark values of some roles, in both themes: the dark theme takes them, and the media surfaces
       (--bk-media-*) take them in the light theme too. */
    --bk-dark-text: oklch(from ${hueSafe("var(--bk-ink, oklch(from var(--_bk-neutral) l calc(c * 0.5) h))")} max(0.93, l) calc(min(c, 0.025) * (1 - 0.8 * max(0, cos((h - 85) * 1deg)))) h);
    --bk-dark-text-muted: oklch(from var(--_bk-neutral) max(calc(0.74 + 0.1 * var(--bk-contrast)), calc(var(--bk-base-dark) + 0.52)) calc(c * 0.8) h);
    /* Surfaces, page background up to floating layers */
    --bk-bg: light-dark(oklch(from var(--bk-canvas-tint) var(--bk-base-light) c h), oklch(from var(--bk-canvas-dark) var(--bk-base-dark) c h));
    /* The ground under the content: the colour of the surface that the content stands on. Each container (a card, a
       panel, a surface, a dialog, a band with a background) sets it to its own background, so a halo, a ring or a gap
       of a chart or a diagram takes the colour of what is behind it. */
    --bk-ground: var(--bk-bg);
    --bk-surface: light-dark(oklch(from var(--_bk-neutral) 1 0 h), oklch(from var(--bk-canvas-dark) calc(var(--bk-base-dark) + var(--bk-surface-lift)) min(calc(c * 1.2), calc(0.045 + max(0, c - 0.045) * var(--bk-canvas-vivid, 0))) h));
    --bk-surface-2: light-dark(oklch(from var(--bk-canvas-tint) calc(var(--bk-base-light) - 0.02) min(calc(c * 1.67), 0.025) h), oklch(from var(--bk-canvas-dark) calc(var(--bk-base-dark) + 0.08) min(calc(c * 1.3), calc(0.045 + max(0, c - 0.045) * var(--bk-canvas-vivid, 0))) h));
    --bk-surface-3: light-dark(oklch(from var(--bk-canvas-tint) calc(var(--bk-base-light) - 0.055) min(calc(c * 2.33), 0.03) h), oklch(from var(--bk-canvas-dark) calc(var(--bk-base-dark) + 0.13) min(calc(c * 1.5), calc(0.045 + max(0, c - 0.045) * var(--bk-canvas-vivid, 0))) h));
    --bk-surface-float: light-dark(oklch(from var(--_bk-neutral) 1 0 h), oklch(from var(--bk-canvas-dark) calc(var(--bk-base-dark) + 2 * var(--bk-surface-lift)) min(calc(c * 1.3), calc(0.045 + max(0, c - 0.045) * var(--bk-canvas-vivid, 0))) h));
    --bk-scrim: light-dark(oklch(from var(--_bk-neutral) 0.2 c h / 0.4), oklch(0 0 0 / 0.6));

    /* Fill behind progress: meter, progress bar, switch when off */
    --bk-track: var(--bk-surface-3);

    /* Count badges */
    --bk-count-bg: var(--bk-surface-3);
    --bk-count-fg: var(--bk-text-muted);
    --bk-count-selected-bg: var(--bk-accent-soft);
    --bk-count-selected-fg: var(--bk-accent-text);

    /* Text */
    /* Headings take the ink in light (its own colour, at most L 0.3), the text colour in dark. */
    --bk-text-heading: light-dark(oklch(from ${hueSafe("var(--bk-ink, var(--bk-text))")} min(l, 0.3) min(c, 0.12) h), var(--bk-text));
    /* Text in light takes the ink; text in dark the canvas. Muted text in dark stays clear of a lighter dark page. */
    --bk-text: light-dark(oklch(from var(--bk-ink-tint) 0.22 min(calc(c * 1.6), 0.09) h), var(--bk-dark-text));
    --bk-text-muted: light-dark(oklch(from var(--_bk-neutral) min(calc(0.46 - 0.1 * var(--bk-contrast)), calc(var(--bk-base-light) - 0.525)) c h), var(--bk-dark-text-muted));
    --bk-text-faint: light-dark(oklch(from var(--_bk-neutral) min(calc(0.53 - 0.12 * var(--bk-contrast)), calc(var(--bk-base-light) - 0.455)) calc(c * 0.8) h), oklch(from var(--_bk-neutral) max(calc(0.64 + 0.14 * var(--bk-contrast)), calc(var(--bk-base-dark) + 0.5)) calc(c * 0.8) h)); /* >= 4.5:1 on surface: placeholders */

    /* Lines. --bk-line-strength-used: the line strength in effect; --bk-contrast: 1 makes it at least 2. */
    --bk-line-strength-used: calc(var(--bk-line-strength) + var(--bk-contrast) * max(0, 2 - var(--bk-line-strength)));
    --bk-line: light-dark(oklch(from var(--_bk-neutral) calc((var(--bk-base-light) - 0.075 * var(--bk-line-strength-used)) + (0.2 - (var(--bk-base-light) - 0.075 * var(--bk-line-strength-used))) * var(--bk-line-translucent)) calc(c * 0.35) h / calc(1 - var(--bk-line-translucent) * (1 - 0.075 * var(--bk-line-strength-used) / (var(--bk-base-light) - 0.2)))), oklch(from var(--_bk-neutral) calc((var(--bk-base-dark) + 0.14 * var(--bk-line-strength-used)) + (0.98 - (var(--bk-base-dark) + 0.14 * var(--bk-line-strength-used))) * var(--bk-line-translucent)) calc(c * 0.65) h / calc(1 - var(--bk-line-translucent) * (1 - 0.14 * var(--bk-line-strength-used) / (0.98 - var(--bk-base-dark))))));
    --bk-line-strong: light-dark(oklch(from var(--_bk-neutral) min(calc(0.64 - 0.14 * var(--bk-contrast)), calc(var(--bk-base-light) - 0.345)) calc(c * 0.7) h), oklch(from var(--_bk-neutral) max(calc(0.53 + 0.12 * var(--bk-contrast)), calc(var(--bk-base-dark) + 0.39)) calc(c * 0.8) h)); /* >= 3:1 on surface: the border of fields, checkboxes, outline buttons and segmented tracks */
    --bk-line-mid: light-dark(oklch(from var(--_bk-neutral) calc((var(--bk-base-light) - 0.145 * var(--bk-line-strength-used)) + (0.2 - (var(--bk-base-light) - 0.145 * var(--bk-line-strength-used))) * var(--bk-line-translucent)) calc(c * 0.5) h / calc(1 - var(--bk-line-translucent) * (1 - 0.145 * var(--bk-line-strength-used) / (var(--bk-base-light) - 0.2)))), oklch(from var(--_bk-neutral) calc((var(--bk-base-dark) + 0.23 * var(--bk-line-strength-used)) + (0.98 - (var(--bk-base-dark) + 0.23 * var(--bk-line-strength-used))) * var(--bk-line-translucent)) calc(c * 0.8) h / calc(1 - var(--bk-line-translucent) * (1 - 0.23 * var(--bk-line-strength-used) / (0.98 - var(--bk-base-dark)))))); /* frames of elements identified by their content: keycaps, dashed areas, table cells */
    /* Scroll bars: thin, no arrow buttons, in line colours. scrollbar-color inherits, also into shadow roots;
       the block sets it here so a theme or scope root computes it again. */
    --bk-scrollbar-thumb: var(--bk-line-mid);
    --bk-scrollbar-track: transparent;
    scrollbar-color: var(--bk-scrollbar-thumb) var(--bk-scrollbar-track);
    --bk-line-hover: light-dark(oklch(from var(--_bk-neutral) calc(var(--bk-base-light) - 0.3) calc(c * 0.8) h), oklch(from var(--_bk-neutral) calc(var(--bk-base-dark) + 0.34) calc(c * 0.8) h)); /* hovered border of fields, checkboxes, switches: clearly stronger than --bk-line-strong */
    --bk-model-part: light-dark(oklch(from var(--_bk-neutral) calc(var(--bk-base-light) - 0.21) calc(c * 0.6) h), oklch(from var(--_bk-neutral) calc(var(--bk-base-dark) + 0.45) calc(c * 0.6) h)); /* a 3D part on the bed: a mid grey, lighter than --bk-line-strong in light; the light of the scene brightens it */

    --bk-line-ink: light-dark(oklch(from var(--_bk-neutral) 0.2 c h / calc(0.16 + 0.14 * var(--bk-contrast))), oklch(1 0 0 / calc(0.18 + 0.14 * var(--bk-contrast)))); /* edge over content: a colour stays clean, white shows on a light page and black on a dark one */

    /* Interaction overlays, layered over any surface */
    --bk-hover: light-dark(oklch(from var(--_bk-neutral) 0.2 c h / 0.05), oklch(1 0 0 / 0.06));
    --bk-thumb: oklch(1 0 0); /* knobs on tracks (switch) */
    --bk-pressed: light-dark(oklch(from var(--_bk-neutral) 0.2 c h / 0.1), oklch(1 0 0 / 0.11));
    /* Neutral selected state (current row, chosen item): stronger than hover, never reads as the accent */
    --bk-selected: light-dark(oklch(from var(--_bk-neutral) 0.2 c h / 0.08), oklch(1 0 0 / 0.1));

    /* Translucent surface for sticky bars; pair with backdrop-filter: var(--bk-glass) */
    --bk-surface-glass: oklch(from var(--bk-surface) l c h / 0.78);

    /* Media viewer (lightbox, video): dark in both themes, so photos look the same in light and dark.
       The surfaces take the colours of the dark theme of the app (its canvas, ink and lightness knobs). */
    --bk-media-backdrop: oklch(from var(--bk-canvas-dark) var(--bk-bg-dark) c h / 0.94);
    --bk-on-media: var(--bk-dark-text);
    --bk-on-media-muted: var(--bk-dark-text-muted);
    /* The result of something on a picture (in focus, failed): light in both themes, as the text on media. */
    --bk-on-media-success: oklch(from var(--bk-success) 0.84 c h);
    --bk-on-media-danger: oklch(from var(--bk-danger) 0.76 c h);
    /* Buttons over media, with --bk-glass: 2.5 lifts above the dark page, in both themes. */
    --bk-media-control-bg: oklch(from var(--bk-canvas-dark) calc(var(--bk-base-dark) + 2.5 * var(--bk-surface-lift)) min(calc(c * 1.3), calc(0.045 + max(0, c - 0.045) * var(--bk-canvas-vivid, 0))) h / 0.72);
    --bk-media-line: light-dark(transparent, var(--bk-line)); /* edge of a media surface: a dark page is as dark as the surface */

    /*
     * Elevation. One light straight above: a level at distance d casts a contact shadow
     * (y d/4, blur d/2) and an ambient one (y d, blur 2.5d, spread -d/2); d = 4, 12, 32px.
     * Intensity grows with the level and is stronger in dark, where floating layers also get a
     * 1px inset highlight on their top edge (transparent in light, so the value stays one list).
     */
${elevation()}

    /*
     * Layers: what components use. Each bundles background, border and shadow, so you restyle the whole
     * depth model here (or with the knobs above) and every component follows.
     *   sunken   wells, tracks, disabled fields      raised   cards, panels, segmented thumb
     *   base     the page                            overlay  menus, popovers, listboxes, toasts
     *   sticky   app header / sidebar bars           modal    dialogs, drawers, command palette
     * A modal layer starts at the base again: the backdrop hides the page, so a dialog has the colour of the page
     * base, and a card in it has the colour of a card on the page. The overlay layer has no backdrop, so it is one
     * step lighter than the raised layer.
     * A sunken band of a page (bk-page-section, bk-page-footer) is a tray under the cards on it. In dark it is
     * darker than the page, so the cards on it stay the lighter layer (--bk-layer-sunken-band-bg). It goes at most
     * 0.04 below the page and stops at 0.12; a page darker than 0.14 gets a step of 0.02.
     */
    --bk-layer-border: var(--bk-line);
    --bk-layer-sunken-bg: var(--bk-surface-2);
    --bk-layer-sunken-band-bg: light-dark(var(--bk-surface-2), oklch(from var(--bk-canvas-dark) max(min(calc(var(--bk-base-dark) - 0.02), 0.12), calc(var(--bk-base-dark) - 0.04)) c h));
    --bk-layer-base-bg: var(--bk-bg);
    --bk-layer-sticky-bg: var(--bk-surface);
    --bk-layer-sticky-border: var(--bk-line);
    --bk-layer-raised-bg: var(--bk-surface);
    --bk-layer-raised-border: var(--bk-layer-border);
    --bk-layer-raised-shadow: var(--bk-elev-1);
    --bk-layer-overlay-bg: var(--bk-surface-float);
    --bk-layer-overlay-border: var(--bk-layer-border);
    --bk-layer-overlay-shadow: var(--bk-elev-2);
    --bk-layer-modal-bg: var(--bk-surface);
    --bk-layer-modal-border: var(--bk-layer-border);
    --bk-layer-modal-shadow: var(--bk-elev-3);

    /*
     * Backdrops: the colours for background layers of a band (--bk-page-section-backdrop, --bk-page-hero-bg). The app
     * draws the pattern or the gradient itself; these colours follow the theme and the scope of the band.
     *   --bk-backdrop-line   the lines and dots of a pattern (a grid, dots, crosses); follows --bk-line-strength and --bk-contrast
     *   --bk-backdrop-tint   the colour of a gradient (a fade, a glow, an angled tint): the soft accent
     *   --bk-backdrop-veil   the page colour over an image of the app: put it in front of the image
     *                        (background: var(--bk-backdrop-veil), url(paper.webp) center / cover)
     * Knob (optional): --bk-backdrop-veil-opacity (default 0.82). USAGE.md ("Backdrops") has the recipes.
     */
    --bk-backdrop-line: oklch(from var(--bk-line) l c h / calc(alpha * 0.5));
    --bk-backdrop-tint: var(--bk-accent-soft);
    --bk-backdrop-veil: linear-gradient(oklch(from var(--bk-bg) l c h / var(--bk-backdrop-veil-opacity, 0.82)) 0 0);

    /*
     * The checkerboard behind a transparent colour or image (an opacity preview, a swatch, a picture with alpha): one
     * background layer with its size. Put the colour in a layer above it:
     *   background: linear-gradient(var(--colour) 0 0), var(--bk-alpha-pattern);
     */
    --bk-alpha-pattern: repeating-conic-gradient(var(--bk-line-mid) 0 25%, transparent 0 50%) 0 0 / calc(2 * var(--bk-space-1-5)) calc(2 * var(--bk-space-1-5));


    /* Rings: shadows used as outlines (field focus halo, separation between overlapping items) */
    /* knob results: current item, field background */
    --bk-current-bg: color-mix(in oklch, var(--bk-surface-3), var(--bk-accent-soft) calc(var(--bk-current-tint) * 100%));
    --bk-current-fg: color-mix(in oklch, var(--bk-text), var(--bk-accent-text) calc(var(--bk-current-tint) * 100%));
    --bk-field-surface: color-mix(in oklch, var(--bk-surface), var(--bk-bg) calc(var(--bk-field-fill) * 100%));
    --bk-ring-focus: 0 0 0 3px oklch(from var(--bk-focus-color, var(--bk-accent-ring)) l c h / 0.14);
    /* The colour of the hint at the edge of a scroll area that has more content (bk-scroll): a shadow colour, not a box-shadow */
    --bk-shadow-edge: light-dark(oklch(from var(--_bk-neutral) 0.2 c h / calc(0.2 * var(--bk-shadow-strength))), oklch(0 0 0 / calc(0.45 * var(--bk-shadow-strength))));
    /* The small shadow of controls (fields, outline buttons, checkboxes): they sit a little above the surface */
    --bk-shadow-control: 0 1px 2px light-dark(oklch(from var(--_bk-neutral) 0.2 c h / calc(0.06 * var(--bk-shadow-strength) * var(--bk-control-shadow-strength))), oklch(0 0 0 / calc(0.3 * var(--bk-shadow-strength) * var(--bk-control-shadow-strength))));
    /* The ring that separates a mark from what it lies on (a badge, a dot): its width, and the ring on a raised layer. */
    --bk-ring-separator-width: 2px;
    --bk-ring-separator: 0 0 0 var(--bk-ring-separator-width) var(--bk-layer-raised-bg);

    /*
     * Each base colour X gives:
     *   --bk-X-solid   fill (buttons, solid chips, switch track, progress)
     *   --bk-on-X      text/icons on the solid fill
     *   --bk-X-hover   solid fill on hover
     *   --bk-X-soft    tinted background (soft chips, selected rows)
     *   --bk-X-text    readable text in that colour on surfaces
     */
    --bk-accent-solid: light-dark(oklch(from var(--bk-accent) clamp(calc(0.2 + 0.58 * var(--bk-accent-light)), l, calc(${cyan(0.56, 0.06)} + (0.92 - ${cyan(0.56, 0.06)}) * var(--bk-accent-light))) c h), oklch(from var(--bk-accent) ${accentDarkL} c h));
    /* focus ring and focused field border: the fill, darker when the fill is light (>= 3:1 on the page) */
    --bk-accent-ring: light-dark(oklch(from var(--bk-accent-solid) calc(l - 0.32 * var(--bk-accent-light)) c h), oklch(from var(--bk-accent-solid) max(l, calc(var(--bk-base-dark) + 0.48)) c h));
    --bk-on-accent: light-dark(oklch(from var(--bk-accent) calc(1 - 0.82 * var(--bk-accent-light)) calc(c * 0.2 * var(--bk-accent-light)) h), ${onAccentDark("var(--bk-accent)")});
    --bk-accent-hover: light-dark(oklch(from var(--bk-accent-solid) calc(l - 0.05 + 0.12 * clamp(0, (0.3 - l) * 100, 1)) c h), oklch(from var(--bk-accent-solid) ${darkStep(0.05)} c h));
    --bk-accent-soft: oklch(from var(--bk-accent-solid) calc(l + (0.85 - l) * var(--bk-tint)) calc(c * (1 + 0.2 * var(--bk-tint))) h / calc(0.1 * (1 + 0.8 * var(--bk-contrast)) * (1 + 1.15 * var(--bk-tint) * clamp(0, (0.62 - l) * 100, 1))));
    --bk-accent-text: light-dark(oklch(from var(--bk-accent) ${accentTextL} ${accentTextC} h), oklch(from var(--bk-accent) max(calc(0.8 + 0.1 * var(--bk-contrast)), calc(1.13 - l + 0.1 * var(--bk-contrast)), calc(var(--bk-base-dark) + 0.5)) c h));

    /* Press state of solid fills and links */
    --bk-accent-active: light-dark(oklch(from var(--bk-accent-solid) calc(l - 0.09 + 0.2 * clamp(0, (0.3 - l) * 100, 1)) c h), oklch(from var(--bk-accent-solid) ${darkStep(0.09)} c h));
    /*
     * Second accent: an optional base colour --bk-accent-2 (default: the accent). Same formulas and
     * the same limits as the accent, so --bk-on-accent stays readable on both ends of the gradient.
     */
    --bk-accent-2-solid: light-dark(oklch(from var(--bk-accent-2, var(--bk-accent)) clamp(calc(0.2 + 0.58 * var(--bk-accent-light)), l, calc(${cyan(0.56, 0.06)} + (0.92 - ${cyan(0.56, 0.06)}) * var(--bk-accent-light))) c h), oklch(from var(--bk-accent-2, var(--bk-accent)) ${accentDarkL} c h));
    --bk-on-accent-2: light-dark(oklch(from var(--bk-accent-2, var(--bk-accent)) calc(1 - 0.82 * var(--bk-accent-light)) calc(c * 0.2 * var(--bk-accent-light)) h), ${onAccentDark("var(--bk-accent-2, var(--bk-accent))")});
    --bk-accent-2-hover: light-dark(oklch(from var(--bk-accent-2-solid) calc(l - 0.05 + 0.12 * clamp(0, (0.3 - l) * 100, 1)) c h), oklch(from var(--bk-accent-2-solid) ${darkStep(0.05)} c h));
    --bk-accent-2-active: light-dark(oklch(from var(--bk-accent-2-solid) calc(l - 0.09 + 0.2 * clamp(0, (0.3 - l) * 100, 1)) c h), oklch(from var(--bk-accent-2-solid) ${darkStep(0.09)} c h));
    --bk-accent-2-soft: oklch(from var(--bk-accent-2-solid) calc(l + (0.85 - l) * var(--bk-tint)) calc(c * (1 + 0.2 * var(--bk-tint))) h / calc(0.1 * (1 + 0.8 * var(--bk-contrast)) * (1 + 1.15 * var(--bk-tint) * clamp(0, (0.62 - l) * 100, 1))));
    --bk-accent-2-text: light-dark(oklch(from var(--bk-accent-2, var(--bk-accent)) ${accentTextL} ${accentTextC} h), oklch(from var(--bk-accent-2, var(--bk-accent)) max(calc(0.8 + 0.1 * var(--bk-contrast)), calc(1.13 - l + 0.1 * var(--bk-contrast)), calc(var(--bk-base-dark) + 0.5)) c h));
    /* Third accent: an optional base colour --bk-accent-3 (default: the second accent). The formulas of the accent. */
    --bk-accent-3-solid: light-dark(oklch(from var(--bk-accent-3, var(--bk-accent-2, var(--bk-accent))) clamp(calc(0.2 + 0.58 * var(--bk-accent-light)), l, calc(${cyan(0.56, 0.06)} + (0.92 - ${cyan(0.56, 0.06)}) * var(--bk-accent-light))) c h), oklch(from var(--bk-accent-3, var(--bk-accent-2, var(--bk-accent))) ${accentDarkL} c h));
    --bk-on-accent-3: light-dark(oklch(from var(--bk-accent-3, var(--bk-accent-2, var(--bk-accent))) calc(1 - 0.82 * var(--bk-accent-light)) calc(c * 0.2 * var(--bk-accent-light)) h), ${onAccentDark("var(--bk-accent-3, var(--bk-accent-2, var(--bk-accent)))")});
    --bk-accent-3-hover: light-dark(oklch(from var(--bk-accent-3-solid) calc(l - 0.05 + 0.12 * clamp(0, (0.3 - l) * 100, 1)) c h), oklch(from var(--bk-accent-3-solid) ${darkStep(0.05)} c h));
    --bk-accent-3-active: light-dark(oklch(from var(--bk-accent-3-solid) calc(l - 0.09 + 0.2 * clamp(0, (0.3 - l) * 100, 1)) c h), oklch(from var(--bk-accent-3-solid) ${darkStep(0.09)} c h));
    --bk-accent-3-soft: oklch(from var(--bk-accent-3-solid) calc(l + (0.85 - l) * var(--bk-tint)) calc(c * (1 + 0.2 * var(--bk-tint))) h / calc(0.1 * (1 + 0.8 * var(--bk-contrast)) * (1 + 1.15 * var(--bk-tint) * clamp(0, (0.62 - l) * 100, 1))));
    --bk-accent-3-text: light-dark(oklch(from var(--bk-accent-3, var(--bk-accent-2, var(--bk-accent))) ${accentTextL} ${accentTextC} h), oklch(from var(--bk-accent-3, var(--bk-accent-2, var(--bk-accent))) max(calc(0.8 + 0.1 * var(--bk-contrast)), calc(1.13 - l + 0.1 * var(--bk-contrast)), calc(var(--bk-base-dark) + 0.5)) c h));
    /* Gradients from the accent to the second accent (fills: --bk-on-accent on top; text: on surfaces) */
    --bk-accent-gradient: linear-gradient(var(--bk-gradient-angle), var(--bk-accent-solid), var(--bk-accent-2-solid));
    --bk-accent-gradient-hover: linear-gradient(var(--bk-gradient-angle), var(--bk-accent-hover), var(--bk-accent-2-hover));
    /* Accent fill: flat, or the gradient with --bk-gradient: 1 (background shorthand values) */
    --bk-accent-fill: linear-gradient(var(--bk-gradient-angle), var(--bk-accent-solid), color-mix(in oklch, var(--bk-accent-solid), var(--bk-accent-2-solid) calc(var(--bk-gradient) * 100%)));
    --bk-accent-fill-hover: linear-gradient(var(--bk-gradient-angle), var(--bk-accent-hover), color-mix(in oklch, var(--bk-accent-hover), var(--bk-accent-2-hover) calc(var(--bk-gradient) * 100%)));
    --bk-accent-gradient-text: linear-gradient(var(--bk-gradient-angle), var(--bk-accent-text), var(--bk-accent-2-text));
    --bk-link: var(--bk-accent-text);
    --bk-link-hover: light-dark(oklch(from var(--bk-accent-text) calc(l - 0.08) c h), oklch(from var(--bk-accent-text) calc(l + 0.06) c h));

    --bk-success-solid: light-dark(oklch(from var(--bk-success) clamp(0.38, l, 0.5) c h), oklch(from var(--bk-success) clamp(0.66, l, 0.8) c h));
    --bk-on-success: light-dark(oklch(1 0 0), oklch(from var(--bk-success) 0.18 calc(c * 0.2) h));
    --bk-success-hover: light-dark(oklch(from var(--bk-success-solid) calc(l - 0.05) c h), oklch(from var(--bk-success-solid) calc(l + 0.05) c h));
    --bk-success-soft: oklch(from var(--bk-success-solid) calc(l + (0.85 - l) * var(--bk-tint)) calc(c * (1 + 0.2 * var(--bk-tint))) h / calc(0.1 * (1 + 0.8 * var(--bk-contrast)) * (1 + 1.15 * var(--bk-tint) * clamp(0, (0.62 - l) * 100, 1))));
    --bk-success-text: light-dark(oklch(from var(--bk-success) calc(0.42 - 0.05 * var(--bk-contrast)) c h), oklch(from var(--bk-success) 0.82 c h));

    /* Warning fills stay bright in both themes, so their text is dark in both */
    --bk-warning-solid: light-dark(oklch(from var(--bk-warning) clamp(0.7, l, 0.84) c h), oklch(from var(--bk-warning) clamp(0.74, l, 0.86) c h));
    --bk-on-warning: oklch(from var(--bk-warning) 0.22 calc(c * 0.3) h);
    --bk-warning-hover: oklch(from var(--bk-warning-solid) calc(l - 0.05) c h);
    --bk-warning-soft: oklch(from var(--bk-warning-solid) calc(l + (0.85 - l) * var(--bk-tint)) calc(c * (1 + 0.2 * var(--bk-tint))) h / calc(0.12 * (1 + 0.8 * var(--bk-contrast)) * (1 + 1.15 * var(--bk-tint) * clamp(0, (0.62 - l) * 100, 1))));
    --bk-warning-text: light-dark(oklch(from var(--bk-warning) calc(0.45 - 0.05 * var(--bk-contrast)) c h), oklch(from var(--bk-warning) 0.86 c h));

    --bk-danger-solid: light-dark(oklch(from var(--bk-danger) clamp(0.38, l, ${cyan(0.54, 0.05)}) c h), oklch(from var(--bk-danger) clamp(0.66, l, 0.8) c h));
    --bk-on-danger: light-dark(oklch(1 0 0), oklch(from var(--bk-danger) 0.18 calc(c * 0.2) h));
    --bk-danger-hover: light-dark(oklch(from var(--bk-danger-solid) calc(l - 0.05) c h), oklch(from var(--bk-danger-solid) calc(l + 0.05) c h));
    --bk-danger-soft: oklch(from var(--bk-danger-solid) calc(l + (0.85 - l) * var(--bk-tint)) calc(c * (1 + 0.2 * var(--bk-tint))) h / calc(0.1 * (1 + 0.8 * var(--bk-contrast)) * (1 + 1.15 * var(--bk-tint) * clamp(0, (0.62 - l) * 100, 1))));
    --bk-danger-text: light-dark(oklch(from var(--bk-danger) calc(0.46 - 0.05 * var(--bk-contrast)) c h), oklch(from var(--bk-danger) 0.8 c h));

    --bk-info-solid: light-dark(oklch(from var(--bk-info) clamp(0.38, l, 0.5) c h), oklch(from var(--bk-info) clamp(0.66, l, 0.8) c h));
    --bk-on-info: light-dark(oklch(1 0 0), oklch(from var(--bk-info) 0.18 calc(c * 0.2) h));
    --bk-info-hover: light-dark(oklch(from var(--bk-info-solid) calc(l - 0.05) c h), oklch(from var(--bk-info-solid) calc(l + 0.05) c h));
    --bk-info-soft: oklch(from var(--bk-info-solid) calc(l + (0.85 - l) * var(--bk-tint)) calc(c * (1 + 0.2 * var(--bk-tint))) h / calc(0.1 * (1 + 0.8 * var(--bk-contrast)) * (1 + 1.15 * var(--bk-tint) * clamp(0, (0.62 - l) * 100, 1))));
    --bk-info-text: light-dark(oklch(from var(--bk-info) calc(0.44 - 0.05 * var(--bk-contrast)) c h), oklch(from var(--bk-info) 0.84 c h));

    /*
     * Attention: an optional base colour --bk-attention (default: the accent) for "this waits for
     * you" (a question, an approval, something new), apart from warning (a risk). Same formulas and
     * limits as the other status colours, so white text on its fill keeps >= 4.5:1.
     */
    --bk-attention-solid: light-dark(oklch(from var(--bk-attention, var(--bk-accent-3, var(--bk-accent))) clamp(0.38, l, ${cyan(0.5, 0.05)}) c h), oklch(from var(--bk-attention, var(--bk-accent-3, var(--bk-accent))) clamp(0.66, l, 0.8) c h));
    --bk-on-attention: light-dark(oklch(1 0 0), oklch(from var(--bk-attention, var(--bk-accent-3, var(--bk-accent))) 0.18 calc(c * 0.2) h));
    --bk-attention-hover: light-dark(oklch(from var(--bk-attention-solid) calc(l - 0.05) c h), oklch(from var(--bk-attention-solid) calc(l + 0.05) c h));
    --bk-attention-soft: oklch(from var(--bk-attention-solid) calc(l + (0.85 - l) * var(--bk-tint)) calc(c * (1 + 0.2 * var(--bk-tint))) h / calc(0.1 * (1 + 0.8 * var(--bk-contrast)) * (1 + 1.15 * var(--bk-tint) * clamp(0, (0.62 - l) * 100, 1))));
    --bk-attention-text: light-dark(oklch(from var(--bk-attention, var(--bk-accent-3, var(--bk-accent))) calc(${cyan(0.46, 0.04)} - 0.05 * var(--bk-contrast)) c h), oklch(from var(--bk-attention, var(--bk-accent-3, var(--bk-accent))) 0.84 c h));

    /* Neutral as a tone (solid/soft buttons): a fill in the text colour, the surface on top */
    --bk-neutral-solid: light-dark(oklch(from var(--_bk-neutral) 0.28 calc(c * 0.8) h), oklch(from var(--_bk-neutral) 0.9 calc(c * 0.35) h));
    --bk-on-neutral: light-dark(oklch(1 0 0), oklch(from var(--_bk-neutral) 0.17 calc(c * 0.5) h));
    --bk-neutral-hover: light-dark(oklch(from var(--bk-neutral-solid) calc(l + 0.08) c h), oklch(from var(--bk-neutral-solid) calc(l - 0.06) c h));
    --bk-neutral-soft: oklch(from var(--bk-neutral-solid) l c h / calc(0.09 * (1 + 0.8 * var(--bk-contrast))));
    --bk-neutral-text: var(--bk-text);

    /* Category colours (the hue attribute of chips, badges, avatars, icon tiles) */
${hues()}

    /* Generic text on any solid status fill except warning (an accent fill has its own --bk-on-accent) */
    --bk-on-solid: light-dark(oklch(1 0 0), oklch(from var(--_bk-neutral) 0.17 calc(c * 0.5) h));

    --bk-focus-ring: var(--bk-focus-width) solid var(--bk-focus-color, var(--bk-accent-ring));
  }

  /* scrollbar-width does not inherit: every element of the light DOM (components set it in their shadow roots). */
  :root, :root * { scrollbar-width: var(--bk-scrollbar-width, thin); }

  :root[data-theme="light"], [data-theme="light"] { color-scheme: light; }
  :root[data-theme="dark"], [data-theme="dark"] { color-scheme: dark; }

  /* Also on the scope roots: they compute the durations again from --bk-motion. */
  @media (prefers-reduced-motion: reduce) {
    :root, [data-theme], [data-bk-scope], :is(:state(bk-scope)) { --bk-duration-fast: 0ms; --bk-duration: 0ms; --bk-duration-slow: 0ms; }
  }

  /* More contrast: the knob, so every derived colour follows (an app can also set it). */
  @media (prefers-contrast: more) {
    :root { --bk-contrast: 1; }
  }

  /*
   * The page of an app frame (bk-shell-app, bk-shell-centered, bk-shell-sites): no margin of the browser, so a sticky
   * part does not move by it when the page scrolls, and the background of the app also beyond the frame (overscroll).
   * A page that only embeds some elements keeps its own body.
   * :has() is on the styled element itself, never before a descendant ("html:has(…) body"): with a descendant,
   * Chromium calculates the styles of all cells of the document again after each small change in the page.
   */
  html:has(:is(bk-shell-app, bk-shell-centered, bk-shell-sites)) { background: var(--bk-bg); }
  body:has(:is(bk-shell-app, bk-shell-centered, bk-shell-sites)) { margin: 0; color: var(--bk-text); font-family: var(--bk-font); }

  /* Print: an element with data-print="hide" (a toolbar, the buttons of a form) stays on screen only. */
  @media print { [data-print="hide"] { display: none; } }

  /* A modal is open (bk-dialog sets the attribute): the page does not scroll behind it and does not jump. The gutter
     stays only where a scroll bar was ("gutter"): a page without one does not get narrower. Scroll anchoring is off,
     so a change behind the modal does not move the position. */
  html[data-bk-scroll-locked] { overflow: hidden; overflow-anchor: none; }
  html[data-bk-scroll-locked="gutter"] { scrollbar-gutter: stable; }

  /* Touch: every target is at least 44px (WCAG 2.5.5). Components extend the hit area, not the visible control. */
  @media (pointer: coarse) {
    :root { --bk-target-min: 44px; --bk-field-font-min: 16px; } /* iOS zooms into a field with text below 16px */
  }
}
${plainLinkCss}`;

/**
 * Puts the tokens into the document once, as the FIRST `<style>` in `<head>`. Called by every
 * component module; safe to call again.
 *
 * Being first matters: it declares `@layer bk.tokens` before any app layer, which makes it the
 * lowest layer of all, and unlayered CSS beats every layer. So whatever an app writes (plain CSS,
 * its own @layer, Tailwind) overrides these defaults. A page that already links dist/tokens.css
 * (marked with `data-bk-tokens`) keeps its own tokens. A page whose bundler put tokens.css into its own
 * stylesheet without the attribute keeps them too: the function finds the marker `--bk-tokens-loaded`
 * on the root and adds nothing.
 */
export function adoptTokens(doc: Document | undefined = globalThis.document) {
  if (!doc?.head || doc.querySelector("[data-bk-tokens]")) return;
  // A bundler (Vite) can put tokens.css into its own stylesheet and drop the attribute: the marker of the tokens shows it.
  if (doc.defaultView?.getComputedStyle(doc.documentElement).getPropertyValue("--bk-tokens-loaded").trim()) return;
  const style = doc.createElement("style");
  style.setAttribute("data-bk-tokens", "");
  style.textContent = tokensCss;
  doc.head.prepend(style);
}
