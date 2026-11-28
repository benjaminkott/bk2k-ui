import type { Meta, StoryObj } from "@storybook/web-components-vite";
import { html } from "lit";
import { elevationPresets, type ElevationPreset } from "../elevation.js";
import type { BkDialog } from "../components/bk-dialog.js";
import type { BkToastGroup } from "../components/bk-toast-group.js";
import "../index.js";

type Args = { preset: ElevationPreset | "custom"; shadowStrength: number; surfaceLift: number; borders: boolean };
type Theme = "light" | "dark";

type Knobs = { shadowStrength: number; surfaceLift: number; layerBorder: string };

const settingsOf = (a: Args) =>
  a.preset === "custom"
    ? { shadowStrength: a.shadowStrength, surfaceLift: a.surfaceLift, layerBorder: a.borders ? "var(--bk-line)" : "transparent" }
    : elevationPresets[a.preset].settings;

const layer = (name: string, note: string) => html`<div class="demo-caption"><code>${name}</code> · ${note}</div>`;

/** The scene root of the element an event came from (each theme has its own dialog and toaster). */
const sceneOf = (e: Event) => (e.currentTarget as HTMLElement).closest<HTMLElement>("[data-scene]")!;
const openDialog = (e: Event) => sceneOf(e).querySelector<BkDialog>("bk-dialog")!.show();
const showToast = (e: Event) => sceneOf(e).querySelector<BkToastGroup>("bk-toast-group")!.show("Saved. Toasts sit on the overlay layer.");

/**
 * One composed scene of real components, one per layer. Every surface comes from the layer tokens,
 * so the knobs set on the scene root restyle all of it. The menu, popover, dialog and toast open
 * on click (stories never open overlays on load); they live inside the scene and follow its knobs.
 */
const scene = (theme: Theme, k: Knobs, tag = "") => {
  const name = theme === "light" ? "Light" : "Dark";
  /** Names stay unique when several scenes share a page (Presets). */
  const who = `${theme}${tag ? `, ${tag}` : ""}`;
  return html`<div data-scene data-theme=${theme} data-bk-scope class="demo-scene" style="--bk-shadow-strength:${k.shadowStrength};--bk-surface-lift:${k.surfaceLift};--bk-layer-border:${k.layerBorder}">
  <bk-surface layer="sticky" radius="none" padding="0" class="demo-scene-header">
    <bk-bar class="demo-scene-bar">
      <strong>${name}</strong>${layer("sticky", "header, sidebar")}
      <bk-menu slot="end" label="Scene actions">
        <bk-button variant="ghost" slot="trigger" icon="more-vert" label="Open the menu (${who})"></bk-button>
        <bk-menu-item value="edit" icon="edit">Edit</bk-menu-item>
        <bk-menu-item value="duplicate" icon="copy">Duplicate</bk-menu-item>
        <bk-menu-divider></bk-menu-divider>
        <bk-menu-item value="delete" icon="delete" tone="danger">Delete</bk-menu-item>
      </bk-menu>
    </bk-bar>
  </bk-surface>
  <div class="demo-scene-body">
    <bk-surface layer="sticky" radius="none" padding="2" class="demo-scene-side">
      <bk-nav label="Scene navigation, ${who}" collapsed>
        <bk-nav-item href="#home" icon="home" current>Home</bk-nav-item>
        <bk-nav-item href="#inbox" icon="inbox" count="3">Inbox</bk-nav-item>
        <bk-nav-item href="#settings" icon="settings">Settings</bk-nav-item>
      </bk-nav>
    </bk-surface>
    <div class="demo-scene-main">
      ${layer("base", "page background")}
      <div class="demo-scene-tiles">
        <bk-card heading="Card" level="3">
          ${layer("raised", "bk-card, bk-panel")}
          <bk-surface layer="sunken" padding="3" radius="md" class="demo-scene-well">${layer("sunken", "wells, tracks")}</bk-surface>
          <bk-segmented value="a" size="sm" aria-label="View (${who})"><bk-segmented-item value="a">List</bk-segmented-item><bk-segmented-item value="b">Grid</bk-segmented-item></bk-segmented>
          <bk-cluster slot="footer">
            <bk-button size="sm">Secondary</bk-button>
            <bk-button size="sm" floating icon="chevron-down">Floating</bk-button>
          </bk-cluster>
        </bk-card>
        <div class="demo-scene-column">
          <bk-surface layer="overlay" padding="3" radius="md">
            <strong class="demo-small">Overlay</strong>
            ${layer("overlay", "menus, popovers, toasts")}
            <bk-cluster class="demo-scene-actions">
              <bk-popover label="Popover (${who})">
                <bk-button slot="trigger" size="sm">Popover</bk-button>
                <p class="demo-scene-popover-text">A real popover on the overlay layer.</p>
              </bk-popover>
              <bk-button size="sm" @click=${showToast}>Toast</bk-button>
            </bk-cluster>
          </bk-surface>
          <bk-surface layer="modal" padding="4" radius="xl">
            <strong>Delete this project?</strong>
            <p class="demo-scene-dialog-text">The dialog surface.</p>
            <bk-bar><bk-button slot="end" size="sm" @click=${openDialog}>Open dialog</bk-button><bk-button slot="end" size="sm" variant="solid" tone="danger">Delete</bk-button></bk-bar>
            ${layer("modal", "dialogs, drawers")}
          </bk-surface>
        </div>
      </div>
    </div>
  </div>
  <bk-dialog heading="Delete project?" size="sm">
    <p class="demo-flush">A real dialog on the modal layer, opened from the ${who} scene.</p>
    <bk-button slot="footer" data-close value="cancel">Cancel</bk-button>
    <bk-button slot="footer" data-close value="delete" variant="solid" tone="danger">Delete</bk-button>
  </bk-dialog>
  <bk-toast-group position="bottom-end"></bk-toast-group>
</div>`;
};

