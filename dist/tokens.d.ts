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
 *   --bk-media-backdrop, --bk-on-media(-muted)  image/video viewer, in the dark theme of the app in both themes;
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
export declare const defaultHues: readonly ["#396ed6", "#eb6834", "#00a470", "#c08204", "#d86d96", "#008300", "#6250d6", "#e34948"];
export declare const defaultBaseColors: {
    readonly accent: "oklch(0.55 0.2 264)";
    readonly neutral: "oklch(0.55 0.006 286)";
    readonly success: "oklch(0.58 0.15 150)";
    readonly warning: "oklch(0.78 0.15 75)";
    readonly danger: "oklch(0.58 0.2 25)";
    readonly info: "oklch(0.6 0.13 235)";
};
export declare const tokensCss: string;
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
export declare function adoptTokens(doc?: Document | undefined): void;
//# sourceMappingURL=tokens.d.ts.map