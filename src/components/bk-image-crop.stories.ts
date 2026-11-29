import type { Meta, StoryObj } from "@storybook/web-components-vite";
import { html } from "lit";
import "./bk-button.js";
import "./bk-image-crop.js";
import "./bk-stack.js";
import "./bk-text.js";

/** A picture of its own: a landscape with clear parts, so the crop is easy to see. */
const picture = "data:image/svg+xml," + encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="800" viewBox="0 0 1200 800">
  <rect width="1200" height="800" fill="#cfe3f5"/><circle cx="880" cy="190" r="90" fill="#f4c542"/>
  <path d="M0 800V520l220-190 190 160 260-250 330 300 200-120v380z" fill="#6c8ea6"/><path d="M0 800V640l300-120 300 100 300-110 300 90v200z" fill="#41685a"/>
  <rect x="520" y="560" width="160" height="120" fill="#e8dcc4"/><path d="M500 560l100-80 100 80z" fill="#a24b3b"/>
</svg>`);

type Args = { ratio: string; shape: string; size: string; label: string; zoom: number; crossorigin?: string };

const meta = {
  title: "Forms/Image Crop",
  component: "bk-image-crop",
  parameters: { width: "md" },
  args: { ratio: "1", shape: "circle", size: "md", label: "Profile photo", zoom: 1 },
  argTypes: { crossorigin: { control: false }, zoom: { control: { type: "range", min: 1, max: 4, step: 0.25 } }, shape: { control: "inline-radio", options: ["square", "circle"] }, size: { control: "inline-radio", options: ["sm", "md", "lg"] } },
  render: (a) => html`<bk-image-crop src=${picture} ratio=${a.ratio} shape=${a.shape} size=${a.size} label=${a.label} .zoom=${a.zoom}></bk-image-crop>`,
} satisfies Meta<Args>;
export default meta;
type Story = StoryObj<Args>;

export const Playground: Story = {};

/** `ratio` fits a cover: `16/9`, `3/1`. The frame keeps the ratio at any zoom. */
export const Ratio: Story = {
  args: { ratio: "16/9", shape: "square", label: "Cover image" },
  argTypes: { ratio: { control: false } },
};

/** `change` carries the rectangle in source pixels. The form value is the same rectangle as text: a server crops the original with it. */
export const Value: Story = {
  render: (a) => html`<bk-stack>
    <bk-image-crop src=${picture} ratio=${a.ratio} shape=${a.shape} label=${a.label}
      @change=${(e: CustomEvent) => { const out = (e.currentTarget as HTMLElement).parentElement!.querySelector("output")!; out.value = JSON.stringify(e.detail); }}></bk-image-crop>
    <bk-text variant="small" mono muted>Rectangle: <output>move the picture</output></bk-text>
  </bk-stack>`,
};

/** The frame with keyboard focus, and a move button under the pointer. */
export const States: Story = {
  render: (a) => html`<bk-stack>
    <bk-image-crop data-state="focus" data-state-part=".stage" src=${picture} ratio=${a.ratio} shape=${a.shape} label="Focus"></bk-image-crop>
    <bk-image-crop data-state="hover" data-state-part="bk-button" src=${picture} ratio=${a.ratio} shape=${a.shape} label="Hover"></bk-image-crop>
    <bk-image-crop disabled src=${picture} ratio=${a.ratio} shape=${a.shape} label="Disabled"></bk-image-crop>
  </bk-stack>`,
};

export const InAForm: Story = {
  name: "In a form",
  render: (a) => html`<form @submit=${(e: SubmitEvent) => { e.preventDefault(); const f = new FormData(e.currentTarget as HTMLFormElement); (e.currentTarget as HTMLElement).querySelector("output")!.value = String(f.get("avatar")); }}>
    <bk-stack>
      <bk-image-crop name="avatar" src=${picture} ratio=${a.ratio} shape=${a.shape} label=${a.label}></bk-image-crop>
      <bk-text variant="small" mono muted>Submitted: <output>nothing yet</output></bk-text>
      <bk-button type="submit" variant="solid" tone="accent">Save</bk-button>
    </bk-stack>
  </form>`,
};
