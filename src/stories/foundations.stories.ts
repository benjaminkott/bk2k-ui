import type { Meta, StoryObj } from "@storybook/web-components-vite";
import { html } from "lit";
import { tokensCss } from "../tokens.js";
import "../components/bk-stack.js";
import "../components/bk-text.js";

const names = (prefix: string) => [...tokensCss.matchAll(/(--bk-[a-z0-9-]+):/g)].map((m) => m[1]).filter((n, i, a) => a.indexOf(n) === i && n.startsWith(prefix));
const label = (n: string) => html`<code class="demo-token-label">${n}</code>`;

const meta = {
  title: "Foundations/Tokens",
  parameters: {
    docs: { description: { component: "Every value comes from a `--bk-*` custom property. Apps override any of them in plain CSS, unlayered or in their own layers; the defaults sit in the lowest layer (`bk.tokens`) so app CSS always wins. Toggle the theme in the toolbar to see light and dark." } },
  },
} satisfies Meta;
export default meta;

const swatch = (n: string, text?: string) => html`<div class="demo-swatch-row">
  ${text
    ? html`<span class="demo-swatch" style="--demo-bg: var(${n}); --demo-fg: var(${text})">Aa</span>`
    : html`<span class="demo-swatch" style="--demo-bg: var(${n})"></span>`}${label(n)}</div>`;
const heading = (title: string, note: string) => html`<div class="demo-token-heading">
  <h3>${title}</h3>
  <p>${note}</p></div>`;
const grid = (items: unknown) => html`<div class="demo-token-grid">${items}</div>`;
const TONES = ["accent", "success", "warning", "danger", "attention", "info"];

export const Colors: StoryObj = {
  parameters: { docs: { description: { story: "Six **base colours** are the only colours an app sets. Everything below them is **derived** per theme with OKLCH relative colours and `light-dark()`; the contrast guarantees are checked by `src/tokens.test.ts` for a sweep of brand colours." } } },
  render: () => grid(html`
    ${heading("Base colours", "Set these (any CSS colour). Components never use them directly.")}
    ${["--bk-accent", "--bk-neutral", "--bk-success", "--bk-warning", "--bk-danger", "--bk-info"].map((n) => swatch(n))}
    ${heading("Optional base colours", "Unset, each follows another colour. A palette of five colours sets them at once: applyPalette([…]).")}
    ${["--bk-accent-2-solid", "--bk-accent-3-solid", "--bk-canvas-tint", "--bk-ink-tint", "--bk-attention-solid"].map((n) => swatch(n))}
    ${heading("Category colours", "--bk-hue-1 … --bk-hue-8: identity (labels, people, projects), the hue attribute. Fill, tint and text keep their contrast.")}
    ${[1, 2, 3, 4, 5, 6, 7, 8].map((n) => html`${swatch(`--bk-hue-${n}-solid`, `--bk-on-hue-${n}`)}${swatch(`--bk-hue-${n}-soft`, `--bk-hue-${n}-text`)}`)}
    ${heading("Surfaces", "From --bk-neutral: page, cards, insets, floating layers, scrim, translucent bars.")}
    ${["--bk-bg", "--bk-surface", "--bk-surface-2", "--bk-surface-3", "--bk-surface-float", "--bk-surface-glass", "--bk-scrim"].map((n) => swatch(n, "--bk-text"))}
    ${heading("Text and lines", "Text ≥ 7:1, muted and faint ≥ 4.5:1 on every surface; --bk-line-strong ≥ 3:1 (input borders).")}
    ${["--bk-text", "--bk-text-muted", "--bk-text-faint"].map((n) => html`<div class="demo-swatch-row"><span class="demo-swatch demo-swatch-text" style="--demo-fg: var(${n})">Aa</span>${label(n)}</div>`)}
    ${["--bk-line", "--bk-line-strong", "--bk-line-hover"].map((n) => html`<div class="demo-swatch-row"><span class="demo-swatch demo-swatch-line" style="--demo-line: var(${n})"></span>${label(n)}</div>`)}
    ${heading("Interaction", "Overlays layered over any surface. --bk-selected is neutral, so it never competes with the accent.")}
    ${["--bk-hover", "--bk-pressed", "--bk-selected"].map((n) => html`<div class="demo-swatch-row"><span class="demo-swatch" style="--demo-bg: linear-gradient(var(${n}), var(${n})), var(--bk-surface)"></span>${label(n)}</div>`)}
    ${TONES.map((x) => html`${heading(`--bk-${x} →`, `Fill, hover and soft tint carry their text colour ("Aa"): --bk-on-${x} on the fills, --bk-${x}-text on the tint.`)}
      ${swatch(`--bk-${x}-solid`, `--bk-on-${x}`)}${swatch(`--bk-${x}-hover`, `--bk-on-${x}`)}${swatch(`--bk-${x}-soft`, `--bk-${x}-text`)}
      <div class="demo-swatch-row"><span class="demo-swatch demo-swatch-text" style="--demo-fg: var(--bk-${x}-text)">Aa</span>${label(`--bk-${x}-text`)}</div>`)}
    ${heading("Media", "Dark in both themes: lightbox and video backdrops with their text.")}
    ${swatch("--bk-media-backdrop", "--bk-on-media")}${swatch("--bk-on-media")}${swatch("--bk-on-media-muted")}
  `),
};