const pair = (k: Knobs, tag = "") =>
  html`<div class="demo-scene-pair">${scene("light", k, tag)}${scene("dark", k, tag)}</div>`;

const meta = {
  title: "Foundations/Elevation & Surfaces",
  args: { preset: "soft", shadowStrength: 1, surfaceLift: 0.045, borders: true },
  argTypes: {
    preset: { control: "select", options: [...Object.keys(elevationPresets), "custom"] },
    shadowStrength: { name: "--bk-shadow-strength", control: { type: "range", min: 0, max: 2, step: 0.05 } },
    surfaceLift: { name: "--bk-surface-lift", control: { type: "range", min: 0, max: 0.1, step: 0.005 } },
    borders: { name: "--bk-layer-border", control: "boolean" },
  },
  parameters: {
    docs: {
      description: {
        component: `Depth is one model: every component draws background, border and shadow from **layer tokens**
(\`--bk-layer-{sunken|base|sticky|raised|overlay|modal}-{bg|border|shadow}\`). Three knobs restyle all of them:
\`--bk-shadow-strength\` (0 flat … 2 deep), \`--bk-surface-lift\` (dark mode: lighter surface per level) and
\`--bk-layer-border\`. Presets: \`applyElevation("soft" | "flat" | "crisp" | "deep" | "tonal")\` from \`@bk2k/ui/elevation.js\`.
The scene is built from real components only: \`bk-surface\` bars (sticky), \`bk-nav\`, \`bk-card\` (raised) with a sunken
well, a floating \`bk-button\`, overlay and modal surfaces, and a real \`bk-menu\`, \`bk-popover\`, \`bk-dialog\` and toast
that open on click. Pick a preset or move the sliders (preset "custom"); both themes update side by side.`,
      },
    },
  },
  render: (a) => pair(settingsOf(a)),
} satisfies Meta<Args>;
export default meta;
type Story = StoryObj<Args>;

export const Playground: Story = {};

export const Presets: Story = {
  render: () => html`<bk-stack>${Object.entries(elevationPresets).map(([k, p]) => html`<bk-stack>
    <div><strong>${p.label}</strong> <code class="demo-muted">applyElevation("${k}")</code><div class="demo-note">${p.description}</div></div>
    ${pair(p.settings, p.label.toLowerCase())}</bk-stack>`)}</bk-stack>`,
};

/**
 * A real `<bk-shell-app>` under the same knobs: header, sidebar and status bar on the sticky layer,
 * the page on the base layer, cards and a panel raised, the drawers (narrow width) modal.
 * One shell per story, so the page keeps a single banner and main landmark.
 */
export const AppShell: Story = {
  name: "In an app shell",
  parameters: { layout: "fullscreen", stage: "full" },
  args: { theme: "light" } as Partial<Args>,
  argTypes: { theme: { control: "inline-radio", options: ["light", "dark"] } } as never,
  render: (a) => {
    const theme = (a as Args & { theme?: Theme }).theme ?? "light";
    const k = settingsOf(a);
    return html`<div data-theme=${theme} data-bk-scope style="--bk-shadow-strength:${k.shadowStrength};--bk-surface-lift:${k.surfaceLift};--bk-layer-border:${k.layerBorder}">
      <bk-shell-app>
        <bk-brand slot="sidebar-header">Studio</bk-brand>
        <bk-nav slot="sidebar" label="App navigation">
          <bk-nav-item href="#home" icon="home" current>Home</bk-nav-item>
          <bk-nav-item href="#inbox" icon="inbox" count="3">Inbox</bk-nav-item>
          <bk-nav-group label="Projects" icon="folder" collapsible open>
            <bk-nav-item href="#alpha">Alpha</bk-nav-item><bk-nav-item href="#beta">Beta</bk-nav-item>
          </bk-nav-group>
        </bk-nav>
        <span slot="header">${layer("sticky", "header, sidebar, status bar")}</span>
        <bk-button variant="ghost" slot="header-end" icon="settings" label="Settings"></bk-button>
        <bk-pane>
          <bk-page-header slot="header" heading="Overview" level="2" description="The page sits on the base layer."></bk-page-header>
          <bk-stack>
          <bk-grid min="220px">
            <bk-card heading="Card">${layer("raised", "bk-card")}</bk-card>
            <bk-card heading="Elevated" variant="elevated">${layer("overlay shadow", "variant=elevated")}</bk-card>
            <bk-card heading="Flat" variant="flat">${layer("sunken", "variant=flat")}</bk-card>
          </bk-grid>
          <bk-panel heading="Panel" description="Raised background" class="demo-scene-panel" style="--bk-panel-border:1px solid var(--bk-layer-raised-border);--bk-panel-radius:var(--bk-radius-lg)">
            ${layer("raised", "bk-panel")}
          </bk-panel>
          </bk-stack>
        </bk-pane>
        <span slot="statusbar">Ready</span>
      </bk-shell-app>
    </div>`;
  },
};
