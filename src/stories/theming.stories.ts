import type { Meta, StoryObj } from "@storybook/web-components-vite";
import { html, render } from "lit";
import { ref } from "lit/directives/ref.js";
import { applyPalette, hueDistanceWarnings, palettes, type PaletteName } from "../palettes.js";
import "../components/bk-alert.js";
import "../components/bk-button.js";
import "../components/bk-card.js";
import "../components/bk-chip.js";
import "../components/bk-input-color.js";
import "../components/bk-cluster.js";
import "../components/bk-input-text.js";
import "../components/bk-select.js";
import "../components/bk-stack.js";
import "../components/bk-surface.js";
import "../components/bk-switch.js";
import "../components/bk-grid.js";
import "../components/bk-progress.js";
import "../components/bk-segmented.js";
import "../components/bk-segmented-item.js";
import "../components/bk-text.js";

const sample = html`<bk-card class="demo-w-sm">
  <strong slot="header">Settings</strong><bk-chip slot="actions" tone="accent" size="sm">Beta</bk-chip>
  <bk-stack>
    <bk-input-text label="Display name" value="Alex"></bk-input-text>
    <bk-switch checked>Notifications</bk-switch>
  </bk-stack>
  <bk-button slot="footer" variant="ghost">Cancel</bk-button><bk-button slot="footer" variant="solid" tone="accent">Save</bk-button>
</bk-card>`;

const meta = {
  title: "Foundations/Theming",
  parameters: {
    docs: {
      description: {
        component: `Apps restyle the library through CSS custom properties only.

**Colours are derived from six base colours**: \`--bk-accent\`, \`--bk-neutral\`, \`--bk-success\`, \`--bk-warning\`, \`--bk-danger\`, \`--bk-info\`, plus an optional second accent \`--bk-accent-2\` for gradients (unset, it is the accent). Backgrounds, surfaces, text, lines, hover states, shadows and every \`-solid\` / \`-soft\` / \`-text\` / \`--bk-on-*\` variant follow from them, separately for light and dark, with lightness clamped so contrast stays ≥ 4.5:1. Set the bases on \`:root\`; to rebrand only a part of the page, set them on an element with \`data-bk-scope\` (or \`data-theme\`) so the derivations recompute there.

Beyond colours there are three tiers:

1. **Knobs** (\`--bk-radius-scale\`, \`--bk-space-scale\`, \`--bk-line-strength\`, \`--bk-gradient\`, …) change one quality of every component: shape, density, lines, shadows, labels, focus, selection, gradients. A look is about 10–15 of them; see *Foundations/Presets* and the *Knobs* story below. The full list is in USAGE.md.
2. **Global tokens** (\`--bk-accent\`, \`--bk-radius-md\`, \`--bk-font\`, …) change everything at once.
3. **Component tokens** (\`--bk-button-radius\`, \`--bk-button-accent-solid\`, \`--bk-card-shadow\`, \`--bk-field-border\`, …) change one component. Each one is listed in that component's docs.

Set them on \`:root\`, on a container, or on the element itself. App CSS always wins over the defaults, plain or layered. An app with its own token system just maps them: \`:root { --bk-accent: var(--ds-accent); }\`.`,
      },
    },
  },
} satisfies Meta;
export default meta;

export const Default: StoryObj = { render: () => sample };

/** Everything an accent fill reaches: solid buttons and chips, the switch, bars, gradient text. */
const accentSample = html`<bk-stack>
  <bk-text variant="h3" level="3">Ship it <bk-text variant="inherit" gradient>today</bk-text></bk-text>
  <bk-cluster><bk-button variant="solid" tone="accent" icon="add">New project</bk-button><bk-button>Cancel</bk-button>
    <bk-chip tone="accent" variant="solid" size="sm">New</bk-chip><bk-chip tone="accent" size="sm">Beta</bk-chip></bk-cluster>
  <bk-progress value="64" label="Upload"></bk-progress>
  <bk-switch checked>Notifications</bk-switch>
</bk-stack>`;

const tones = html`<bk-cluster>
  ${(["accent", "success", "warning", "danger", "attention", "info"] as const).map((t) => html`<bk-chip tone=${t} variant="solid" size="sm">${t}</bk-chip><bk-chip tone=${t} size="sm">${t}</bk-chip>`)}
</bk-cluster>`;

/** A palette preview: its own scope, so the derived colours recompute for it. */
const preview = (name: PaletteName) => {
  const p = palettes[name];
  // applyPalette sets the base colours on the element and adds data-bk-scope.
  return html`<div data-bk-scope class="demo-palette" ${ref((el) => el && applyPalette(name, el as HTMLElement))}>
    <div>
      <p class="demo-palette-title">${p.label} <code class="demo-palette-key">${name}</code></p>
      <p class="demo-palette-note">${p.description}</p>
    </div>
    ${sample}${tones}
  </div>`;
};

