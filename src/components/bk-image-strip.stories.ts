import type { Meta, StoryObj } from "@storybook/web-components-vite";
import { html } from "lit";
import { ifDefined } from "lit/directives/if-defined.js";
import { photos } from "../stories/photos.js";
import "./bk-action-bar.js";
import type { BkActionBar } from "./bk-action-bar.js";
import "./bk-button.js";
import "./bk-image-compare.js";
import "./bk-image-strip.js";
import type { BkImageStrip, ImageStripItem } from "./bk-image-strip.js";
import "./bk-image-viewer.js";
import type { BkImageViewer } from "./bk-image-viewer.js";
import "./bk-menu-context.js";
import "./bk-menu-item.js";
import "./bk-stack.js";
// icons: the core icons that this module draws (scripts/icon-imports.mjs, `make icons`)
// end of icons

type Args = { value: string; pinned: string; label: string; selectable: boolean };

const list = Object.entries(photos);
const marks: Record<number, Partial<ImageStripItem>> = {
  1: { marks: [{ icon: "star-fill", label: "Pick" }] },
  2: { marks: [{ icon: "warning", label: "Too dark", tone: "danger" }] },
  4: { muted: true, marks: [{ icon: "block", label: "Rejected" }] },
  6: { marks: [{ text: "0:24", label: "Video, 24 seconds" }] },
  7: { marks: [{ icon: "star-fill", label: "Pick" }, { icon: "tune", label: "Edited" }] },
};
/** The photos again and again, with the number of the picture as its value. */
const pictures = (count: number): ImageStripItem[] => Array.from({ length: count }, (_, i) => ({ value: String(i + 1), src: list[i % list.length][1].src, alt: list[i % list.length][1].alt, ...marks[i] }));
const some = pictures(12), many = pictures(1000);

const meta = {
  title: "Display/Image Strip",
  component: "bk-image-strip",
  parameters: { width: "lg" },
  args: { value: "3", pinned: "", label: "", selectable: false },
  argTypes: { selected: { control: false }, value: { control: "select", options: ["1", "2", "3", "4"] }, pinned: { control: "select", options: ["", "1", "5"] } },
  render: (a) => html`<bk-image-strip .items=${some} .value=${a.value} .pinned=${a.pinned} label=${ifDefined(a.label || undefined)} ?selectable=${a.selectable}></bk-image-strip>`,
} satisfies Meta<Args & { selected: string[] }>;
export default meta;
type Story = StoryObj<Args>;

/** Click a picture, or focus the strip and use the arrow keys. */
export const Playground: Story = {};

/** Under a large picture: the two elements follow each other. */
export const UnderAPicture: Story = {
  render: () => {
    const large = (value: string) => { const { src, alt } = some[Number(value) - 1]; return [{ src, alt }]; };
    return html`<bk-stack><bk-image-viewer pageable .items=${large("3")} @page=${(e: CustomEvent<{ direction: number }>) => {
        const viewer = e.target as BkImageViewer, strip = viewer.nextElementSibling as BkImageStrip;
        if (strip.step(e.detail.direction)) viewer.items = large(strip.value);
      }}></bk-image-viewer>
      <bk-image-strip .items=${some} value="3" @change=${(e: Event) => { const strip = e.target as BkImageStrip; (strip.previousElementSibling as BkImageViewer).items = large(strip.value); }}></bk-image-strip></bk-stack>`;
  },
};

/** `pinned` keeps one picture, and the current one moves on beside it. Both pictures zoom together. */
export const Compared: Story = {
  render: () => html`<bk-stack><bk-image-compare variant="side" zoomable before-src=${some[0].src} before-alt=${some[0].alt} before-label="Pinned" after-src=${some[2].src} after-alt=${some[2].alt} after-label="Current"></bk-image-compare>
    <bk-image-strip .items=${some} value="3" pinned="1" @change=${(e: Event) => {
      const strip = e.target as BkImageStrip, now = some[Number(strip.value) - 1];
      Object.assign(strip.previousElementSibling!, { afterSrc: now.src, afterAlt: now.alt });
    }}></bk-image-strip></bk-stack>`,
};

/**
 * `selectable`: Ctrl (⌘) and a click adds a picture, Shift and a click selects a range. The bar and the context menu act on `selected`, or on the
 * current picture when nothing is selected.
 */
export const SeveralPictures: Story = {
  render: () => {
    const find = (e: Event) => (e.target as Element).closest(".demo-strip")!;
    const sync = (e: Event) => { const box = find(e), strip = box.querySelector("bk-image-strip")!; box.querySelector("bk-action-bar")!.count = strip.selected.length; };
    return html`<bk-stack class="demo-strip"><bk-menu-context label="Pictures">
        <bk-image-strip slot="target" selectable .items=${some} value="3" .selected=${["3", "4", "6"]} @change=${sync}></bk-image-strip>
        <bk-menu-item icon="tune">Use these settings</bk-menu-item><bk-menu-item icon="delete" tone="danger">Delete</bk-menu-item></bk-menu-context>
      <bk-action-bar count="3" @close=${(e: Event) => { find(e).querySelector("bk-image-strip")!.selected = []; (e.target as BkActionBar).count = 0; }}>
        <bk-button size="sm" variant="ghost" icon="tune">Use these settings</bk-button><bk-button size="sm" variant="ghost" icon="delete">Delete</bk-button></bk-action-bar></bk-stack>`;
  },
};

/** A thousand pictures: only those in view are in the page. */
export const ManyPictures: Story = { render: () => html`<bk-image-strip .items=${many} value="500"></bk-image-strip>` };

/** What the pointer and the keyboard show. */
export const States: Story = {
  render: () => html`<bk-stack>
    <bk-image-strip .items=${some.slice(0, 4)} value="1" pinned="3"></bk-image-strip>
    <bk-image-strip selectable .items=${some.slice(0, 4)} value="1" .selected=${["1", "3"]}></bk-image-strip>
    <bk-image-strip .items=${some.slice(0, 4)} value="1" data-state="hover" data-state-part="#item-1"></bk-image-strip>
    <bk-image-strip .items=${some.slice(0, 4)} value="1" data-state="active" data-state-part="#item-1"></bk-image-strip>
    <bk-image-strip .items=${some.slice(0, 4)} value="1" data-state="focus" data-state-part="[part=base]"></bk-image-strip></bk-stack>`,
};

/** Square places that the pictures fill, in a larger size. */
export const Tokens: Story = {
  render: () => html`<bk-image-strip .items=${some} value="2" style="--bk-image-strip-ratio: 1; --bk-image-strip-fit: cover; --bk-image-strip-size: 6rem; --bk-image-strip-gap: var(--bk-space-2)"></bk-image-strip>`,
};
