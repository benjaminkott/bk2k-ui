import type { Meta, StoryObj } from "@storybook/web-components-vite";
import { html } from "lit";
import { ref } from "lit/directives/ref.js";
import "../index.js";
import { applyPalette, palettes } from "../palettes.js";
import { applyLook, looks, type Look, type LookName } from "../looks.js";

/*
 * The same interface in each look, light and dark. A look is only custom properties of form
 * (looks.ts), a palette only colours (palettes.ts): the difference between the columns comes from
 * the knobs in tokens.ts.
 */

const paletteOf = (name: LookName) => (looks[name] as Look).palette;

const sample = (name: LookName, theme: "light" | "dark", withPalette = false) => html`<div data-theme=${theme} class="demo-look"
    ${ref((el) => {
      if (!el) return;
      const palette = paletteOf(name);
      if (withPalette && palette) applyPalette(palette, el as HTMLElement);
      applyLook(name, el as HTMLElement);
    })}>
  <bk-stack>
    <bk-stack>
      <bk-text variant="eyebrow">${theme}</bk-text>
      <bk-text variant="display" level="2">${looks[name].label}${withPalette && paletteOf(name) ? ` + ${palettes[paletteOf(name)!].label}` : ""}</bk-text>
      <bk-text variant="small" muted>${looks[name].description}</bk-text>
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
  title: "Foundations/Looks",
  tags: ["dev", "!autodocs"],
  parameters: { layout: "fullscreen" },
} satisfies Meta;
export default meta;
type Story = StoryObj;

/** Every look in light and dark with the default colours, so only the form differs: two looks per row, each one's light and dark next to each other on one line. */
export const AllLooks: Story = {
  name: "All looks",
  render: () => html`<bk-grid cols="4" min="10rem" class="demo-look-grid">
    ${(Object.keys(looks) as LookName[]).map((name) => html`${sample(name, "light")}${sample(name, "dark")}`)}
  </bk-grid>`,
};

/** Each look with the palette it was made with (`palette` in looks.ts): `applyPalette()` for the colours, `applyLook()` for the form. Any other pair works as well. */
export const WithTheirPalettes: Story = {
  name: "With their palettes",
  render: () => html`<bk-grid cols="4" min="10rem" class="demo-look-grid">
    ${(Object.keys(looks) as LookName[]).map((name) => html`${sample(name, "light", true)}${sample(name, "dark", true)}`)}
  </bk-grid>`,
};