export const Palettes: StoryObj = {
  name: "Palettes",
  parameters: {
    docs: {
      description: {
        story: "Presets from `palettes.ts`: named sets of base colours. `applyPalette(\"ocean\")` sets them on `<html>`, `applyPalette(\"grape\", el)` on one subtree (it adds `data-bk-scope`). Each accent keeps ≥ 15° hue distance from every status colour, so a primary button never reads as success or danger.",
      },
    },
  },
  render: () => html`<div class="demo-palette-grid">
    ${(Object.keys(palettes) as PaletteName[]).map(preview)}
  </div>`,
};

export const PalettePicker: StoryObj = {
  name: "Palette picker",
  parameters: {
    docs: { description: { story: "Pick a preset or your own accent and second accent. `hueDistanceWarnings(accent)` flags an accent that sits too close to a status hue. The switch sets `--bk-gradient`." } },
  },
  render: () => {
    const root = document.createElement("div");
    const custom = { accent: "#4f46e5", "accent-2": "#db2777" };
    const update = (colors: PaletteName | { accent: string; "accent-2"?: string; neutral?: string }) => {
      const applied = applyPalette(colors, root.querySelector<HTMLElement>(".preview")!);
      const accent = applied.accent ?? palettes.indigo.colors.accent;
      render(hueDistanceWarnings(accent).map((w) => html`<bk-alert tone="warning">${w.message}</bk-alert>`), root.querySelector<HTMLElement>(".warnings")!);
    };
    render(html`<bk-stack class="demo-w-xl">
      <bk-cluster align="end">
        <bk-select label="Palette" value="indigo" class="demo-min-2xs"
          .options=${Object.entries(palettes).map(([value, p]) => ({ value, label: p.label }))}
          @change=${(e: Event) => update((e.target as HTMLInputElement).value as PaletteName)}></bk-select>
        <bk-input-color label="Custom accent" value="#4f46e5" class="demo-min-2xs"
          @input=${(e: Event) => { custom.accent = (e.target as HTMLInputElement).value; update({ ...custom, neutral: palettes.indigo.colors.neutral }); }}></bk-input-color>
        <bk-input-color label="Second accent" value="#db2777" class="demo-min-2xs"
          @input=${(e: Event) => { custom["accent-2"] = (e.target as HTMLInputElement).value; update({ ...custom, neutral: palettes.indigo.colors.neutral }); }}></bk-input-color>
        <bk-switch @change=${(e: Event) => root.querySelector<HTMLElement>(".preview")!.style.setProperty("--bk-gradient", (e.target as HTMLInputElement).checked ? "1" : "0")}>Gradient</bk-switch>
      </bk-cluster>
      <div class="warnings" aria-live="polite" class="demo-list-tight"></div>
      <bk-surface class="preview" layer="base" padding="4"><bk-stack>${sample}${accentSample}${tones}</bk-stack></bk-surface>
    </bk-stack>`, root);
    update("indigo");
    return root;
  },
};

export const SecondAccent: StoryObj = {
  name: "Second accent",
  parameters: {
    width: "2xl",
    docs: {
      description: {
        story: "`--bk-accent-2` is an optional seventh base colour with the same derived set as the accent (`--bk-accent-2-solid|hover|active|soft|text`, `--bk-on-accent-2`) and the gradients `--bk-accent-gradient`, `--bk-accent-gradient-hover`, `--bk-accent-gradient-text`. The knob `--bk-gradient: 1` turns every accent fill into a gradient from the accent to the second accent; `--bk-gradient-angle` sets its direction; `--bk-button-gradient` and `--bk-chip-gradient` switch it for one component only. `<bk-text gradient>` paints a word. The colour sweep test proves `--bk-on-accent` readable on both ends.",
      },
    },
  },
  render: () => html`<bk-grid min="260px">
    <bk-stack><p class="demo-palette-title">Flat (default)</p>
      <div data-bk-scope class="demo-palette" style="--bk-accent: oklch(0.55 0.2 278); --bk-accent-2: oklch(0.6 0.2 330)">${accentSample}</div></bk-stack>
    <bk-stack><p class="demo-palette-title">--bk-gradient: 1</p>
      <div data-bk-scope class="demo-palette" style="--bk-accent: oklch(0.55 0.2 278); --bk-accent-2: oklch(0.6 0.2 330); --bk-gradient: 1">${accentSample}</div></bk-stack>
    <bk-stack><p class="demo-palette-title">Buttons only, 300deg</p>
      <div data-bk-scope class="demo-palette" style="--bk-accent: #ff3d7f; --bk-accent-2: #f07800; --bk-button-gradient: 1; --bk-gradient-angle: 300deg">${accentSample}</div></bk-stack>
  </bk-grid>`,
};

const knobSample = html`<bk-card heading="Settings" level="3">
  <bk-chip slot="actions" tone="accent" size="sm">Beta</bk-chip>
  <bk-stack>
    <bk-input-text label="Display name" value="Alex"></bk-input-text>
    <bk-segmented value="week" label="Range" size="sm"><bk-segmented-item value="day">Day</bk-segmented-item><bk-segmented-item value="week">Week</bk-segmented-item></bk-segmented>
    <bk-switch checked>Notifications</bk-switch>
  </bk-stack>
  <bk-button slot="footer" variant="ghost">Cancel</bk-button><bk-button slot="footer" variant="solid" tone="accent">Save</bk-button>
</bk-card>`;

