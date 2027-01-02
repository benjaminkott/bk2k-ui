import { plainLinkCss } from "./internal/link-styles.js";
const defaultHues = ["#396ed6", "#eb6834", "#00a470", "#c08204", "#d86d96", "#008300", "#6250d6", "#e34948"];
const defaultBaseColors = {
  accent: "oklch(0.55 0.2 264)",
  // indigo: the accents show at a glance; an app sets its brand colour
  neutral: "oklch(0.55 0.006 286)",
  // hue + chroma tint of all greys; chroma 0 = pure grey
  success: "oklch(0.58 0.15 150)",
  warning: "oklch(0.78 0.15 75)",
  danger: "oklch(0.58 0.2 25)",
  info: "oklch(0.6 0.13 235)"
};
const ELEVATION = {
  distance: [4, 12, 32],
  light: { contact: [0.07, 0.07, 0.08], ambient: [0.04, 0.12, 0.2], highlight: [0, 0, 0] },
  dark: { contact: [0.3, 0.35, 0.4], ambient: [0.4, 0.55, 0.7], highlight: [0, 0.06, 0.08] }
};
const cyan = (base, k) => `calc(${base} - ${k} * max(0, cos((h - 190) * 1deg)))`;
const accentTextL = `calc(min(l, ${cyan(0.48, 0.04)} + 0.045 * max(0, min(1, min(h - 15, 105 - h) / 30))) - 0.05 * var(--bk-contrast))`;
const accentTextC = "calc(c * (1 - 0.3 * max(0, min(1, (h - 32) / 50)) * max(0, min(1, (130 - h) / 20))))";
function elevation() {
  const px = (v) => v ? `${v}px` : "0";
  const ink = (light, dark) => `light-dark(oklch(from var(--_bk-neutral) 0.2 c h / calc(${light} * var(--bk-shadow-strength))), oklch(from var(--_bk-neutral) 0.1 calc(c * 0.5) h / calc(${dark} * var(--bk-shadow-strength))))`;
  const { distance: D, light: L, dark: K } = ELEVATION;
  return D.map((d, i) => {
    const layers = [
      `0 ${px(d / 4)} ${px(d / 2)} ${ink(L.contact[i], K.contact[i])}`,
      `0 ${px(d)} ${px(d * 2.5)} ${px(-d / 2)} ${ink(L.ambient[i], K.ambient[i])}`
    ];
    if (K.highlight[i])
      layers.unshift(`inset 0 1px 0 light-dark(transparent, oklch(from var(--_bk-neutral) 1 0 h / calc(${K.highlight[i]} * min(1, var(--bk-shadow-strength)))))`);
    return `    --bk-elev-${i + 1}: ${layers.join(", ")};`;
  }).join("\n");
}
const accentK = `calc(clamp(0, (c - 0.04) * 1000, 1) * (1 - var(--bk-accent-light)))`;
const accentDarkL = `calc(${accentK} * clamp(0.5, l, ${cyan(0.56, 0.06)}) + (1 - ${accentK}) * clamp(0.66, max(l, 1.13 - l), 0.92))`;
const onAccentDark = (base) => `oklch(from ${base} calc(${accentK} + (1 - ${accentK}) * 0.18) calc(c * 0.2 * (1 - ${accentK})) h)`;
const darkStep = (d) => `calc(l + ${d} - ${2 * d} * clamp(0, (0.6 - l) * 100, 1))`;
const hueSafe = (colour) => `oklch(from oklab(from ${colour} l calc(a * 16) calc(b * 16)) l calc(c / 16) h)`;
function hues() {
  return defaultHues.map((_, i) => {
    const n = i + 1;
    const hue = `var(--bk-hue-${n})`;
    return [
      `    --bk-hue-${n}-solid: light-dark(oklch(from ${hue} clamp(0.38, l, ${cyan(0.5, 0.05)}) c h), oklch(from ${hue} clamp(0.66, l, 0.8) c h));`,
      `    --bk-on-hue-${n}: light-dark(oklch(1 0 0), oklch(from ${hue} 0.18 calc(c * 0.2) h));`,
      `    --bk-hue-${n}-soft: oklch(from var(--bk-hue-${n}-solid) calc(l + (0.85 - l) * var(--bk-tint)) calc(c * (1 + 0.2 * var(--bk-tint))) h / calc(0.12 * (1 + 0.8 * var(--bk-contrast)) * (1 + 1.15 * var(--bk-tint) * clamp(0, (0.62 - l) * 100, 1))));`,
      `    --bk-hue-${n}-text: light-dark(oklch(from ${hue} calc(${cyan(0.46, 0.04)} - 0.05 * var(--bk-contrast)) c h), oklch(from ${hue} 0.84 c h));`
    ].join("\n");
  }).join("\n");
}
const tokensCss = String.raw`
@layer bk.tokens {
  :root {
    color-scheme: light dark;
    --bk-tokens-loaded: yes;
    --bk-accent: ${defaultBaseColors.accent};
    --bk-neutral: ${defaultBaseColors.neutral};
    --bk-success: ${defaultBaseColors.success};
    --bk-warning: ${defaultBaseColors.warning};
    --bk-danger: ${defaultBaseColors.danger};
    --bk-info: ${defaultBaseColors.info};
${defaultHues.map((h, i) => `    --bk-hue-${i + 1}: ${h};`).join("\n")}
    --bk-shadow-strength: 1.5;
    --bk-surface-lift: 0.06;
    --bk-level: 0;
    --bk-bg-light: 0.985;
    --bk-bg-dark: 0.15;
    --bk-radius-scale: 1.4;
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
    --bk-font: "Inter Variable", "Inter", system-ui, -apple-system, "Segoe UI", sans-serif;
    --bk-font-mono: "JetBrains Mono Variable", "JetBrains Mono", ui-monospace, "SF Mono", Menlo, Consolas, monospace;
    --bk-text-scale: 1;
    --bk-text-px: calc(1rem / 16);
    --bk-leading: 1.5;
    --bk-leading-tight: 1.25;
    --bk-leading-solid: 1;
    --bk-leading-display: 1.1;
    --bk-leading-heading: 1.25;
    --bk-leading-body: var(--bk-leading);
    --bk-tracking-display: -0.02em;
    --bk-tracking-heading: -0.02em;
    --bk-tracking-body: 0;
    --bk-tracking-label: 0.06em;
    --bk-measure-prose: 68ch;
    --bk-measure-lead: 56ch;
    --bk-measure-display: 24ch;
    --bk-measure-heading: 36ch;
    --bk-measure-subtitle: 76ch;
    --bk-measure-min: 16ch;
    --bk-weight-thin: 200;
    --bk-weight-light: 300;
    --bk-weight-regular: 400;
    --bk-weight-medium: 500;
    --bk-weight-semibold: 600;
    --bk-weight-bold: 700;
    --bk-weight-extrabold: 800;
    --bk-radius-full: 999px;
    --bk-border-width: 1px;
    --bk-indicator-width: 2px;
    --bk-target-min: 24px;
    --bk-safe-top: env(safe-area-inset-top, 0px);
    --bk-safe-bottom: env(safe-area-inset-bottom, 0px);
    --bk-safe-start: env(safe-area-inset-left, 0px);
    --bk-safe-end: env(safe-area-inset-right, 0px);
    --bk-window-controls-start: min(env(titlebar-area-height, 0px), env(titlebar-area-x, 0px) * 999);
    --bk-window-controls-end: min(env(titlebar-area-height, 0px), max(0px, 100vw - env(titlebar-area-x, 0px) - env(titlebar-area-width, 100vw)) * 999);
    --bk-keyboard-inset: 0px;
    --bk-loading-delay: 200ms;
    --bk-loading-min: 400ms;
    --bk-target-floor: 24px;
    --bk-count-size: round(calc(18 * var(--bk-text-px)), 1px);
    --bk-count-padding: 5px;
    --bk-focus-width: 2px;
    --bk-focus-offset: 2px;
    --bk-disabled-opacity: 0.5;
    --bk-focus-offset-inset: -2px;
    --bk-blur-scrim: blur(3px);
    --bk-glass: blur(14px) saturate(1.4);
    --bk-ease: cubic-bezier(0.2, 0, 0, 1);
    --bk-ease-enter: cubic-bezier(0, 0, 0, 1);
    --bk-ease-exit: cubic-bezier(0.3, 0, 1, 1);
    --bk-ease-emphasized: cubic-bezier(0.05, 0.7, 0.1, 1);
    --bk-z-sticky: 10;
    --bk-z-dropdown: 100;
    --bk-width-page: 1200px;
    --bk-width-narrow: 720px;
    --bk-width-wide: 1440px;
    --bk-width-sidebar: 248px;
    --bk-width-panel: 320px;
    --bk-width-2xs: 8rem;
    --bk-width-xs: 10rem;
    --bk-width-sm: 12.5rem;
    --bk-width-md: 15rem;
    --bk-width-lg: 20rem;
    --bk-width-xl: 25rem;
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
    --bk-sheet-below: 40rem;
    --bk-popup-min-width: 180px;
    --bk-popup-width-sm: 280px;
    --bk-popup-width-md: 320px;
    --bk-popup-width-lg: 360px;
    --bk-popup-width-xl: 460px;
    --bk-popup-height-sm: 320px;
    --bk-popup-height-md: 360px;
    --bk-popup-height-lg: 480px;
    --bk-app-viewport-height: 100dvh;
    --bk-app-frame-width: none;
    --bk-app-sidebar-bg: transparent;
    --bk-app-centered-width: var(--bk-dialog-width-sm);
  }
  :root, [data-theme], [data-bk-scope], :is(:state(bk-scope)) {
    --_bk-neutral: ${hueSafe("var(--bk-neutral)")};
    --bk-text-2xs: round(calc(11 * var(--bk-text-px) * var(--bk-text-scale)), 1px);
    --bk-text-xs: round(calc(12 * var(--bk-text-px) * var(--bk-text-scale)), 1px);
    --bk-text-sm: round(calc(13 * var(--bk-text-px) * var(--bk-text-scale)), 1px);
    --bk-text-md: round(calc(14 * var(--bk-text-px) * var(--bk-text-scale)), 1px);
    --bk-text-lg: round(calc(16 * var(--bk-text-px) * var(--bk-text-scale)), 1px);
    --bk-text-xl: round(calc(20 * var(--bk-text-px) * var(--bk-text-scale)), 1px);
    --bk-text-2xl: round(calc(24 * var(--bk-text-px) * var(--bk-text-scale)), 1px);
    --bk-text-3xl: round(calc(30 * var(--bk-text-px) * var(--bk-text-scale)), 1px);
    --bk-type-display: round(clamp(calc(40 * var(--bk-text-px) * var(--bk-text-scale)), calc(40 * var(--bk-text-px) * var(--bk-text-scale) + var(--bk-type-fluid) * (2cqi - 10 * var(--bk-text-px) * var(--bk-text-scale))), calc((40 * var(--bk-text-px) + 12 * var(--bk-text-px) * var(--bk-type-fluid)) * var(--bk-text-scale))), 1px);
    --bk-type-h1: round(clamp(calc(30 * var(--bk-text-px) * var(--bk-text-scale)), calc(30 * var(--bk-text-px) * var(--bk-text-scale) + var(--bk-type-fluid) * (1.8cqi - 10 * var(--bk-text-px) * var(--bk-text-scale))), calc((30 * var(--bk-text-px) + 10 * var(--bk-text-px) * var(--bk-type-fluid)) * var(--bk-text-scale))), 1px);
    --bk-type-h2: round(clamp(calc(24 * var(--bk-text-px) * var(--bk-text-scale)), calc(24 * var(--bk-text-px) * var(--bk-text-scale) + var(--bk-type-fluid) * (1.5cqi - 8 * var(--bk-text-px) * var(--bk-text-scale))), calc((24 * var(--bk-text-px) + 11 * var(--bk-text-px) * var(--bk-type-fluid)) * var(--bk-text-scale))), 1px);
    --bk-type-h3: var(--bk-text-xl);
    --bk-type-page: var(--bk-text-2xl);
    --bk-type-lead: var(--bk-text-lg);
    --bk-type-body: var(--bk-text-md);
    --bk-type-small: var(--bk-text-sm);
    --bk-heading-wrap: balance;
    --bk-body-wrap: pretty;
    --bk-type-eyebrow: var(--bk-text-xs);
    --bk-line-height-body: round(up, calc(var(--bk-leading-body) * 1em), 1px);
    --bk-line-height-tight: round(up, calc(var(--bk-leading-tight) * 1em), 1px);
    --bk-line-height-heading: round(up, calc(var(--bk-leading-heading) * 1em), 1px);
    --bk-line-height-display: round(up, calc(var(--bk-leading-display) * 1em), 1px);
    --bk-row-height: calc(32 * var(--bk-text-px) * var(--bk-text-scale) * var(--bk-control-scale));
    --bk-radius-xs: calc(4px * var(--bk-radius-scale));
    --bk-radius-sm: calc(6px * var(--bk-radius-scale));
    --bk-radius-md: calc(8px * var(--bk-radius-scale));
    --bk-radius-lg: calc(12px * var(--bk-radius-scale));
    --bk-radius-xl: calc(16px * var(--bk-radius-scale));
    --bk-control-sm: max(round(calc(28 * var(--bk-text-px) * var(--bk-text-scale) * var(--bk-control-scale)), 2px), var(--bk-target-floor));
    --bk-control-md: max(round(calc(36 * var(--bk-text-px) * var(--bk-text-scale) * var(--bk-control-scale)), 2px), var(--bk-target-floor));
    --bk-control-lg: max(round(calc(44 * var(--bk-text-px) * var(--bk-text-scale) * var(--bk-control-scale)), 2px), var(--bk-target-floor));
    --bk-icon-xs: round(calc(12 * var(--bk-text-px) * var(--bk-text-scale)), 2px);
    --bk-icon-sm: round(calc(16 * var(--bk-text-px) * var(--bk-text-scale)), 2px);
    --bk-icon-md: round(calc(20 * var(--bk-text-px) * var(--bk-text-scale)), 2px);
    --bk-icon-lg: round(calc(24 * var(--bk-text-px) * var(--bk-text-scale)), 2px);
    --bk-icon-xl: round(calc(32 * var(--bk-text-px) * var(--bk-text-scale)), 2px);
    --bk-control-icon-sm: var(--bk-icon-sm);
    --bk-control-icon-md: var(--bk-icon-sm);
    --bk-control-icon-lg: var(--bk-icon-md);
    --bk-row-radius: var(--bk-radius-row, var(--bk-radius-sm));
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
    --bk-space-inline: var(--bk-space-2);
    --bk-space-cluster: var(--bk-space-2);
    --bk-space-lines: var(--bk-space-1);
    --bk-space-flow: var(--bk-space-4);
    --bk-space-components: var(--bk-space-6);
    --bk-space-section: round(min(calc(var(--bk-space-12) * var(--bk-section-scale)), max(var(--bk-space-12), 6cqi)), 1px);
    --bk-row-pad: var(--bk-space-2);
    --bk-row-pad-inline: var(--bk-space-2);
    --bk-row-gap: var(--bk-space-inline);
    --bk-row-spacing: var(--bk-space-0);
    --bk-base-light: min(1, calc(var(--bk-bg-light) + var(--bk-level) * (1 - var(--bk-bg-light))));
    --bk-base-dark: calc(var(--bk-bg-dark) + var(--bk-level) * var(--bk-surface-lift));
    --bk-canvas-tint: oklch(from ${hueSafe("var(--bk-canvas, oklch(from var(--_bk-neutral) l calc(c * 0.15) h))")} l calc(min(c, 0.035) * var(--bk-canvas-chroma)) h);
    --bk-ink-tint: oklch(from ${hueSafe("var(--bk-ink, oklch(from var(--_bk-neutral) l calc(c * 0.5) h))")} l min(c, 0.07) h);
    --bk-canvas-dark: oklch(from ${hueSafe("var(--bk-canvas, oklch(from var(--_bk-neutral) l calc(c * 0.5) h))")} l calc(min(c, calc(0.035 + 0.035 * var(--bk-dark-true, 0) + 0.4 * var(--bk-canvas-vivid, 0))) * (max(var(--bk-dark-true, 0), var(--bk-canvas-vivid, 0)) + (1 - max(var(--bk-dark-true, 0), var(--bk-canvas-vivid, 0))) * (1 - 0.8 * max(0, cos((h - 85) * 1deg))))) h);
    --bk-dark-text: oklch(from ${hueSafe("var(--bk-ink, oklch(from var(--_bk-neutral) l calc(c * 0.5) h))")} max(0.93, l) calc(min(c, 0.025) * (1 - 0.8 * max(0, cos((h - 85) * 1deg)))) h);
    --bk-dark-text-muted: oklch(from var(--_bk-neutral) max(calc(0.74 + 0.1 * var(--bk-contrast)), calc(var(--bk-base-dark) + 0.52)) calc(c * 0.8) h);
    --bk-bg: light-dark(oklch(from var(--bk-canvas-tint) var(--bk-base-light) c h), oklch(from var(--bk-canvas-dark) var(--bk-base-dark) c h));
    --bk-ground: var(--bk-bg);
    --bk-surface: light-dark(oklch(from var(--_bk-neutral) 1 0 h), oklch(from var(--bk-canvas-dark) calc(var(--bk-base-dark) + var(--bk-surface-lift)) min(calc(c * 1.2), calc(0.045 + max(0, c - 0.045) * var(--bk-canvas-vivid, 0))) h));
    --bk-surface-2: light-dark(oklch(from var(--bk-canvas-tint) calc(var(--bk-base-light) - 0.02) min(calc(c * 1.67), 0.025) h), oklch(from var(--bk-canvas-dark) calc(var(--bk-base-dark) + 0.08) min(calc(c * 1.3), calc(0.045 + max(0, c - 0.045) * var(--bk-canvas-vivid, 0))) h));
    --bk-surface-3: light-dark(oklch(from var(--bk-canvas-tint) calc(var(--bk-base-light) - 0.055) min(calc(c * 2.33), 0.03) h), oklch(from var(--bk-canvas-dark) calc(var(--bk-base-dark) + 0.13) min(calc(c * 1.5), calc(0.045 + max(0, c - 0.045) * var(--bk-canvas-vivid, 0))) h));
    --bk-surface-float: light-dark(oklch(from var(--_bk-neutral) 1 0 h), oklch(from var(--bk-canvas-dark) calc(var(--bk-base-dark) + 2 * var(--bk-surface-lift)) min(calc(c * 1.3), calc(0.045 + max(0, c - 0.045) * var(--bk-canvas-vivid, 0))) h));
    --bk-scrim: light-dark(oklch(from var(--_bk-neutral) 0.2 c h / 0.4), oklch(0 0 0 / 0.6));
    --bk-track: var(--bk-surface-3);
    --bk-count-bg: var(--bk-surface-3);
    --bk-count-fg: var(--bk-text-muted);
    --bk-count-selected-bg: var(--bk-accent-soft);
    --bk-count-selected-fg: var(--bk-accent-text);
    --bk-text-heading: light-dark(oklch(from ${hueSafe("var(--bk-ink, var(--bk-text))")} min(l, 0.3) min(c, 0.12) h), var(--bk-text));
    --bk-text: light-dark(oklch(from var(--bk-ink-tint) 0.22 min(calc(c * 1.6), 0.09) h), var(--bk-dark-text));
    --bk-text-muted: light-dark(oklch(from var(--_bk-neutral) min(calc(0.46 - 0.1 * var(--bk-contrast)), calc(var(--bk-base-light) - 0.525)) c h), var(--bk-dark-text-muted));
    --bk-text-faint: light-dark(oklch(from var(--_bk-neutral) min(calc(0.53 - 0.12 * var(--bk-contrast)), calc(var(--bk-base-light) - 0.455)) calc(c * 0.8) h), oklch(from var(--_bk-neutral) max(calc(0.64 + 0.14 * var(--bk-contrast)), calc(var(--bk-base-dark) + 0.5)) calc(c * 0.8) h));
    --bk-line-strength-used: calc(var(--bk-line-strength) + var(--bk-contrast) * max(0, 2 - var(--bk-line-strength)));
    --bk-line: light-dark(oklch(from var(--_bk-neutral) calc((var(--bk-base-light) - 0.075 * var(--bk-line-strength-used)) + (0.2 - (var(--bk-base-light) - 0.075 * var(--bk-line-strength-used))) * var(--bk-line-translucent)) calc(c * 0.35) h / calc(1 - var(--bk-line-translucent) * (1 - 0.075 * var(--bk-line-strength-used) / (var(--bk-base-light) - 0.2)))), oklch(from var(--_bk-neutral) calc((var(--bk-base-dark) + 0.14 * var(--bk-line-strength-used)) + (0.98 - (var(--bk-base-dark) + 0.14 * var(--bk-line-strength-used))) * var(--bk-line-translucent)) calc(c * 0.65) h / calc(1 - var(--bk-line-translucent) * (1 - 0.14 * var(--bk-line-strength-used) / (0.98 - var(--bk-base-dark))))));
    --bk-line-strong: light-dark(oklch(from var(--_bk-neutral) min(calc(0.64 - 0.14 * var(--bk-contrast)), calc(var(--bk-base-light) - 0.345)) calc(c * 0.7) h), oklch(from var(--_bk-neutral) max(calc(0.53 + 0.12 * var(--bk-contrast)), calc(var(--bk-base-dark) + 0.39)) calc(c * 0.8) h));
    --bk-line-mid: light-dark(oklch(from var(--_bk-neutral) calc((var(--bk-base-light) - 0.145 * var(--bk-line-strength-used)) + (0.2 - (var(--bk-base-light) - 0.145 * var(--bk-line-strength-used))) * var(--bk-line-translucent)) calc(c * 0.5) h / calc(1 - var(--bk-line-translucent) * (1 - 0.145 * var(--bk-line-strength-used) / (var(--bk-base-light) - 0.2)))), oklch(from var(--_bk-neutral) calc((var(--bk-base-dark) + 0.23 * var(--bk-line-strength-used)) + (0.98 - (var(--bk-base-dark) + 0.23 * var(--bk-line-strength-used))) * var(--bk-line-translucent)) calc(c * 0.8) h / calc(1 - var(--bk-line-translucent) * (1 - 0.23 * var(--bk-line-strength-used) / (0.98 - var(--bk-base-dark))))));
    --bk-scrollbar-thumb: var(--bk-line-mid);
    --bk-scrollbar-track: transparent;
    scrollbar-color: var(--bk-scrollbar-thumb) var(--bk-scrollbar-track);
    --bk-line-hover: light-dark(oklch(from var(--_bk-neutral) calc(var(--bk-base-light) - 0.3) calc(c * 0.8) h), oklch(from var(--_bk-neutral) calc(var(--bk-base-dark) + 0.34) calc(c * 0.8) h));
    --bk-model-part: light-dark(oklch(from var(--_bk-neutral) calc(var(--bk-base-light) - 0.21) calc(c * 0.6) h), oklch(from var(--_bk-neutral) calc(var(--bk-base-dark) + 0.45) calc(c * 0.6) h));
    --bk-line-ink: light-dark(oklch(from var(--_bk-neutral) 0.2 c h / calc(0.16 + 0.14 * var(--bk-contrast))), oklch(1 0 0 / calc(0.18 + 0.14 * var(--bk-contrast))));
    --bk-hover: light-dark(oklch(from var(--_bk-neutral) 0.2 c h / 0.05), oklch(1 0 0 / 0.06));
    --bk-thumb: oklch(1 0 0);
    --bk-pressed: light-dark(oklch(from var(--_bk-neutral) 0.2 c h / 0.1), oklch(1 0 0 / 0.11));
    --bk-selected: light-dark(oklch(from var(--_bk-neutral) 0.2 c h / 0.08), oklch(1 0 0 / 0.1));
    --bk-surface-glass: oklch(from var(--bk-surface) l c h / 0.78);
    --bk-media-backdrop: oklch(from var(--bk-canvas-dark) var(--bk-bg-dark) c h / 0.94);
    --bk-on-media: var(--bk-dark-text);
    --bk-on-media-muted: var(--bk-dark-text-muted);
    --bk-on-media-success: oklch(from var(--bk-success) 0.84 c h);
    --bk-on-media-danger: oklch(from var(--bk-danger) 0.76 c h);
    --bk-media-control-bg: oklch(from var(--bk-canvas-dark) calc(var(--bk-base-dark) + 2.5 * var(--bk-surface-lift)) min(calc(c * 1.3), calc(0.045 + max(0, c - 0.045) * var(--bk-canvas-vivid, 0))) h / 0.72);
    --bk-media-line: light-dark(transparent, var(--bk-line));
${elevation()}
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
    --bk-backdrop-line: oklch(from var(--bk-line) l c h / calc(alpha * 0.5));
    --bk-backdrop-tint: var(--bk-accent-soft);
    --bk-backdrop-veil: linear-gradient(oklch(from var(--bk-bg) l c h / var(--bk-backdrop-veil-opacity, 0.82)) 0 0);
    --bk-alpha-pattern: repeating-conic-gradient(var(--bk-line-mid) 0 25%, transparent 0 50%) 0 0 / calc(2 * var(--bk-space-1-5)) calc(2 * var(--bk-space-1-5));
    --bk-current-bg: color-mix(in oklch, var(--bk-surface-3), var(--bk-accent-soft) calc(var(--bk-current-tint) * 100%));
    --bk-current-fg: color-mix(in oklch, var(--bk-text), var(--bk-accent-text) calc(var(--bk-current-tint) * 100%));
    --bk-field-surface: color-mix(in oklch, var(--bk-surface), var(--bk-bg) calc(var(--bk-field-fill) * 100%));
    --bk-ring-focus: 0 0 0 3px oklch(from var(--bk-focus-color, var(--bk-accent-ring)) l c h / 0.14);
    --bk-shadow-edge: light-dark(oklch(from var(--_bk-neutral) 0.2 c h / calc(0.2 * var(--bk-shadow-strength))), oklch(0 0 0 / calc(0.45 * var(--bk-shadow-strength))));
    --bk-shadow-control: 0 1px 2px light-dark(oklch(from var(--_bk-neutral) 0.2 c h / calc(0.06 * var(--bk-shadow-strength) * var(--bk-control-shadow-strength))), oklch(0 0 0 / calc(0.3 * var(--bk-shadow-strength) * var(--bk-control-shadow-strength))));
    --bk-ring-separator-width: 2px;
    --bk-ring-separator: 0 0 0 var(--bk-ring-separator-width) var(--bk-layer-raised-bg);
    --bk-accent-solid: light-dark(oklch(from var(--bk-accent) clamp(calc(0.2 + 0.58 * var(--bk-accent-light)), l, calc(${cyan(0.56, 0.06)} + (0.92 - ${cyan(0.56, 0.06)}) * var(--bk-accent-light))) c h), oklch(from var(--bk-accent) ${accentDarkL} c h));
    --bk-accent-ring: light-dark(oklch(from var(--bk-accent-solid) calc(l - 0.32 * var(--bk-accent-light)) c h), oklch(from var(--bk-accent-solid) max(l, calc(var(--bk-base-dark) + 0.48)) c h));
    --bk-on-accent: light-dark(oklch(from var(--bk-accent) calc(1 - 0.82 * var(--bk-accent-light)) calc(c * 0.2 * var(--bk-accent-light)) h), ${onAccentDark("var(--bk-accent)")});
    --bk-accent-hover: light-dark(oklch(from var(--bk-accent-solid) calc(l - 0.05 + 0.12 * clamp(0, (0.3 - l) * 100, 1)) c h), oklch(from var(--bk-accent-solid) ${darkStep(0.05)} c h));
    --bk-accent-soft: oklch(from var(--bk-accent-solid) calc(l + (0.85 - l) * var(--bk-tint)) calc(c * (1 + 0.2 * var(--bk-tint))) h / calc(0.1 * (1 + 0.8 * var(--bk-contrast)) * (1 + 1.15 * var(--bk-tint) * clamp(0, (0.62 - l) * 100, 1))));
    --bk-accent-text: light-dark(oklch(from var(--bk-accent) ${accentTextL} ${accentTextC} h), oklch(from var(--bk-accent) max(calc(0.8 + 0.1 * var(--bk-contrast)), calc(1.13 - l + 0.1 * var(--bk-contrast)), calc(var(--bk-base-dark) + 0.5)) c h));
    --bk-accent-active: light-dark(oklch(from var(--bk-accent-solid) calc(l - 0.09 + 0.2 * clamp(0, (0.3 - l) * 100, 1)) c h), oklch(from var(--bk-accent-solid) ${darkStep(0.09)} c h));
    --bk-accent-2-solid: light-dark(oklch(from var(--bk-accent-2, var(--bk-accent)) clamp(calc(0.2 + 0.58 * var(--bk-accent-light)), l, calc(${cyan(0.56, 0.06)} + (0.92 - ${cyan(0.56, 0.06)}) * var(--bk-accent-light))) c h), oklch(from var(--bk-accent-2, var(--bk-accent)) ${accentDarkL} c h));
    --bk-on-accent-2: light-dark(oklch(from var(--bk-accent-2, var(--bk-accent)) calc(1 - 0.82 * var(--bk-accent-light)) calc(c * 0.2 * var(--bk-accent-light)) h), ${onAccentDark("var(--bk-accent-2, var(--bk-accent))")});
    --bk-accent-2-hover: light-dark(oklch(from var(--bk-accent-2-solid) calc(l - 0.05 + 0.12 * clamp(0, (0.3 - l) * 100, 1)) c h), oklch(from var(--bk-accent-2-solid) ${darkStep(0.05)} c h));
    --bk-accent-2-active: light-dark(oklch(from var(--bk-accent-2-solid) calc(l - 0.09 + 0.2 * clamp(0, (0.3 - l) * 100, 1)) c h), oklch(from var(--bk-accent-2-solid) ${darkStep(0.09)} c h));
    --bk-accent-2-soft: oklch(from var(--bk-accent-2-solid) calc(l + (0.85 - l) * var(--bk-tint)) calc(c * (1 + 0.2 * var(--bk-tint))) h / calc(0.1 * (1 + 0.8 * var(--bk-contrast)) * (1 + 1.15 * var(--bk-tint) * clamp(0, (0.62 - l) * 100, 1))));
    --bk-accent-2-text: light-dark(oklch(from var(--bk-accent-2, var(--bk-accent)) ${accentTextL} ${accentTextC} h), oklch(from var(--bk-accent-2, var(--bk-accent)) max(calc(0.8 + 0.1 * var(--bk-contrast)), calc(1.13 - l + 0.1 * var(--bk-contrast)), calc(var(--bk-base-dark) + 0.5)) c h));
    --bk-accent-3-solid: light-dark(oklch(from var(--bk-accent-3, var(--bk-accent-2, var(--bk-accent))) clamp(calc(0.2 + 0.58 * var(--bk-accent-light)), l, calc(${cyan(0.56, 0.06)} + (0.92 - ${cyan(0.56, 0.06)}) * var(--bk-accent-light))) c h), oklch(from var(--bk-accent-3, var(--bk-accent-2, var(--bk-accent))) ${accentDarkL} c h));
    --bk-on-accent-3: light-dark(oklch(from var(--bk-accent-3, var(--bk-accent-2, var(--bk-accent))) calc(1 - 0.82 * var(--bk-accent-light)) calc(c * 0.2 * var(--bk-accent-light)) h), ${onAccentDark("var(--bk-accent-3, var(--bk-accent-2, var(--bk-accent)))")});
    --bk-accent-3-hover: light-dark(oklch(from var(--bk-accent-3-solid) calc(l - 0.05 + 0.12 * clamp(0, (0.3 - l) * 100, 1)) c h), oklch(from var(--bk-accent-3-solid) ${darkStep(0.05)} c h));
    --bk-accent-3-active: light-dark(oklch(from var(--bk-accent-3-solid) calc(l - 0.09 + 0.2 * clamp(0, (0.3 - l) * 100, 1)) c h), oklch(from var(--bk-accent-3-solid) ${darkStep(0.09)} c h));
    --bk-accent-3-soft: oklch(from var(--bk-accent-3-solid) calc(l + (0.85 - l) * var(--bk-tint)) calc(c * (1 + 0.2 * var(--bk-tint))) h / calc(0.1 * (1 + 0.8 * var(--bk-contrast)) * (1 + 1.15 * var(--bk-tint) * clamp(0, (0.62 - l) * 100, 1))));
    --bk-accent-3-text: light-dark(oklch(from var(--bk-accent-3, var(--bk-accent-2, var(--bk-accent))) ${accentTextL} ${accentTextC} h), oklch(from var(--bk-accent-3, var(--bk-accent-2, var(--bk-accent))) max(calc(0.8 + 0.1 * var(--bk-contrast)), calc(1.13 - l + 0.1 * var(--bk-contrast)), calc(var(--bk-base-dark) + 0.5)) c h));
    --bk-accent-gradient: linear-gradient(var(--bk-gradient-angle), var(--bk-accent-solid), var(--bk-accent-2-solid));
    --bk-accent-gradient-hover: linear-gradient(var(--bk-gradient-angle), var(--bk-accent-hover), var(--bk-accent-2-hover));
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
    --bk-attention-solid: light-dark(oklch(from var(--bk-attention, var(--bk-accent-3, var(--bk-accent))) clamp(0.38, l, ${cyan(0.5, 0.05)}) c h), oklch(from var(--bk-attention, var(--bk-accent-3, var(--bk-accent))) clamp(0.66, l, 0.8) c h));
    --bk-on-attention: light-dark(oklch(1 0 0), oklch(from var(--bk-attention, var(--bk-accent-3, var(--bk-accent))) 0.18 calc(c * 0.2) h));
    --bk-attention-hover: light-dark(oklch(from var(--bk-attention-solid) calc(l - 0.05) c h), oklch(from var(--bk-attention-solid) calc(l + 0.05) c h));
    --bk-attention-soft: oklch(from var(--bk-attention-solid) calc(l + (0.85 - l) * var(--bk-tint)) calc(c * (1 + 0.2 * var(--bk-tint))) h / calc(0.1 * (1 + 0.8 * var(--bk-contrast)) * (1 + 1.15 * var(--bk-tint) * clamp(0, (0.62 - l) * 100, 1))));
    --bk-attention-text: light-dark(oklch(from var(--bk-attention, var(--bk-accent-3, var(--bk-accent))) calc(${cyan(0.46, 0.04)} - 0.05 * var(--bk-contrast)) c h), oklch(from var(--bk-attention, var(--bk-accent-3, var(--bk-accent))) 0.84 c h));
    --bk-neutral-solid: light-dark(oklch(from var(--_bk-neutral) 0.28 calc(c * 0.8) h), oklch(from var(--_bk-neutral) 0.9 calc(c * 0.35) h));
    --bk-on-neutral: light-dark(oklch(1 0 0), oklch(from var(--_bk-neutral) 0.17 calc(c * 0.5) h));
    --bk-neutral-hover: light-dark(oklch(from var(--bk-neutral-solid) calc(l + 0.08) c h), oklch(from var(--bk-neutral-solid) calc(l - 0.06) c h));
    --bk-neutral-soft: oklch(from var(--bk-neutral-solid) l c h / calc(0.09 * (1 + 0.8 * var(--bk-contrast))));
    --bk-neutral-text: var(--bk-text);
${hues()}
    --bk-on-solid: light-dark(oklch(1 0 0), oklch(from var(--_bk-neutral) 0.17 calc(c * 0.5) h));
    --bk-focus-ring: var(--bk-focus-width) solid var(--bk-focus-color, var(--bk-accent-ring));
  }
  :root, :root * { scrollbar-width: var(--bk-scrollbar-width, thin); }
  :root[data-theme="light"], [data-theme="light"] { color-scheme: light; }
  :root[data-theme="dark"], [data-theme="dark"] { color-scheme: dark; }
  @media (prefers-reduced-motion: reduce) {
    :root, [data-theme], [data-bk-scope], :is(:state(bk-scope)) { --bk-duration-fast: 0ms; --bk-duration: 0ms; --bk-duration-slow: 0ms; }
  }
  @media (prefers-contrast: more) {
    :root { --bk-contrast: 1; }
  }
  html:has(:is(bk-shell-app, bk-shell-centered, bk-shell-sites)) { background: var(--bk-bg); }
  body:has(:is(bk-shell-app, bk-shell-centered, bk-shell-sites)) { margin: 0; color: var(--bk-text); font-family: var(--bk-font); }
  @media print { [data-print="hide"] { display: none; } }
  html[data-bk-scroll-locked] { overflow: hidden; overflow-anchor: none; }
  html[data-bk-scroll-locked="gutter"] { scrollbar-gutter: stable; }
  @media (pointer: coarse) {
    :root { --bk-target-min: 44px; --bk-field-font-min: 16px; }
  }
}
${plainLinkCss}`;
function adoptTokens(doc = globalThis.document) {
  if (!doc?.head || doc.querySelector("[data-bk-tokens]"))
    return;
  if (doc.defaultView?.getComputedStyle(doc.documentElement).getPropertyValue("--bk-tokens-loaded").trim())
    return;
  const style = doc.createElement("style");
  style.setAttribute("data-bk-tokens", "");
  style.textContent = tokensCss;
  doc.head.prepend(style);
}
export {
  adoptTokens,
  defaultBaseColors,
  defaultHues,
  tokensCss
};
//# sourceMappingURL=tokens.js.map
