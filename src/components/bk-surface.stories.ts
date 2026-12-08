import type { Meta, StoryObj } from "@storybook/web-components-vite";
import { html } from "lit";
import { ifDefined } from "lit/directives/if-defined.js";
import "./bk-grid.js";
import "./bk-nav.js";
import "./bk-nav-item.js";
import "./bk-stack.js";
import "./bk-surface.js";

type Args = { layer: string; padding: string; radius: string; bordered: boolean; layered?: boolean; tone?: string };

const meta = {
  title: "Containers/Surface",
  component: "bk-surface",
  args: { layer: "raised", padding: "", radius: "lg", bordered: false, tone: "" },
  argTypes: {
    layer: { control: "inline-radio", options: ["base", "sunken", "sticky", "raised", "overlay", "modal"] },
    padding: { control: "select", options: ["", "0", "2", "3", "4", "6", "8"] },
    radius: { control: "inline-radio", options: ["none", "sm", "md", "lg", "xl", "full"] },
    tone: { control: "select", options: ["", "neutral", "accent", "info", "success", "warning", "danger", "attention"] },
    layered: { control: false },
  },
  parameters: {
    docs: { description: { component: "The container primitive. Content components (navigation, lists, charts, forms) have no surface of their own; put them into a container. Surfaces follow the elevation model, so `applyElevation()` presets restyle all of them." } },
  },
  render: (a) => html`<bk-surface class="demo-w-sm" layer=${a.layer} padding=${a.padding} radius=${a.radius} ?bordered=${a.bordered}
    tone=${ifDefined(a.tone || undefined)}>
    A surface on the <strong>${a.layer}</strong> layer.
  </bk-surface>`,
} satisfies Meta<Args>;
export default meta;
type Story = StoryObj<Args>;

export const Playground: Story = {};

/** `tone` tints a surface for a status block or a live notice: a soft background and a calm border in the tone. */
export const Tones: Story = {
  render: () => html`<bk-grid min="160px">
    ${["neutral", "accent", "info", "success", "warning", "danger", "attention"].map((t) => html`<bk-surface tone=${t} padding="3" radius="md"><strong>${t}</strong></bk-surface>`)}
  </bk-grid>`,
};

/** Each `layer` takes its background, border and shadow from the elevation model. */
export const Layers: Story = {
  render: () => html`<bk-surface layer="base" bordered padding="6"><bk-grid min="160px">
    ${["sunken", "raised", "overlay", "modal", "sticky"].map((l) => html`<bk-surface layer=${l} padding="4"><strong>${l}</strong></bk-surface>`)}
  </bk-grid></bk-surface>`,
};

/**
 * `layered`: a closed area (a session pane, a tool window) is the base of its content. On the left a plain
 * surface: the raised boxes in it have its colour. On the right a layered one: they step up from it, as
 * they do from the page (in dark mode a lighter colour; in light mode border and shadow).
 */
export const Layered: Story = {
  render: () => html`<bk-grid min="240px">
    ${[false, true].map((layered) => html`<bk-surface ?layered=${layered} padding="4"><bk-stack>
      <strong>${layered ? "layered" : "plain"}</strong>
      <bk-surface padding="3" radius="md">raised</bk-surface>
      <bk-surface layer="sunken" padding="3" radius="md">sunken</bk-surface>
    </bk-stack></bk-surface>`)}
  </bk-grid>`,
};

/** Content components have no surface of their own: a navigation in a surface. */
export const NavInAContainer: Story = {
  name: "Content in a container",
  render: () => html`<bk-surface class="demo-w-xs" layer="raised" padding="2">
    <bk-nav label="Projects">
      <bk-nav-item href="#" icon="folder" current>Design review</bk-nav-item>
      <bk-nav-item href="#" icon="folder">Q3 report</bk-nav-item>
      <bk-nav-item href="#" icon="folder">Onboarding</bk-nav-item>
    </bk-nav>
  </bk-surface>`,
};

/** `selected` marks the chosen surface among several of the same rank, such as the active pane among tiles. */
export const Selected: Story = {
  parameters: { width: "lg" },
  render: () => html`<bk-grid min="160">
    <bk-surface>Pane one</bk-surface>
    <bk-surface selected aria-current="true">Pane two (selected)</bk-surface>
    <bk-surface>Pane three</bk-surface>
  </bk-grid>`,
};