export const Knobs: StoryObj = {
  name: "Knobs",
  parameters: {
    width: "2xl",
    docs: {
      description: {
        story: "The same card with one knob changed in each cell. A knob changes one quality of every component; combine 10–15 of them for a look (see Foundations/Presets).",
      },
    },
  },
  render: () => html`<bk-grid min="240px">
    <bk-stack><p class="demo-palette-title">Default</p><div data-bk-scope class="demo-palette">${knobSample}</div></bk-stack>
    <bk-stack><p class="demo-palette-title">--bk-radius-scale: 0.3</p><div data-bk-scope class="demo-palette" style="--bk-radius-scale: 0.3">${knobSample}</div></bk-stack>
    <bk-stack><p class="demo-palette-title">--bk-radius-scale: 1.6</p><div data-bk-scope class="demo-palette" style="--bk-radius-scale: 1.6">${knobSample}</div></bk-stack>
    <bk-stack><p class="demo-palette-title">--bk-space-scale: 0.85, --bk-control-scale: 0.9</p><div data-bk-scope class="demo-palette" style="--bk-space-scale: 0.85; --bk-control-scale: 0.9">${knobSample}</div></bk-stack>
    <bk-stack><p class="demo-palette-title">--bk-space-scale: 1.2</p><div data-bk-scope class="demo-palette" style="--bk-space-scale: 1.2">${knobSample}</div></bk-stack>
    <bk-stack><p class="demo-palette-title">--bk-line-strength: 1.8</p><div data-bk-scope class="demo-palette" style="--bk-line-strength: 1.8">${knobSample}</div></bk-stack>
    <bk-stack><p class="demo-palette-title">--bk-shadow-strength: 0</p><div data-bk-scope class="demo-palette" style="--bk-shadow-strength: 0">${knobSample}</div></bk-stack>
    <bk-stack><p class="demo-palette-title">--bk-field-fill: 1</p><div data-bk-scope class="demo-palette" style="--bk-field-fill: 1">${knobSample}</div></bk-stack>
    <bk-stack><p class="demo-palette-title">--bk-label-transform: uppercase</p><div data-bk-scope class="demo-palette" style="--bk-label-transform: uppercase; --bk-label-tracking: 0.06em; --bk-label-size: var(--bk-text-xs)">${knobSample}</div></bk-stack>
    <bk-stack><p class="demo-palette-title">--bk-current-tint: 1, --bk-tint: 1</p><div data-bk-scope class="demo-palette" style="--bk-accent: oklch(0.55 0.2 278); --bk-current-tint: 1; --bk-tint: 1">${knobSample}</div></bk-stack>
    <bk-stack><p class="demo-palette-title">--bk-accent-light: 1</p><div data-bk-scope class="demo-palette" style="--bk-accent: oklch(0.85 0.13 168); --bk-accent-light: 1">${knobSample}</div></bk-stack>
    <bk-stack><p class="demo-palette-title">--bk-glow-strength: 1, --bk-gradient: 1</p><div data-bk-scope class="demo-palette" style="--bk-accent: oklch(0.55 0.2 278); --bk-accent-2: oklch(0.6 0.2 330); --bk-glow-strength: 1; --bk-gradient: 1">${knobSample}</div></bk-stack>
  </bk-grid>`,
};

export const GlobalTokens: StoryObj = {
  name: "Global tokens",
  render: () => html`<div data-bk-scope style="--bk-accent: oklch(0.62 0.19 150); --bk-radius-md: 2px; --bk-radius-lg: 4px; --bk-font: Georgia, serif">${sample}</div>`,
};

export const ComponentTokens: StoryObj = {
  name: "Component tokens",
  render: () => html`<style>
      .brand {
        --bk-button-radius: 999px;
        --bk-button-accent-solid: oklch(0.7 0.18 50);
        --bk-button-accent-on: oklch(0.2 0.05 50);
        --bk-button-accent-hover: oklch(0.65 0.18 50);
        --bk-button-text-transform: uppercase;
        --bk-button-letter-spacing: 0.06em;
        --bk-card-radius: 20px;
        --bk-card-shadow: 0 10px 30px oklch(0.7 0.18 50 / 0.25);
        --bk-field-radius: 999px;
        --bk-field-border-focus: oklch(0.7 0.18 50);
        --bk-field-focus-ring: 0 0 0 3px oklch(0.7 0.18 50 / 0.3);
        --bk-switch-track-on: oklch(0.7 0.18 50);
      }
    </style><div class="brand">${sample}</div>`,
};

export const ScopedDarkTheme: StoryObj = {
  name: "Scoped dark theme",
  render: () => html`<bk-surface data-theme="dark" layer="base" padding="6">${sample}</bk-surface>`,
};
