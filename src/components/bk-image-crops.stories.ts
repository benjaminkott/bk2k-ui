import type { Meta, StoryObj } from "@storybook/web-components-vite";
import { html } from "lit";
import { ifDefined } from "lit/directives/if-defined.js";
import { photos } from "../stories/photos.js";
import "./bk-button.js";
import "./bk-cluster.js";
import "./bk-grid.js";
import "./bk-image-crops.js";
import type { ImageCropItem } from "./bk-image-crops.js";
import "./bk-segmented.js";
import "./bk-segmented-item.js";
import "./bk-stack.js";
import "./bk-stage.js";

type Args = { crops: ImageCropItem[]; value: string; readonly: boolean; label: string };

const picture = html`<img src=${photos.ceramics.src} alt=${photos.ceramics.alt}>`;
const formats: ImageCropItem[] = [
  { id: "wide", label: "4:3", ratio: "4/3", x: 0.08, y: 0.1, width: 0.72, height: 0.81 },
  { id: "tall", label: "3:4", ratio: "3/4", x: 0.3, y: 0.06, width: 0.44, height: 0.88 },
  { id: "free", label: "Detail", x: 0.46, y: 0.48, width: 0.4, height: 0.36 },
];

const meta = {
  title: "Display/Image Crops",
  component: "bk-image-crops",
  parameters: { width: "lg" },
  args: { crops: formats, value: "wide", readonly: false, label: "" },
  argTypes: { value: { control: "inline-radio", options: ["wide", "tall", "free", ""] } },
  render: (a) => html`<bk-stage ratio="3/2">${picture}<bk-image-crops slot="overlay" .crops=${a.crops} .value=${a.value} ?readonly=${a.readonly} label=${ifDefined(a.label || undefined)}></bk-image-crops></bk-stage>`,
} satisfies Meta<Args>;
export default meta;
type Story = StoryObj<Args>;

/** Press a tag to choose a crop. Drag in it to move it, and drag a grip to change its size. */
export const Playground: Story = {};

/** Without `x`, `y`, `width` and `height`, a crop is the largest one of its format in the middle of the picture. */
export const Largest: Story = {
  args: { crops: [{ id: "wide", label: "16:9", ratio: "16/9" }, { id: "square", label: "1:1", ratio: "1" }, { id: "tall", label: "4:5", ratio: "4/5" }], value: "square" },
};

/** The app adds a crop to `crops` and chooses it with `value`. To remove one, it sets `crops` without it. */
export const AddAndRemove: Story = {
  render: () => {
    const crops = (e: Event) => (e.currentTarget as HTMLElement).closest("bk-stack")!.querySelector("bk-image-crops")!;
    let next = 1;
    return html`<bk-stack>
      <bk-stage ratio="3/2">${picture}<bk-image-crops slot="overlay" .crops=${formats.slice(0, 1)} value="wide"></bk-image-crops></bk-stage>
      <bk-cluster>
        <bk-button @click=${(e: Event) => {
          const el = crops(e), id = `crop-${next}`;
          el.crops = [...el.crops, { id, label: `Crop ${next++}`, x: 0.25, y: 0.25, width: 0.5, height: 0.5 }];
          el.value = id;
        }}>Add a crop</bk-button>
        <bk-button variant="ghost" @click=${(e: Event) => {
          const el = crops(e);
          el.crops = el.crops.filter((c) => c.id !== el.value);
          el.value = el.crops.at(-1)?.id ?? "";
        }}>Remove the crop</bk-button>
      </bk-cluster>
    </bk-stack>`;
  },
};

/** No crop chosen, a chosen one that the user cannot change, and the pointer and the keyboard on the parts. */
export const States: Story = {
  parameters: { width: "2xl" },
  render: () => html`<bk-grid min="sm">
    <bk-stage ratio="3/2">${picture}<bk-image-crops slot="overlay" .crops=${formats}></bk-image-crops></bk-stage>
    <bk-stage ratio="3/2">${picture}<bk-image-crops slot="overlay" .crops=${formats} value="tall" readonly></bk-image-crops></bk-stage>
    ${[["hover", "[part=other]"], ["hover", "[part=tag]"], ["active", "[part=tag]"], ["focus", "[part=tag]"], ["focus", ".chosen"], ["hover", "[part=grip]"], ["active", "[part=grip]"]].map(([state, selector]) => html`<bk-stage ratio="3/2">${picture}
      <bk-image-crops slot="overlay" .crops=${selector === "[part=other]" ? [formats[0], { ...formats[2], x: 0.58 }] : formats} value=${selector === "[part=other]" ? "free" : "tall"} data-state=${state} data-state-part=${selector}></bk-image-crops></bk-stage>`)}
  </bk-grid>`,
};

/** The component tokens change the colours. */
export const Tokens: Story = {
  render: () => html`<bk-stage ratio="3/2">${picture}<bk-image-crops slot="overlay" .crops=${formats} value="wide"
    style="--bk-image-crops-mask: var(--bk-media-control-bg); --bk-image-crops-line: var(--bk-warning-solid); --bk-image-crops-grip-bg: var(--bk-warning-solid); --bk-image-crops-tag-chosen-bg: var(--bk-warning-solid); --bk-image-crops-tag-chosen-fg: var(--bk-on-warning)"></bk-image-crops></bk-stage>`,
};
