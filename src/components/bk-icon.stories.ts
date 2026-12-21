import type { Meta, StoryObj } from "@storybook/web-components-vite";
import { html } from "lit";
import { ifDefined } from "lit/directives/if-defined.js";
import { iconNames, registerIcons } from "../icons/registry.js";
import "./bk-icon.js";
import "./bk-grid.js";
import "./bk-cluster.js";
import "./bk-surface.js";
import "./bk-stack.js";
import "./bk-chip.js";
import "./bk-button.js";
import "./bk-select.js";
import { flagCodes } from "../icons/flag-codes.js";

type Args = { name: string; size?: string; label: string; tone?: string; muted: boolean; spin: boolean };

const meta = {
  title: "Display/Icon",
  component: "bk-icon",
  args: { name: "favorite", label: "", muted: false, spin: false },
  argTypes: {
    name: { control: "select", options: iconNames() },
    size: { control: "inline-radio", options: [undefined, "xs", "sm", "md", "lg", "xl"] },
    tone: { control: "inline-radio", options: [undefined, "neutral", "accent", "info", "success", "warning", "danger", "attention"] },
  },
  parameters: {
    docs: {
      description: {
        component: "Icons come from a registry. The core set below ships with the library (Material Symbols Rounded). Register more with `registerIcons({ name: svgString })`, for example straight from `@material-symbols/svg-400/rounded/<name>.svg?raw`.",
      },
    },
  },
  render: (a) => html`<bk-icon name=${a.name} size=${ifDefined(a.size || undefined)} label=${a.label} tone=${ifDefined(a.tone || undefined)} ?muted=${a.muted} ?spin=${a.spin} class="demo-icon-xl"></bk-icon>`,
} satisfies Meta<Args>;
export default meta;

export const Playground: StoryObj<Args> = {};

/** A tone gives the icon the text colour of a meaning; `muted` makes it quiet. Without them it follows the text. */
export const Tones: StoryObj<Args> = {
  render: () => html`<bk-cluster>
    <bk-icon name="favorite" size="lg" label="No tone"></bk-icon>
    <bk-icon name="favorite" size="lg" muted label="Muted"></bk-icon>
    ${(["neutral", "accent", "info", "success", "warning", "danger", "attention"] as const).map((t) => html`<bk-icon name="favorite" size="lg" tone=${t} label=${t}></bk-icon>`)}
  </bk-cluster>`,
};

/** The size presets: `xs`, `sm`, `md`, `lg` and `xl`. Without `size` the icon follows the font size. */
export const Sizes: StoryObj<Args> = {
  render: () => html`<bk-cluster>
    ${(["xs", "sm", "md", "lg", "xl"] as const).map((s) => html`<bk-icon name="favorite" size=${s} label=${s}></bk-icon>`)}
  </bk-cluster>`,
};

/** `spin` rotates the icon for a busy state. With reduced motion it stands still. */
export const Spinning: StoryObj<Args> = {
  render: () => html`<bk-cluster>
    <bk-icon name="progress-activity" size="lg" spin label="Loading"></bk-icon>
    <bk-icon name="sync" size="lg" spin tone="accent" label="Syncing"></bk-icon>
  </bk-cluster>`,
};

/** Every icon of the library, with its name. */
export const CoreSet: StoryObj<Args> = {
  name: "Core set",
  render: () => html`<bk-grid min="2xs">
    ${iconNames().map((n) => html`<bk-surface layer="base" bordered padding="sm" radius="md" class="demo-icon-tile">
      <bk-icon name=${n} size="lg"></bk-icon>${n}</bk-surface>`)}
  </bk-grid>`,
};

/**
 * A flag is the icon `flag-<code>`: the code of the country in lower case (`flag-de`, `flag-gb`). It keeps its own
 * colours, and a page loads only the flags that it shows. A flag shows a country, not a language: the app decides
 * which country stands for a language. Write the name next to the flag.
 */
export const Flags: StoryObj<Args> = {
  render: () => html`<bk-stack>
    <bk-cluster>
      ${["de", "gb", "fr", "es", "it", "pl", "jp", "kr", "in", "sa", "br", "eu"].map((c) => html`<bk-icon name=${`flag-${c}`} size="lg"></bk-icon>`)}
    </bk-cluster>
    <bk-cluster>
      <bk-chip icon="flag-de">German</bk-chip>
      <bk-chip icon="flag-jp" variant="outline">Japanese</bk-chip>
      <bk-button icon="flag-fr" variant="outline">French</bk-button>
    </bk-cluster>
    <bk-select class="demo-w-sm" label="Languages" multiple select-all clearable>
      <option value="de" data-icon="flag-de" selected>German</option>
      <option value="en" data-icon="flag-gb" selected>English</option>
      <option value="fr" data-icon="flag-fr">French</option>
      <option value="ja" data-icon="flag-jp">Japanese</option>
    </bk-select>
  </bk-stack>`,
};

/** Every flag, with its code. */
export const FlagSet: StoryObj<Args> = {
  name: "Flag set",
  render: () => html`<bk-grid min="2xs">
    ${flagCodes.map((c) => html`<bk-surface layer="base" bordered padding="sm" radius="md" class="demo-icon-tile">
      <bk-icon name=${`flag-${c}`} size="lg"></bk-icon>${c}</bk-surface>`)}
  </bk-grid>`,
};

/** `registerIcons()` adds an icon of the app under a name. `--bk-icon-color` sets its colour. */
export const CustomIcon: StoryObj<Args> = {
  name: "Registering an icon",
  render: () => {
    registerIcons({ bolt: `<svg viewBox="0 0 24 24"><path d="M13 2 4 14h7l-1 8 9-12h-7z"/></svg>` });
    return html`<bk-icon name="bolt" class="demo-icon-xl" style="--bk-icon-color: var(--bk-warning-solid)"></bk-icon>`;
  },
};
