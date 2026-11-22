/**
 * Design tokens: the single source of truth for every --bk-* custom property.
 *
 * Two tiers, both overridable by apps:
 *   1. Global tokens (this file): --bk-accent, --bk-surface, --bk-radius-md, ... retheme everything.
 *   2. Component tokens: `--bk-<component>-<property>`, e.g. `--bk-button-radius` or
 *      --bk-button-accent-solid. Each falls back to a global token and is documented with @cssprop
 *      on its component. Set them on :root or on the element (`bk-button { ... }`).
 *
 * Importing any component puts these tokens into the document (see adoptTokens). `npm run build`
 * also writes them to `dist/tokens.css` for pages that want them before JavaScript runs; link it
 * with `<link rel="stylesheet" href=".../tokens.css" data-bk-tokens>` as the first stylesheet.
 *
 * Colours use `light-dark()`, so a theme is just a `color-scheme`: the page follows the OS unless
 * an element (usually `<html>`) carries `data-theme="light"` or `data-theme="dark"`. Themes nest:
 * any subtree can set its own `data-theme`.
 *
 * Contrast guarantees (checked by tokens.test.ts for a sweep of brand colours and neutrals, both
 * themes): --bk-text >= 7:1 on --bk-surface; --bk-text-muted/-faint >= 4.5:1 on bg, surface,
 * surface-2 and surface-float; --bk-on-X >= 4.5:1 on --bk-X-solid and --bk-X-hover; --bk-X-text
 * >= 4.5:1 on the surface and on --bk-X-soft; the focus ring (--bk-accent-solid) and
 * --bk-line-strong (input borders) >= 3:1 against the surface.
 *
 * Beyond colours:
 *   --bk-icon-sm|md|lg         icon sizes, scale with --bk-text-scale like text and controls
 *   --bk-border-width          every hairline; --bk-indicator-width  bars on current tabs and nav items
 *   --bk-row-height            minimum height of selectable rows (menu items, listbox and select options)
 *   --bk-target-min            smallest interactive target (WCAG 2.5.8)
 *   --bk-track                 fill behind progress (meter, progress bar, switch when off)
 *   --bk-count-*               count badges in tabs, segments, nav items and buttons
 *   --bk-popup-width-sm|md|lg|xl, --bk-popup-height-sm|md|lg, --bk-popup-min-width  anchored popups
 *   --bk-focus-offset-inset    negative outline offset for items inside clipping lists/menus
 *   --bk-selected              neutral selected state (current row/item), distinct from --bk-accent-soft
 *   --bk-line-mid              softer frame for buttons, keycaps, dashed areas (not needed to identify them, so < 3:1 is fine)
 *   --bk-line-hover            hovered field border, stronger than --bk-line-strong
 *   --bk-blur-scrim, --bk-glass  backdrop-filter values: behind modals / under translucent sticky
 *                              bars (with background: var(--bk-surface-glass))
 *   --bk-z-sticky, --bk-z-dropdown  stacking for content outside the top layer
 *   --bk-shadow-control        small shadow under fields, outline buttons and checkboxes
 *   --bk-elev-1..3             contact + ambient shadow per level; in dark, levels 2 and 3 add an
 *                              inset 1px top highlight (always a valid box-shadow list)
 *   --bk-media-backdrop, --bk-on-media(-muted)  image/video viewer, dark in both themes;
 *                              --bk-media-control-bg  translucent round buttons over the media
 *                              --bk-media-line  edge of such a surface, shows on a dark page only
 */
/**
 * The six base colours and their defaults. Two more are optional and default to the accent:
 * `--bk-accent-2` (a second accent for gradients and highlights) and `--bk-attention` (the tone
 * `attention`: something waits for the user). Every other colour token is derived from them.
 * Palette presets (palettes.ts) are sets of these.
 */
export declare const defaultBaseColors: {
    readonly accent: "oklch(0.205 0 0)";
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
 * (marked with `data-bk-tokens`) is left alone.
 */
export declare function adoptTokens(doc?: Document | undefined): void;
//# sourceMappingURL=tokens.d.ts.map