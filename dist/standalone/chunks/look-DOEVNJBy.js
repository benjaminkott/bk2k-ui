// dist/internal/link-styles.js
var e = "\n  color: var(--bk-link-fg, var(--bk-accent-text));\n  text-decoration: underline; text-decoration-color: var(--bk-link-underline, color-mix(in oklch, currentColor 35%, transparent));\n  text-underline-offset: var(--bk-link-underline-offset, 0.15em);\n  border-radius: var(--bk-link-radius, var(--bk-radius-sm)); outline: none;", t = "color: var(--bk-link-hover-fg, var(--bk-link-fg, var(--bk-accent-text))); text-decoration-color: currentColor;", n = "outline: var(--bk-focus-ring); outline-offset: var(--bk-focus-offset);", r = (e = "") => `:where(a[href]:not([data-row-link], bk-breadcrumbs > a, bk-page-footer-column > a, bk-shell-sites > a)${e})`, i = `
@layer bk.components {
  ${r()} {${e}
  }
  @media (hover: hover) { ${r(":hover")} { ${t} } }
  ${r(":focus-visible")} { ${n} }
  @media (forced-colors: active) { ${r()} { color: LinkText; } ${r(":focus-visible")} { outline-color: Highlight; } }
}
`, 
// dist/tokens.js
a = [
	"#396ed6",
	"#eb6834",
	"#00a470",
	"#c08204",
	"#d86d96",
	"#008300",
	"#6250d6",
	"#e34948"
], o = {
	accent: "oklch(0.55 0.2 264)",
	neutral: "oklch(0.55 0.006 286)",
	success: "oklch(0.58 0.15 150)",
	warning: "oklch(0.78 0.15 75)",
	danger: "oklch(0.58 0.2 25)",
	info: "oklch(0.6 0.13 235)"
}, s = {
	distance: [
		4,
		12,
		32
	],
	light: {
		contact: [
			.07,
			.07,
			.08
		],
		ambient: [
			.04,
			.12,
			.2
		],
		highlight: [
			0,
			0,
			0
		]
	},
	dark: {
		contact: [
			.3,
			.35,
			.4
		],
		ambient: [
			.4,
			.55,
			.7
		],
		highlight: [
			0,
			.06,
			.08
		]
	}
}, c = (e, t) => `calc(${e} - ${t} * max(0, cos((h - 190) * 1deg)))`, l = `calc(min(l, ${c(.48, .04)} + 0.045 * max(0, min(1, min(h - 15, 105 - h) / 30))) - 0.05 * var(--bk-contrast))`, u = "calc(c * (1 - 0.3 * max(0, min(1, (h - 32) / 50)) * max(0, min(1, (130 - h) / 20))))", d = "calc(clamp(0, (c - 0.04) * 1000, 1) * (1 - var(--bk-accent-light)))", f = `calc(${d} * clamp(0.5, l, ${c(.56, .06)}) + (1 - ${d}) * clamp(0.66, max(l, 1.13 - l), 0.92))`, p = (e) => `oklch(from ${e} calc(${d} + (1 - ${d}) * 0.18) calc(c * 0.2 * (1 - ${d})) h)`, m = (e) => `calc(l + ${e} - ${2 * e} * clamp(0, (0.6 - l) * 100, 1))`, h = (e) => `oklch(from oklab(from ${e} l calc(a * 16) calc(b * 16)) l calc(c / 16) h)`, g = String.raw`
@layer bk.tokens {
  :root {
    color-scheme: light dark;
    --bk-tokens-loaded: yes;
    --bk-accent: ${o.accent};
    --bk-neutral: ${o.neutral};
    --bk-success: ${o.success};
    --bk-warning: ${o.warning};
    --bk-danger: ${o.danger};
    --bk-info: ${o.info};
${a.map((e, t) => `    --bk-hue-${t + 1}: ${e};`).join("\n")}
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
    --_bk-neutral: ${h("var(--bk-neutral)")};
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
    --bk-canvas-tint: oklch(from ${h("var(--bk-canvas, oklch(from var(--_bk-neutral) l calc(c * 0.15) h))")} l calc(min(c, 0.035) * var(--bk-canvas-chroma)) h);
    --bk-ink-tint: oklch(from ${h("var(--bk-ink, oklch(from var(--_bk-neutral) l calc(c * 0.5) h))")} l min(c, 0.07) h);
    --bk-canvas-dark: oklch(from ${h("var(--bk-canvas, oklch(from var(--_bk-neutral) l calc(c * 0.5) h))")} l calc(min(c, calc(0.035 + 0.035 * var(--bk-dark-true, 0) + 0.4 * var(--bk-canvas-vivid, 0))) * (max(var(--bk-dark-true, 0), var(--bk-canvas-vivid, 0)) + (1 - max(var(--bk-dark-true, 0), var(--bk-canvas-vivid, 0))) * (1 - 0.8 * max(0, cos((h - 85) * 1deg))))) h);
    --bk-dark-text: oklch(from ${h("var(--bk-ink, oklch(from var(--_bk-neutral) l calc(c * 0.5) h))")} max(0.93, l) calc(min(c, 0.025) * (1 - 0.8 * max(0, cos((h - 85) * 1deg)))) h);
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
    --bk-text-heading: light-dark(oklch(from ${h("var(--bk-ink, var(--bk-text))")} min(l, 0.3) min(c, 0.12) h), var(--bk-text));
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
${function() {
	let e = (e) => e ? `${e}px` : "0", t = (e, t) => `light-dark(oklch(from var(--_bk-neutral) 0.2 c h / calc(${e} * var(--bk-shadow-strength))), oklch(from var(--_bk-neutral) 0.1 calc(c * 0.5) h / calc(${t} * var(--bk-shadow-strength))))`, { distance: n, light: r, dark: i } = s;
	return n.map((n, a) => {
		let o = [`0 ${e(n / 4)} ${e(n / 2)} ${t(r.contact[a], i.contact[a])}`, `0 ${e(n)} ${e(n * 2.5)} ${e(-n / 2)} ${t(r.ambient[a], i.ambient[a])}`];
		return i.highlight[a] && o.unshift(`inset 0 1px 0 light-dark(transparent, oklch(from var(--_bk-neutral) 1 0 h / calc(${i.highlight[a]} * min(1, var(--bk-shadow-strength)))))`), `    --bk-elev-${a + 1}: ${o.join(", ")};`;
	}).join("\n");
}()}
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
    --bk-accent-solid: light-dark(oklch(from var(--bk-accent) clamp(calc(0.2 + 0.58 * var(--bk-accent-light)), l, calc(${c(.56, .06)} + (0.92 - ${c(.56, .06)}) * var(--bk-accent-light))) c h), oklch(from var(--bk-accent) ${f} c h));
    --bk-accent-ring: light-dark(oklch(from var(--bk-accent-solid) calc(l - 0.32 * var(--bk-accent-light)) c h), oklch(from var(--bk-accent-solid) max(l, calc(var(--bk-base-dark) + 0.48)) c h));
    --bk-on-accent: light-dark(oklch(from var(--bk-accent) calc(1 - 0.82 * var(--bk-accent-light)) calc(c * 0.2 * var(--bk-accent-light)) h), ${p("var(--bk-accent)")});
    --bk-accent-hover: light-dark(oklch(from var(--bk-accent-solid) calc(l - 0.05 + 0.12 * clamp(0, (0.3 - l) * 100, 1)) c h), oklch(from var(--bk-accent-solid) ${m(.05)} c h));
    --bk-accent-soft: oklch(from var(--bk-accent-solid) calc(l + (0.85 - l) * var(--bk-tint)) calc(c * (1 + 0.2 * var(--bk-tint))) h / calc(0.1 * (1 + 0.8 * var(--bk-contrast)) * (1 + 1.15 * var(--bk-tint) * clamp(0, (0.62 - l) * 100, 1))));
    --bk-accent-text: light-dark(oklch(from var(--bk-accent) ${l} ${u} h), oklch(from var(--bk-accent) max(calc(0.8 + 0.1 * var(--bk-contrast)), calc(1.13 - l + 0.1 * var(--bk-contrast)), calc(var(--bk-base-dark) + 0.5)) c h));
    --bk-accent-active: light-dark(oklch(from var(--bk-accent-solid) calc(l - 0.09 + 0.2 * clamp(0, (0.3 - l) * 100, 1)) c h), oklch(from var(--bk-accent-solid) ${m(.09)} c h));
    --bk-accent-2-solid: light-dark(oklch(from var(--bk-accent-2, var(--bk-accent)) clamp(calc(0.2 + 0.58 * var(--bk-accent-light)), l, calc(${c(.56, .06)} + (0.92 - ${c(.56, .06)}) * var(--bk-accent-light))) c h), oklch(from var(--bk-accent-2, var(--bk-accent)) ${f} c h));
    --bk-on-accent-2: light-dark(oklch(from var(--bk-accent-2, var(--bk-accent)) calc(1 - 0.82 * var(--bk-accent-light)) calc(c * 0.2 * var(--bk-accent-light)) h), ${p("var(--bk-accent-2, var(--bk-accent))")});
    --bk-accent-2-hover: light-dark(oklch(from var(--bk-accent-2-solid) calc(l - 0.05 + 0.12 * clamp(0, (0.3 - l) * 100, 1)) c h), oklch(from var(--bk-accent-2-solid) ${m(.05)} c h));
    --bk-accent-2-active: light-dark(oklch(from var(--bk-accent-2-solid) calc(l - 0.09 + 0.2 * clamp(0, (0.3 - l) * 100, 1)) c h), oklch(from var(--bk-accent-2-solid) ${m(.09)} c h));
    --bk-accent-2-soft: oklch(from var(--bk-accent-2-solid) calc(l + (0.85 - l) * var(--bk-tint)) calc(c * (1 + 0.2 * var(--bk-tint))) h / calc(0.1 * (1 + 0.8 * var(--bk-contrast)) * (1 + 1.15 * var(--bk-tint) * clamp(0, (0.62 - l) * 100, 1))));
    --bk-accent-2-text: light-dark(oklch(from var(--bk-accent-2, var(--bk-accent)) ${l} ${u} h), oklch(from var(--bk-accent-2, var(--bk-accent)) max(calc(0.8 + 0.1 * var(--bk-contrast)), calc(1.13 - l + 0.1 * var(--bk-contrast)), calc(var(--bk-base-dark) + 0.5)) c h));
    --bk-accent-3-solid: light-dark(oklch(from var(--bk-accent-3, var(--bk-accent-2, var(--bk-accent))) clamp(calc(0.2 + 0.58 * var(--bk-accent-light)), l, calc(${c(.56, .06)} + (0.92 - ${c(.56, .06)}) * var(--bk-accent-light))) c h), oklch(from var(--bk-accent-3, var(--bk-accent-2, var(--bk-accent))) ${f} c h));
    --bk-on-accent-3: light-dark(oklch(from var(--bk-accent-3, var(--bk-accent-2, var(--bk-accent))) calc(1 - 0.82 * var(--bk-accent-light)) calc(c * 0.2 * var(--bk-accent-light)) h), ${p("var(--bk-accent-3, var(--bk-accent-2, var(--bk-accent)))")});
    --bk-accent-3-hover: light-dark(oklch(from var(--bk-accent-3-solid) calc(l - 0.05 + 0.12 * clamp(0, (0.3 - l) * 100, 1)) c h), oklch(from var(--bk-accent-3-solid) ${m(.05)} c h));
    --bk-accent-3-active: light-dark(oklch(from var(--bk-accent-3-solid) calc(l - 0.09 + 0.2 * clamp(0, (0.3 - l) * 100, 1)) c h), oklch(from var(--bk-accent-3-solid) ${m(.09)} c h));
    --bk-accent-3-soft: oklch(from var(--bk-accent-3-solid) calc(l + (0.85 - l) * var(--bk-tint)) calc(c * (1 + 0.2 * var(--bk-tint))) h / calc(0.1 * (1 + 0.8 * var(--bk-contrast)) * (1 + 1.15 * var(--bk-tint) * clamp(0, (0.62 - l) * 100, 1))));
    --bk-accent-3-text: light-dark(oklch(from var(--bk-accent-3, var(--bk-accent-2, var(--bk-accent))) ${l} ${u} h), oklch(from var(--bk-accent-3, var(--bk-accent-2, var(--bk-accent))) max(calc(0.8 + 0.1 * var(--bk-contrast)), calc(1.13 - l + 0.1 * var(--bk-contrast)), calc(var(--bk-base-dark) + 0.5)) c h));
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
    --bk-danger-solid: light-dark(oklch(from var(--bk-danger) clamp(0.38, l, ${c(.54, .05)}) c h), oklch(from var(--bk-danger) clamp(0.66, l, 0.8) c h));
    --bk-on-danger: light-dark(oklch(1 0 0), oklch(from var(--bk-danger) 0.18 calc(c * 0.2) h));
    --bk-danger-hover: light-dark(oklch(from var(--bk-danger-solid) calc(l - 0.05) c h), oklch(from var(--bk-danger-solid) calc(l + 0.05) c h));
    --bk-danger-soft: oklch(from var(--bk-danger-solid) calc(l + (0.85 - l) * var(--bk-tint)) calc(c * (1 + 0.2 * var(--bk-tint))) h / calc(0.1 * (1 + 0.8 * var(--bk-contrast)) * (1 + 1.15 * var(--bk-tint) * clamp(0, (0.62 - l) * 100, 1))));
    --bk-danger-text: light-dark(oklch(from var(--bk-danger) calc(0.46 - 0.05 * var(--bk-contrast)) c h), oklch(from var(--bk-danger) 0.8 c h));
    --bk-info-solid: light-dark(oklch(from var(--bk-info) clamp(0.38, l, 0.5) c h), oklch(from var(--bk-info) clamp(0.66, l, 0.8) c h));
    --bk-on-info: light-dark(oklch(1 0 0), oklch(from var(--bk-info) 0.18 calc(c * 0.2) h));
    --bk-info-hover: light-dark(oklch(from var(--bk-info-solid) calc(l - 0.05) c h), oklch(from var(--bk-info-solid) calc(l + 0.05) c h));
    --bk-info-soft: oklch(from var(--bk-info-solid) calc(l + (0.85 - l) * var(--bk-tint)) calc(c * (1 + 0.2 * var(--bk-tint))) h / calc(0.1 * (1 + 0.8 * var(--bk-contrast)) * (1 + 1.15 * var(--bk-tint) * clamp(0, (0.62 - l) * 100, 1))));
    --bk-info-text: light-dark(oklch(from var(--bk-info) calc(0.44 - 0.05 * var(--bk-contrast)) c h), oklch(from var(--bk-info) 0.84 c h));
    --bk-attention-solid: light-dark(oklch(from var(--bk-attention, var(--bk-accent-3, var(--bk-accent))) clamp(0.38, l, ${c(.5, .05)}) c h), oklch(from var(--bk-attention, var(--bk-accent-3, var(--bk-accent))) clamp(0.66, l, 0.8) c h));
    --bk-on-attention: light-dark(oklch(1 0 0), oklch(from var(--bk-attention, var(--bk-accent-3, var(--bk-accent))) 0.18 calc(c * 0.2) h));
    --bk-attention-hover: light-dark(oklch(from var(--bk-attention-solid) calc(l - 0.05) c h), oklch(from var(--bk-attention-solid) calc(l + 0.05) c h));
    --bk-attention-soft: oklch(from var(--bk-attention-solid) calc(l + (0.85 - l) * var(--bk-tint)) calc(c * (1 + 0.2 * var(--bk-tint))) h / calc(0.1 * (1 + 0.8 * var(--bk-contrast)) * (1 + 1.15 * var(--bk-tint) * clamp(0, (0.62 - l) * 100, 1))));
    --bk-attention-text: light-dark(oklch(from var(--bk-attention, var(--bk-accent-3, var(--bk-accent))) calc(${c(.46, .04)} - 0.05 * var(--bk-contrast)) c h), oklch(from var(--bk-attention, var(--bk-accent-3, var(--bk-accent))) 0.84 c h));
    --bk-neutral-solid: light-dark(oklch(from var(--_bk-neutral) 0.28 calc(c * 0.8) h), oklch(from var(--_bk-neutral) 0.9 calc(c * 0.35) h));
    --bk-on-neutral: light-dark(oklch(1 0 0), oklch(from var(--_bk-neutral) 0.17 calc(c * 0.5) h));
    --bk-neutral-hover: light-dark(oklch(from var(--bk-neutral-solid) calc(l + 0.08) c h), oklch(from var(--bk-neutral-solid) calc(l - 0.06) c h));
    --bk-neutral-soft: oklch(from var(--bk-neutral-solid) l c h / calc(0.09 * (1 + 0.8 * var(--bk-contrast))));
    --bk-neutral-text: var(--bk-text);
${a.map((e, t) => {
	let n = t + 1, r = `var(--bk-hue-${n})`;
	return [
		`    --bk-hue-${n}-solid: light-dark(oklch(from ${r} clamp(0.38, l, ${c(.5, .05)}) c h), oklch(from ${r} clamp(0.66, l, 0.8) c h));`,
		`    --bk-on-hue-${n}: light-dark(oklch(1 0 0), oklch(from ${r} 0.18 calc(c * 0.2) h));`,
		`    --bk-hue-${n}-soft: oklch(from var(--bk-hue-${n}-solid) calc(l + (0.85 - l) * var(--bk-tint)) calc(c * (1 + 0.2 * var(--bk-tint))) h / calc(0.12 * (1 + 0.8 * var(--bk-contrast)) * (1 + 1.15 * var(--bk-tint) * clamp(0, (0.62 - l) * 100, 1))));`,
		`    --bk-hue-${n}-text: light-dark(oklch(from ${r} calc(${c(.46, .04)} - 0.05 * var(--bk-contrast)) c h), oklch(from ${r} 0.84 c h));`
	].join("\n");
}).join("\n")}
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
${i}`;
function _(e = globalThis.document) {
	if (!e?.head || e.querySelector("[data-bk-tokens]") || e.defaultView?.getComputedStyle(e.documentElement).getPropertyValue("--bk-tokens-loaded").trim()) return;
	let t = e.createElement("style");
	t.setAttribute("data-bk-tokens", ""), t.textContent = g, e.head.prepend(t);
}
// dist/charts/chart-tokens.js
var v = [
	{
		slot: 1,
		hue: "blue",
		light: "#396ed6",
		dark: "#4e83e7"
	},
	{
		slot: 2,
		hue: "orange",
		light: "#eb6834",
		dark: "#d95926"
	},
	{
		slot: 3,
		hue: "aqua",
		light: "#00a470",
		dark: "#199e70"
	},
	{
		slot: 4,
		hue: "ochre",
		light: "#c08204",
		dark: "#c98500"
	},
	{
		slot: 5,
		hue: "magenta",
		light: "#d86d96",
		dark: "#d55181"
	},
	{
		slot: 6,
		hue: "green",
		light: "#008300",
		dark: "#008300"
	},
	{
		slot: 7,
		hue: "violet",
		light: "#6250d6",
		dark: "#9085e9"
	},
	{
		slot: 8,
		hue: "red",
		light: "#e34948",
		dark: "#e66767"
	}
], y = v.length, ee = (e) => e >= 0 && e < y ? `var(--bk-chart-${e + 1})` : "var(--bk-chart-other)", te = v.map((e) => `    --bk-chart-${e.slot}: light-dark(${e.light}, ${e.dark});`).join("\n"), ne = [
	[
		.9,
		.34,
		.35
	],
	[
		.78,
		.46,
		.6
	],
	[
		.66,
		.58,
		.85
	],
	[
		.54,
		.7,
		1
	],
	[
		.42,
		.82,
		.9
	]
].map(([e, t, n], r) => `    --bk-chart-seq-${r + 1}: light-dark(oklch(from var(--bk-accent) ${e} min(calc(c * ${n}), 0.17) h), oklch(from var(--bk-accent) ${t} min(calc(c * ${n}), 0.15) h));`).join("\n"), b = String.raw`
@layer bk.tokens {
  :root {
    --bk-chart-bar-max: 24px;
    --bk-chart-bar-radius: 4px;
    --bk-chart-line-width: 2px;
    --bk-chart-marker-size: 8px;
    --bk-chart-ring: 2px;
    --bk-chart-surface-gap: 2px;
    --bk-chart-area-opacity: 0.1;
    --bk-chart-band-opacity: 0.12;
    --bk-chart-compare-opacity: 0.6;
    --bk-chart-area-fill-opacity: 0.3;
    --bk-chart-bubble-max: 40px;
    --bk-chart-hit-min: 24px;
    --bk-chart-height: 240px;
    --bk-chart-segment-tall: 28px;
    --bk-chart-segment-thin: 8px;
    --bk-chart-donut-size: 200px;
    --bk-chart-hero-size: calc(48 * var(--bk-text-px) * var(--bk-text-scale));
    --bk-chart-label-size: var(--bk-text-xs);
  }
  :root, [data-theme], [data-bk-scope], :is(:state(bk-scope)) {
    --bk-chart-single: var(--bk-accent-solid);
${te}
    --bk-chart-other: light-dark(oklch(from var(--_bk-neutral) 0.72 calc(c * 0.6) h), oklch(from var(--_bk-neutral) 0.5 calc(c * 0.6) h));
${ne}
    --bk-chart-div-neg: var(--bk-chart-2);
    --bk-chart-div-mid: light-dark(oklch(from var(--_bk-neutral) 0.92 calc(c * 0.3) h), oklch(from var(--_bk-neutral) 0.36 calc(c * 0.5) h));
    --bk-chart-div-pos: var(--bk-chart-1);
    --bk-chart-channel-red: #a5190a;
    --bk-chart-channel-green: #147d0f;
    --bk-chart-channel-blue: #1437b4;
    --bk-chart-grid: var(--bk-line);
    --bk-chart-axis: var(--bk-line-mid);
    --bk-chart-reference: var(--bk-text-muted);
    --bk-chart-label: var(--bk-text-muted);
    --bk-chart-value: var(--bk-text);
  }
}
`, x;
function re(e = globalThis.document) {
	e?.head && typeof CSSStyleSheet < "u" && (g.includes("--bk-chart-1:") || e.querySelector("link[data-bk-tokens], [data-bk-chart-tokens]") || x && e.adoptedStyleSheets.includes(x) || (_(e), (x || !e.defaultView?.getComputedStyle(e.documentElement).getPropertyValue("--bk-chart-1").trim()) && (x || (x = new CSSStyleSheet()).replaceSync(b), e.adoptedStyleSheets = [...e.adoptedStyleSheets, x])));
}
// dist/internal/color/oklch.js
var S = (e, t = 1) => e === "none" ? 0 : e.endsWith("%") ? parseFloat(e) / 100 * t : parseFloat(e), C = (e) => e <= .0031308 ? 12.92 * e : 1.055 * e ** (1 / 2.4) - .055, w = (e) => e <= .04045 ? e / 12.92 : ((e + .055) / 1.055) ** 2.4, T = (e) => Math.min(1, Math.max(0, e));
function E({ l: e, c: t, h: n, alpha: r }) {
	let i = t * Math.cos(n * Math.PI / 180), a = t * Math.sin(n * Math.PI / 180), o = (e + .3963377774 * i + .2158037573 * a) ** 3, s = (e - .1055613458 * i - .0638541728 * a) ** 3, c = (e - .0894841775 * i - 1.291485548 * a) ** 3, [l, u, d] = [
		4.0767416621 * o - 3.3077115913 * s + .2309699292 * c,
		-1.2684380046 * o + 2.6097574011 * s - .3413193965 * c,
		-.0041960863 * o - .7034186147 * s + 1.707614701 * c
	].map((e) => Math.sign(e) * C(Math.abs(e)));
	return [
		l,
		u,
		d,
		r
	];
}
function D([e, t, n, r]) {
	let [i, a, o] = [
		e,
		t,
		n
	].map(w), s = Math.cbrt(.4122214708 * i + .5363325363 * a + .0514459929 * o), c = Math.cbrt(.2119034982 * i + .6806995451 * a + .1073969566 * o), l = Math.cbrt(.0883024619 * i + .2817188376 * a + .6299787005 * o), u = .2104542553 * s + .793617785 * c - .0040720468 * l, d = 1.9779984951 * s - 2.428592205 * c + .4505937099 * l, f = .0259040371 * s + .7827717662 * c - .808675766 * l, p = Math.hypot(d, f);
	return {
		l: u,
		c: p,
		h: p < 1e-4 ? 0 : (Math.atan2(f, d) * 180 / Math.PI + 360) % 360,
		alpha: r
	};
}
function O(e) {
	let t = e.trim().toLowerCase();
	if (t === "transparent") return [
		0,
		0,
		0,
		0
	];
	let n = /^#([0-9a-f]{3,8})$/.exec(t);
	if (n) {
		let e = n[1];
		if ((e.length === 3 || e.length === 4) && (e = [...e].map((e) => e + e).join("")), e.length !== 6 && e.length !== 8) return null;
		let t = (t) => parseInt(e.slice(t, t + 2), 16) / 255;
		return [
			t(0),
			t(2),
			t(4),
			e.length === 8 ? t(6) : 1
		];
	}
	if (!(n = /^(rgba?|oklch|color)\((.*)\)$/.exec(t))) return null;
	let r = n[2].replace(/[,/]/g, " ").split(/\s+/).filter(Boolean);
	if (n[1] === "color") {
		if (r.shift() !== "srgb") return null;
		let [e, t, n, i = "1"] = r;
		return [
			T(S(e, 1)),
			T(S(t, 1)),
			T(S(n, 1)),
			S(i, 1)
		];
	}
	if (n[1] === "oklch") {
		let [e, t, n, i = "1"] = r, a = E({
			l: S(e, 1),
			c: S(t, .4),
			h: S(n),
			alpha: S(i, 1)
		});
		return [
			T(a[0]),
			T(a[1]),
			T(a[2]),
			a[3]
		];
	}
	let [i, a, o, s = "1"] = r;
	return [
		S(i, 255) / 255,
		S(a, 255) / 255,
		S(o, 255) / 255,
		S(s, 1)
	];
}
var k = ([e, t, n]) => .2126 * w(T(e)) + .7152 * w(T(t)) + .0722 * w(T(n));
function ie(e, t) {
	let [n, r] = [k(e), k(t)].sort((e, t) => t - e);
	return (n + .05) / (r + .05);
}
var A = (e, t) => {
	let n = Math.abs(((e - t) % 360 + 360) % 360);
	return Math.min(n, 360 - n);
}, 
// dist/palettes.js
j = [
	"accent-light",
	"bg-light",
	"bg-dark",
	"ink-lightness",
	"tint",
	"current-tint",
	"gradient",
	"glow-strength"
], ae = [
	"accent",
	"accent-2",
	"accent-3",
	"ink"
];
function M(e) {
	let t = {};
	for (let n of F) e[n] && (t[`--bk-${n}`] = e[n]);
	for (let n of j) e[n] && (t[`--bk-${n}`] = e[n]);
	return (e.ink || e["accent-2"]) && ae.filter((t) => e[t]).forEach((n, r) => {
		t[`--bk-hue-${r + 1}`] = e[n], e.chart || (t[`--bk-chart-${r + 1}`] = `var(--bk-hue-${r + 1}-solid)`);
	}), e.chart?.slice(0, 8).forEach((e, n) => {
		t[`--bk-chart-${n + 1}`] = e;
	}), t;
}
var oe = (e) => `#${e.slice(0, 3).map((e) => Math.round(Math.min(1, Math.max(0, e)) * 255).toString(16).padStart(2, "0")).join("")}`, se = (e) => e.slice(0, 3).every((e) => e >= -1e-4 && e <= 1.0001), ce = {
	light: ["#ffffff", "#f9fafb"],
	dark: ["#18191d", "#0e0f12"]
};
function N(e, t, n) {
	let r = D(O(t)), i = r.l;
	for (let t = 0; t < 40; t++) {
		let t = r.c;
		for (; t > 0 && !se(E({
			l: i,
			c: t,
			h: e,
			alpha: 1
		}));) t -= .002;
		let a = E({
			l: i,
			c: Math.max(t, 0),
			h: e,
			alpha: 1
		});
		if (ce[n].every((e) => ie(a, O(e)) >= 3)) return oe(a);
		i += n === "light" ? -.01 : .01;
	}
	return t;
}
function P(e) {
	let t = O(z(e));
	if (!t) return v.map((e) => `light-dark(${e.light}, ${e.dark})`);
	let { h: n } = D(t), [r, ...i] = v, a = [...i, r], o = (e) => D(O(e.light)).h, s = a.reduce((e, t) => A(o(t), n) < A(o(e), n) ? t : e);
	return [`light-dark(${N(n, r.light, "light")}, ${N(n, r.dark, "dark")})`, ...a.filter((e) => e !== s).map((e) => `light-dark(${e.light}, ${e.dark})`)];
}
var F = [
	...Object.keys(o),
	"accent-2",
	"accent-3",
	"attention",
	"canvas",
	"ink"
], I = (e, t = 3) => Number(e.toFixed(t)), L = (e, t, n) => Math.min(n, Math.max(t, e)), le = [
	"canvas",
	"ink",
	"accent",
	"accent-2",
	"accent-3"
];
function R(e) {
	let t = /^\s*light-dark\((.*)\)\s*$/s.exec(e);
	if (!t) return null;
	let n = 0;
	for (let e = 0; e < t[1].length; e++) {
		let r = t[1][e];
		if (r === "(") n++;
		else if (r === ")") n--;
		else if (r === "," && n === 0) return [t[1].slice(0, e).trim(), t[1].slice(e + 1).trim()];
	}
	return null;
}
var z = (e) => R(e)?.[0] ?? e, ue = (e) => R(e)?.[1] ?? e, B = (e, t) => t && t !== e ? `light-dark(${e}, ${t})` : e;
function V(e, t = {}, n = {}) {
	let r = {}, i = t.ink ?? (e.ink && K(e.ink) ? (({ c: e, h: t }) => `oklch(0.95 ${I(Math.min(e, .02))} ${I(t, 1)})`)(K(e.ink)) : void 0);
	for (let n of le) {
		let a = e[n];
		a ? r[n] = B(a, n === "ink" ? i : t[n]) : t[n] && n === "canvas" && (r[n] = B(`oklch(from ${t[n]} 0.98 0.005 h)`, t[n]));
	}
	let a = e.canvas ? K(e.canvas) : null, o = t.canvas ? K(t.canvas) : null;
	a && (r["bg-light"] = String(I(L(a.l, .93, .99))));
	let s = o ? I(L(o.l, .12, .2)) : .16;
	r["bg-dark"] = String(s), r["ink-lightness"] = String(I(s + .08));
	let c = e.ink && K(e.ink) || a || e.accent && K(e.accent) || null;
	return r.neutral = c ? `oklch(0.55 ${I(Math.min(c.c * .1, .008))} ${I(c.h, 1)})` : "oklch(0.55 0.01 260)", {
		...r,
		...n,
		accent: r.accent ?? n.accent ?? e.accent ?? "",
		neutral: n.neutral ?? r.neutral
	};
}
var H = {
	indigo: {
		label: "Indigo",
		description: "The default: indigo accent on zinc greys.",
		colors: {
			accent: o.accent,
			neutral: o.neutral
		}
	},
	neutral: {
		label: "Neutral",
		description: "Near-black accent on zinc greys: the primary fill is neutral.",
		colors: {
			accent: "oklch(0.205 0 0)",
			neutral: o.neutral
		}
	},
	ocean: {
		label: "Ocean",
		description: "Deep sea blue-green on cool slate.",
		colors: {
			accent: "oklch(0.55 0.12 205)",
			"accent-2": "oklch(0.55 0.14 250)",
			neutral: "oklch(0.55 0.02 230)"
		}
	},
	forest: {
		label: "Forest",
		description: "Pine green on mossy greys; success shifts towards lime to stay apart.",
		colors: {
			accent: "oklch(0.5 0.1 172)",
			neutral: "oklch(0.55 0.015 160)",
			success: "oklch(0.6 0.16 135)",
			chart: P("oklch(0.5 0.1 172)")
		}
	},
	sunset: {
		label: "Sunset",
		description: "Warm orange on sand.",
		colors: {
			accent: "oklch(0.64 0.19 47)",
			"accent-2": "oklch(0.6 0.22 10)",
			neutral: "oklch(0.55 0.02 60)"
		}
	},
	grape: {
		label: "Grape",
		description: "Violet on lilac-tinted greys.",
		colors: {
			accent: "oklch(0.52 0.22 300)",
			"accent-2": "oklch(0.58 0.22 340)",
			neutral: "oklch(0.55 0.025 300)"
		}
	},
	rose: {
		label: "Rose",
		description: "Raspberry pink on dusky mauve.",
		colors: {
			accent: "oklch(0.56 0.2 355)",
			neutral: "oklch(0.55 0.018 350)",
			chart: P("oklch(0.56 0.2 355)")
		}
	},
	graphite: {
		label: "Graphite",
		description: "Pure greys with an ink accent. No tint, no colour.",
		colors: {
			accent: "oklch(0.3 0 0)",
			neutral: "oklch(0.55 0 0)"
		}
	},
	olive: {
		label: "Olive",
		description: "Olive and burnt orange on cream, dark moss as ink; in dark a deep moss page with warm white text.",
		colors: V({
			canvas: "#fefae0",
			ink: "#283618",
			accent: "#606c38",
			"accent-2": "#bc6c25",
			"accent-3": "#dda15e"
		}, {
			canvas: "#151811",
			ink: "#eeede4",
			accent: "#8a9a5b",
			"accent-2": "#dd8a3e",
			"accent-3": "#e3b072"
		})
	},
	"fiery-ocean": {
		label: "Fiery Ocean",
		description: "Signal red and deep navy on warm cream, a dark red and a light steel blue; in dark a deep navy page.",
		colors: V({
			canvas: "#fdf0d5",
			ink: "#003049",
			accent: "#c1121f",
			"accent-2": "#669bbc",
			"accent-3": "#780000"
		}, {
			canvas: "#0b1a26",
			ink: "#edf1f5",
			accent: "#e5383b",
			"accent-2": "#8ab8d6",
			"accent-3": "#c1121f"
		}, { danger: "oklch(0.55 0.21 355)" })
	},
	"summer-fields": {
		label: "Summer Fields",
		description: "Pale sage, straw and cream, a light caramel accent with dark text, vivid soft tints; in dark a calm warm grey.",
		colors: V({
			canvas: "#fefae0",
			ink: "#3a3a28",
			accent: "#d4a373",
			"accent-2": "#ccd5ae",
			"accent-3": "#e9edc9"
		}, {
			canvas: "#161614",
			ink: "#f0eee6",
			accent: "#d4a373",
			"accent-2": "#a3b18a",
			"accent-3": "#ccd5ae"
		}, {
			"accent-light": "1",
			warning: "oklch(0.82 0.16 98)",
			tint: "1",
			"current-tint": "1"
		})
	},
	harbour: {
		label: "Harbour",
		description: "Harbour blue and petrol, warm taupe and a stone-grey canvas, an accent tint on the current item; in dark a deep petrol page.",
		colors: V({
			canvas: "#ece7e3",
			ink: "#204b57",
			accent: "#1a7abf",
			"accent-2": "#8d7471",
			"accent-3": "#125e8a"
		}, {
			canvas: "#0e1a1f",
			ink: "#e6eef0",
			accent: "#3d9be0",
			"accent-2": "#b39a96",
			"accent-3": "#4a8fbf"
		}, {
			info: "oklch(0.6 0.11 190)",
			"current-tint": "1"
		})
	},
	signal: {
		label: "Signal",
		description: "A loud red and a rose on dusk greys, a near-black navy as ink, a red-to-rose gradient with a glow; in dark a blue-black page.",
		colors: V({
			ink: "#1c1f33",
			accent: "#ff220c",
			"accent-2": "#d33e43",
			"accent-3": "#9b7874"
		}, {
			canvas: "#12131c",
			ink: "#eceef5",
			accent: "#ff4433",
			"accent-2": "#e0575b",
			"accent-3": "#b89490"
		}, {
			danger: "oklch(0.55 0.21 355)",
			gradient: "1",
			"glow-strength": "0.6"
		})
	}
};
function U(e, t) {
	let n = {};
	for (let t of F) n[`--bk-${t}`] = e[t] ?? "";
	for (let r of j) n[`--bk-${r}`] = e[r] ?? (t && r === "accent-light" ? "0" : "");
	let r = M(e);
	for (let e = 1; e <= 8; e++) for (let t of [`--bk-hue-${e}`, `--bk-chart-${e}`]) n[t] = r[t] ?? "";
	return n;
}
function de(e, t = document.documentElement) {
	let n = Array.isArray(e) ? W(e) : typeof e == "string" ? H[e].colors : e, r = t !== t.ownerDocument.documentElement;
	for (let [e, i] of Object.entries(U(n, r))) i ? t.style.setProperty(e, i) : t.style.removeProperty(e);
	return r && !t.hasAttribute("data-theme") && t.setAttribute("data-bk-scope", ""), n;
}
function W(e, t = []) {
	let n = (e) => e.map((e) => ({
		value: e,
		ok: K(e)
	})).filter((e) => !!e.ok), r = n(e);
	if (!r.length) return {};
	let i = [...r].sort((e, t) => e.ok.l - t.ok.l), a = {}, o = r.length > 1 && i[i.length - 1].ok.l >= .9 ? i[i.length - 1] : void 0, s = r.length > 1 && i[0].ok.l <= .42 ? i[0] : void 0;
	o && (a.canvas = o.value), s && (a.ink = s.value);
	let c = r.filter((e) => e !== o && e !== s).sort((e, t) => t.ok.c - e.ok.c), l = c.length ? c : [s ?? o ?? r[0]];
	[
		"accent",
		"accent-2",
		"accent-3"
	].forEach((e, t) => {
		l[t] && (a[e] = l[t].value);
	});
	let u = {}, d = n(t);
	if (d.length) {
		let e = [...d].sort((e, t) => e.ok.l - t.ok.l), t = e[0].ok.l <= .3 ? e[0] : void 0, n = e.length > 1 && e[e.length - 1].ok.l >= .85 ? e[e.length - 1] : void 0;
		t && (u.canvas = t.value), n && (u.ink = n.value), d.filter((e) => e !== t && e !== n).sort((e, t) => t.ok.c - e.ok.c).forEach((e, t) => {
			t < 3 && (u[[
				"accent",
				"accent-2",
				"accent-3"
			][t]] = e.value);
		});
	}
	return V(a, u, l[0].ok.l > .72 ? { "accent-light": "1" } : {});
}
var et = 15, G = .04;
function K(e) {
	let t = O(e);
	if (!t && typeof document < "u" && typeof CSS < "u" && CSS.supports("color", e)) {
		let n = document.createElement("canvas").getContext("2d");
		n && (n.fillStyle = e, t = O(String(n.fillStyle)));
	}
	return t ? D(t) : null;
}
function tt(e, t = o, n = 15) {
	let r = K(z(e));
	if (!r || r.c < G) return [];
	let i = [];
	for (let e of [
		"success",
		"warning",
		"danger",
		"info",
		"attention"
	]) {
		let a = e === "attention" ? t.attention : t[e] ?? o[e];
		if (!a) continue;
		let s = K(z(a));
		if (!s || s.c < G) continue;
		let c = A(r.h, s.h);
		c < n && i.push({
			status: e,
			accentHue: Math.round(r.h),
			statusHue: Math.round(s.h),
			distance: Math.round(c),
			message: `Accent hue ${Math.round(r.h)}° is only ${Math.round(c)}° from ${e} (${Math.round(s.h)}°); keep at least ${n}° or change --bk-${e}.`
		});
	}
	return i;
}
// dist/theme.js
var q = "bk-theme", J = "bk-theme-change", Y = () => {
	Z = !1;
}, nt = (e) => e === "system" || e === "light" || e === "dark";
function X() {
	let e = (document.querySelector("meta[name=\"color-scheme\" i]")?.content ?? "").toLowerCase().split(/[\s,]+/), t = e.includes("light"), n = e.includes("dark");
	return t && !n ? ["light"] : n && !t ? ["dark"] : ["light", "dark"];
}
var Z = !1;
function Q(e = document.documentElement) {
	let t = e.dataset.theme;
	return t === "light" || t === "dark" ? t : "system";
}
function rt(e = document.documentElement) {
	let t = X();
	if (t.length === 1) return t[0];
	let n = Q(e);
	return n === "system" ? matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light" : n;
}
function $(e, { persist: t = !0, storageKey: n = q, root: r = document.documentElement } = {}) {
	let i = X();
	if (i.length === 1 && e !== i[0]) Z || (Z = !0, console.warn(`bk-ui: the app supports only the ${i[0]} scheme (meta color-scheme). setTheme("${e}") has no effect.`));
	else {
		if (e === "system" ? delete r.dataset.theme : r.dataset.theme = e, t) try {
			e === "system" ? localStorage.removeItem(n) : localStorage.setItem(n, e);
		} catch {}
		window.dispatchEvent(new CustomEvent(J, { detail: e }));
	}
}
function it(e = q) {
	let t = null;
	try {
		t = localStorage.getItem(e);
	} catch {}
	let n = X(), r = n.length === 1 ? n[0] : nt(t) ? t : "system";
	return $(r, {
		persist: !1,
		storageKey: e
	}), r;
}
async function at(e) {
	matchMedia("(prefers-reduced-motion: reduce)").matches || typeof document.startViewTransition != "function" ? await e() : await document.startViewTransition(e).finished.catch(() => {});
}
export { a as A, v as C, ee as D, b as E, n as M, t as N, _ as O, e as P, D as S, re as T, M as _, it as a, V as b, $ as c, de as d, P as f, W as g, z as h, Q as i, g as j, o as k, X as l, tt as m, q as n, Y as o, ue as p, at as r, rt as s, J as t, et as u, U as v, y as w, O as x, H as y };
