import type { Meta, StoryObj } from "@storybook/web-components-vite";
import { html } from "lit";
import "./bk-button.js";
import "./bk-image-crop.js";
import "./bk-segmented.js";
import "./bk-stack.js";
import "./bk-text.js";

/** A picture of its own: a landscape with clear parts, so the crop is easy to see. */
const picture = "data:image/svg+xml," + encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="800" viewBox="0 0 1200 800">
  <rect width="1200" height="800" fill="#cfe3f5"/><circle cx="880" cy="190" r="90" fill="#f4c542"/>
  <path d="M0 800V520l220-190 190 160 260-250 330 300 200-120v380z" fill="#6c8ea6"/><path d="M0 800V640l300-120 300 100 300-110 300 90v200z" fill="#41685a"/>
  <rect x="520" y="560" width="160" height="120" fill="#e8dcc4"/><path d="M500 560l100-80 100 80z" fill="#a24b3b"/>
</svg>`);

type Args = { variant: string; ratio: string; shape: string; size: string; label: string; zoom: number; crossorigin?: string };

const meta = {
  title: "Forms/Image Crop",
  component: "bk-image-crop",
  parameters: { width: "md" },
  args: { variant: "fixed", ratio: "1", shape: "circle", size: "md", label: "Profile photo", zoom: 1 },
  argTypes: { variant: { control: "inline-radio", options: ["fixed", "free"] }, crossorigin: { control: false }, zoom: { control: { type: "range", min: 1, max: 4, step: 0.25 } }, shape: { control: "inline-radio", options: ["square", "circle"] }, size: { control: "inline-radio", options: ["sm", "md", "lg"] } },
  render: (a) => html`<bk-image-crop variant=${a.variant} src=${picture} ratio=${a.ratio} shape=${a.shape} size=${a.size} label=${a.label} .zoom=${a.zoom}></bk-image-crop>`,
} satisfies Meta<Args>;
export default meta;
type Story = StoryObj<Args>;

export const Playground: Story = {};

/** `ratio` fits a cover: `16/9`, `3/1`. The frame keeps the ratio at any zoom. */
export const Ratio: Story = {
  args: { ratio: "16/9", shape: "square", label: "Cover image" },
  argTypes: { ratio: { control: false } },
};

/**
 * `variant="free"`: the picture stays whole and the frame moves over it. Drag in the frame to move it, a grip to change its
 * size, or outside it to draw a new frame. Without `ratio` the frame takes any shape; with `ratio` it keeps that shape.
 */
export const Free: Story = {
  render: () => html`<bk-stack>
    <bk-image-crop variant="free" src=${picture} label="Part of the picture"></bk-image-crop>
    <bk-image-crop variant="free" ratio="1" src=${picture} label="Square part of the picture"></bk-image-crop>
  </bk-stack>`,
};

/**
 * Formats: the app composes the choice of a format with a `bk-segmented` and sets `ratio` in `change`. The frame then takes the
 * largest crop of that format in the middle of the picture. "Free" removes `ratio`: the frame takes any shape.
 */
export const Formats: Story = {
  render: () => {
    const pick = (e: Event) => {
      const value = (e.currentTarget as HTMLElement & { value: string }).value;
      const crop = (e.currentTarget as HTMLElement).closest("bk-stack")!.querySelector("bk-image-crop")!;
      crop.ratio = value === "free" ? "" : value;
    };
    return html`<bk-stack>
      <bk-segmented label="Format" value="free" @change=${pick}>
        <bk-segmented-item value="free">Free</bk-segmented-item>
        <bk-segmented-item value="1">Square</bk-segmented-item>
        <bk-segmented-item value="4/3">4:3</bk-segmented-item>
        <bk-segmented-item value="16/9">16:9</bk-segmented-item>
        <bk-segmented-item value="3/4">3:4</bk-segmented-item>
      </bk-segmented>
      <bk-image-crop variant="free" src=${picture} label="Part of the picture"></bk-image-crop>
    </bk-stack>`;
  },
};

/** `change` carries the rectangle in source pixels. The form value is the same rectangle as text: a server crops the original with it. */
export const Value: Story = {
  render: (a) => html`<bk-stack>
    <bk-image-crop src=${picture} ratio=${a.ratio} shape=${a.shape} label=${a.label}
      @change=${(e: CustomEvent) => { const out = (e.currentTarget as HTMLElement).parentElement!.querySelector("output")!; out.value = JSON.stringify(e.detail); }}></bk-image-crop>
    <bk-text variant="small" mono muted>Rectangle: <output>move the picture</output></bk-text>
  </bk-stack>`,
};

/** The frame with keyboard focus, a disabled crop, and the free frame with keyboard focus. */
export const States: Story = {
  render: (a) => html`<bk-stack>
    <bk-image-crop data-state="focus" data-state-part=".stage" src=${picture} ratio=${a.ratio} shape=${a.shape} label="Focus"></bk-image-crop>
    <bk-image-crop disabled src=${picture} ratio=${a.ratio} shape=${a.shape} label="Disabled"></bk-image-crop>
    <bk-image-crop variant="free" data-state="focus" data-state-part=".stage" src=${picture} label="Free, focus"></bk-image-crop>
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
