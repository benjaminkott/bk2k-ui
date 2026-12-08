import type { Meta, StoryObj } from "@storybook/web-components-vite";
import { html } from "lit";
import "./bk-float.js";
import type { BkFloat } from "./bk-float.js";
import "./bk-button.js";
import "./bk-cluster.js";
import "./bk-surface.js";
import "./bk-text.js";

type Args = { contained: boolean; placement: BkFloat["placement"] };
const meta = {
  title: "Layout/Float",
  component: "bk-float",
  parameters: { width: "md" },
  args: { contained: true, placement: "bottom-end" },
  argTypes: { contained: { control: false } },
  render: (a) => html`<div class="demo-float-stage">
    <bk-text>Content stays in the normal flow. The action sits over this positioned area.</bk-text>
    <bk-float contained placement=${a.placement}><bk-button variant="solid" tone="accent">Upload documents</bk-button></bk-float>
  </div>`,
} satisfies Meta<Args>;
export default meta;
type Story = StoryObj<Args>;
export const Playground: Story = {};
export const Corners: Story = {
  argTypes: { placement: { control: false } },
  render: () => html`<div class="demo-float-stage">
    ${(["top-start", "top-end", "bottom-start", "bottom-end"] as const).map((p) => html`
      <bk-float contained placement=${p}><bk-button>${p}</bk-button></bk-float>`)}
  </div>`,
};
export const Centered: Story = {
  argTypes: { placement: { control: false } },
  render: () => html`<div class="demo-float-stage demo-float-stage-tall">
    ${(["top-center", "bottom-center", "center-start", "center-end"] as const).map((p) => html`
      <bk-float contained placement=${p}><bk-button>${p}</bk-button></bk-float>`)}
  </div>`,
};
export const WithASurface: Story = {
  render: (a) => html`<div class="demo-float-stage">
    <bk-float contained placement=${a.placement}>
      <bk-surface layer="overlay" padding="sm">
        <bk-cluster><bk-button variant="ghost">Download</bk-button><bk-button variant="solid" tone="accent">Upload</bk-button></bk-cluster>
      </bk-surface>
    </bk-float>
  </div>`,
};