/** The type roles: each role reads optional knobs and falls back (display → heading → body). */
const ROLES: [string, string, string, string][] = [
  ["Display", "--bk-font-display", "--bk-weight-display, --bk-style-display, --bk-transform-display, --bk-features-display, --bk-tracking-display, --bk-leading-display", "display"],
  ["Heading", "--bk-font-heading", "--bk-weight-heading, --bk-style-heading, --bk-transform-heading, --bk-features-heading, --bk-tracking-heading, --bk-leading-heading", "h2"],
  ["Body", "--bk-font", "--bk-weight-body, --bk-features, --bk-tracking-body, --bk-leading-body", "body"],
  ["Label", "--bk-font-label", "--bk-label-weight, --bk-label-transform, --bk-label-tracking, --bk-label-size, --bk-label-color", "eyebrow"],
  ["Mono", "--bk-font-mono", "", "code"],
];

export const Typography: StoryObj = {
  parameters: { docs: { description: { story: "**Fonts**: five type roles, each with optional knobs (unset ones fall back: display → heading → body). Then the size steps." } } },
  render: () => html`<div class="demo-token-list">
    ${ROLES.map(([role, font, knobs, variant]) => html`<div class="demo-token-row">
      <span class="demo-fw-3xs">${label(font)}</span>
      <bk-stack>
        ${variant === "code" ? html`<code>${role}: const quick = "brown fox";</code>` : html`<bk-text variant=${variant}>${role}: The quick brown fox</bk-text>`}
        ${knobs ? html`<bk-text variant="small" muted>${knobs}</bk-text>` : ""}
      </bk-stack></div>`)}
    ${names("--bk-text-").filter((n) => /\d?xs|sm|md|lg|xl/.test(n) && !n.includes("muted") && !n.includes("faint") && !n.includes("scale")).map((n) => html`<div class="demo-token-row">
      <span class="demo-fw-3xs">${label(n)}</span><span class="demo-token-sample" style="--demo-size: var(${n})">The quick brown fox jumps over the lazy dog</span></div>`)}
  </div>`,
};

/** The numeric steps in ascending order (1-5 is 1.5), then the role tokens. The scale knob has no bar. */
const stepValue = (n: string) => {
  const m = n.match(/^--bk-space-(\d+)(?:-(\d+))?$/);
  return m ? Number(m[1]) + (m[2] ? Number(`0.${m[2]}`) : 0) : Infinity;
};
const spaceTokens = () => names("--bk-space-").filter((n) => n !== "--bk-space-scale").sort((a, b) => stepValue(a) - stepValue(b));

export const Spacing: StoryObj = {
  render: () => html`<div class="demo-token-list demo-token-list-tight">
    ${spaceTokens().map((n) => html`<div class="demo-token-row demo-token-row-center"><span class="demo-fw-3xs">${label(n)}</span>
      <span class="demo-space-bar" style="--demo-size: var(${n})"></span></div>`)}
  </div>`,
};

export const Radius: StoryObj = {
  render: () => html`<div class="demo-token-wrap">
    ${names("--bk-radius-").filter((n) => n !== "--bk-radius-scale").map((n) => html`<div class="demo-radius-item"><span class="demo-radius-box" style="--demo-radius: var(${n})"></span>${label(n)}</div>`)}
  </div>`,
};

const elevations = (theme: "light" | "dark") => html`<div data-theme=${theme} class="demo-elev-scene">
  <p class="demo-elev-theme">${theme}</p>
  <div class="demo-elev-row">
    ${[["--bk-elev-1", "--bk-surface", "resting: cards"], ["--bk-elev-2", "--bk-surface-float", "floating: menus, popovers"], ["--bk-elev-3", "--bk-bg", "modal: dialogs, drawers"]].map(([n, bg, use]) => html`<div class="demo-elev-item">
      <span class="demo-elev-box" style="--demo-bg: var(${bg}); --demo-shadow: var(${n})"></span>${label(n)}
      <span class="demo-caption">${use}</span></div>`)}
  </div></div>`;

export const Elevation: StoryObj = {
  parameters: { docs: { description: { story: "One light straight above: each level is a contact shadow plus a wider ambient one, stronger in dark. In dark, floating and modal layers also get a 1px highlight on their top edge (inset). A floating layer has the lighter --bk-surface-float. A modal layer starts at the base again (--bk-bg): the backdrop hides the page." } } },
  render: () => html`<div class="demo-elev-pair">${elevations("light")}${elevations("dark")}</div>`,
};
