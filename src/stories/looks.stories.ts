import type { Meta, StoryObj } from "@storybook/web-components-vite";
import { html } from "lit";
import { ref } from "lit/directives/ref.js";
import "../index.js";
import { applyPreset, presets, type PresetName } from "../presets.js";

/*
 * The same interface in each preset, light and dark. A preset is only custom properties
 * (presets.ts): the difference between the columns comes from the knobs in tokens.ts.
 */

const sample = (name: PresetName, theme: "light" | "dark") => html`<div data-theme=${theme} class="demo-preset"
    ${ref((el) => el && applyPreset(name, el as HTMLElement))}>
  <bk-stack>
    <bk-stack>
      <bk-text variant="eyebrow">${theme}</bk-text>
      <bk-text variant="display" level="2">${presets[name].label}</bk-text>
      <bk-text variant="small" muted>${presets[name].description}</bk-text>
    </bk-stack>
    <bk-cluster>
      <bk-button variant="solid" tone="accent" icon="add">New project</bk-button>
      <bk-button>Cancel</bk-button>
      <bk-button variant="ghost" icon="more-horiz" label="More"></bk-button>
    </bk-cluster>
    <bk-card heading="Visual Editing" level="3">
      <bk-chip slot="actions" size="sm" tone="success" dot>Published</bk-chip>
      <bk-stack>
        <bk-text variant="small" muted>Concept paper and field test, updated 2 hours ago.</bk-text>
        <bk-input-text label="Name" value="Visual Editing"></bk-input-text>
        <bk-select label="Access" value="people"><option value="private">Private</option><option value="people">Selected people</option><option value="public">Public</option></bk-select>
        <bk-checkbox checked>Notify people</bk-checkbox>
        <bk-switch checked>Allow comments</bk-switch>
      </bk-stack>
    </bk-card>
    <bk-segmented value="week" label="Range"><bk-segmented-item value="day">Day</bk-segmented-item><bk-segmented-item value="week">Week</bk-segmented-item><bk-segmented-item value="month">Month</bk-segmented-item></bk-segmented>
    <bk-tabs value="files" label="Sections"><bk-tabs-item value="files">Files</bk-tabs-item><bk-tabs-item value="history">History</bk-tabs-item><bk-tabs-item value="people">People</bk-tabs-item></bk-tabs>
    <bk-facts><bk-facts-item label="Owner">Alex</bk-facts-item><bk-facts-item label="Size">45.9 MB</bk-facts-item></bk-facts>
    <bk-alert tone="warning" heading="Trial ends in 3 days">Add a payment method to keep your projects.</bk-alert>
    <bk-progress value="62" label="Upload" tone="accent"></bk-progress>
    <bk-cluster><bk-chip tone="accent" variant="solid">New</bk-chip><bk-chip>Draft</bk-chip><bk-chip tone="info">In review</bk-chip><bk-chip tone="danger" variant="solid">Failed</bk-chip></bk-cluster>
  </bk-stack>
</div>`;

const meta = {
  title: "Foundations/Presets",
  tags: ["dev", "!autodocs"],
  parameters: { layout: "fullscreen" },
} satisfies Meta;
export default meta;
type Story = StoryObj;

/** Every preset in light and dark, side by side: two presets per row, each one's light and dark next to each other on one line. */
export const AllPresets: Story = {
  name: "All presets",
  render: () => html`<bk-grid cols="4" class="demo-preset-grid">
    ${(Object.keys(presets) as PresetName[]).map((name) => html`${sample(name, "light")}${sample(name, "dark")}`)}
  </bk-grid>`,
};
