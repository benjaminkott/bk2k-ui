import type { Meta, StoryObj } from "@storybook/web-components-vite";
import { html, nothing, render, svg } from "lit";
import { ref } from "lit/directives/ref.js";
import { photos } from "../stories/photos.js";
import type { BkTransform, TransformChange, TransformItem } from "./bk-transform.js";
import "./bk-grid.js";
import "./bk-stage.js";
import "./bk-transform.js";

type Args = { width: number; height: number; value: string; snap: "on" | "off"; label: string };

/** A thing of the demo picture: a photo, a shape or words with a size. */
interface Thing extends TransformItem { rotation: number; src?: string; words?: string; size?: number }

const LEADING = 1.2;
let ruler: CanvasRenderingContext2D | null | undefined;
/** Breaks words into the lines of a width. */
function linesOf({ words = "", size = 0, width }: Thing) {
  ruler ??= document.createElement("canvas").getContext("2d");
  if (!ruler) return [words];
  ruler.font = `600 ${size}px sans-serif`;
  const lines: string[] = [];
  for (const word of words.split(" ")) {
    const longer = lines.length ? `${lines[lines.length - 1]} ${word}` : word;
    if (lines.length && ruler.measureText(longer).width <= width) lines[lines.length - 1] = longer;
    else lines.push(word);
  }
  return lines;
}

const photo = (more: Partial<Thing> = {}): Thing => ({ value: "photo", label: "Photo", src: photos.boats.src, x: 1400, y: 660, width: 640, height: 400, rotation: 0, corners: "ratio", sides: "none", ...more });
const title = (more: Partial<Thing> = {}): Thing => ({ value: "title", label: "Title", words: "A morning at the harbour", size: 110, x: 640, y: 280, width: 900, height: 264, rotation: 0, corners: "ratio", sides: "x", ...more });
const badge = (more: Partial<Thing> = {}): Thing => ({ value: "badge", label: "Badge", x: 420, y: 780, width: 360, height: 200, rotation: 0, ...more });

const draw = (t: Thing) => svg`<g transform=${`translate(${t.x} ${t.y}) rotate(${t.rotation}) translate(${-t.width / 2} ${-t.height / 2})`}>${
  t.src ? svg`<image href=${t.src} width=${t.width} height=${t.height} preserveAspectRatio="xMidYMid slice"></image>`
    : t.words ? svg`<text class="demo-picture-text" font-size=${t.size!}>${linesOf(t).map((line, i) => svg`<tspan x=${t.width / 2} y=${(i + 0.85) * t.size! * LEADING}>${line}</tspan>`)}</text>`
      : svg`<rect class="demo-picture-shape" width=${t.width} height=${t.height} rx="24"></rect>`}</g>`;

/** The app of the demo: it has the data, draws the picture and answers the events. */
function scene(start: Thing[], { value = "", width = 1920, height = 1080, snap = "on", label = "Picture", state }: Partial<Args> & { state?: "hover" | "focus" } = {}) {
  let things = start, layer: SVGGElement | undefined;
  const picture = () => svg`<image href=${photos.coast.src} width=${width} height=${height} preserveAspectRatio="xMidYMid slice"></image>${things.map(draw)}`;
  const apply = (e: Event) => {
    const { detail } = e as CustomEvent<TransformChange>, el = e.currentTarget as BkTransform;
    const { value: which, handle, type, ...box } = detail;
    things = things.map((t) => {
      if (t.value !== which) return t;
      const next = { ...t, ...box };
      if (!t.words) return next;
      // A corner and two fingers change the size of the words, a side their lines. The height follows.
      if (type === "pinch" || handle?.includes("-")) next.size = (t.size! * box.width) / t.width;
      next.height = linesOf(next).length * next.size! * LEADING;
      return next;
    });
    el.items = things;
    render(picture(), layer!);
  };
  return html`<bk-stage ratio=${`${width}/${height}`} label=${label}>
    <svg class="demo-picture" viewBox=${`0 0 ${width} ${height}`} aria-hidden="true"><g ${ref((el) => { if (el) { layer = el as SVGGElement; render(picture(), layer); } })}></g></svg>
    <bk-transform slot="overlay" label=${label} width=${width} height=${height} value=${value} snap=${snap === "off" ? "off" : nothing} .items=${things} @input=${apply} data-state=${state ?? nothing} data-state-part=${state ? ".item" : nothing}></bk-transform>
  </bk-stage>`;
}

const meta = {
  title: "Display/Transform",
  component: "bk-transform",
  parameters: { width: "lg" },
  args: { width: 1920, height: 1080, value: "title", snap: "on", label: "Picture" },
  argTypes: { width: { control: false }, height: { control: false }, label: { control: false }, value: { control: "inline-radio", options: ["", "photo", "title", "badge"] }, snap: { control: "inline-radio", options: ["on", "off"] } },
  render: (a) => scene([photo(), badge(), title()], a),
} satisfies Meta<Args>;
export default meta;
type Story = StoryObj<Args>;

/**
 * Choose a thing in the picture. Move it, drag a grip to change its size, and drag the round grip below it to turn it. It snaps to the middle and the edges of the
 * picture and of the other things. Alt switches the snapping off. The arrow keys move the item too.
 */
export const Playground: Story = {};

/** Each item has its own grips: a photo keeps its ratio at the corners, words also have a width, and a shape is free. The third item is locked: the user can only choose it. */
export const Grips: Story = {
  parameters: { controls: { disable: true }, width: "xl" },
  render: () => html`<bk-grid min="md">
    ${scene([photo({ x: 960, y: 500, width: 1000, height: 625 })], { value: "photo", label: "Photo" })}
    ${scene([title({ x: 960, y: 500, size: 150, width: 1100, height: 360 })], { value: "title", label: "Words" })}
    ${scene([badge({ x: 960, y: 500, width: 900, height: 500 })], { value: "badge", label: "Shape" })}
    ${scene([badge({ x: 960, y: 500, width: 900, height: 500, locked: true })], { value: "badge", label: "Locked shape" })}
  </bk-grid>`,
};

/** The frame follows a turned item. The item in the corner is outside the picture: a dashed line shows where it is, so the user can get it back. */
export const TurnedAndOutside: Story = {
  parameters: { controls: { disable: true } },
  render: () => html`<div class="demo-stage-room">${scene([badge({ x: 2040, y: 930, width: 200, height: 200 }), photo({ x: 900, y: 520, rotation: -20 })], { value: "photo" })}</div>`,
};

/** Items over one another: a click chooses the top one, a further click the one below it. */
export const OverOneAnother: Story = {
  parameters: { controls: { disable: true } },
  render: () => scene([photo({ x: 960, y: 540, width: 1200, height: 750 }), badge({ x: 960, y: 540, width: 900, height: 420 }), title({ x: 960, y: 540, size: 90, width: 700, height: 216 })]),
};

/** A tall picture. The numbers of the items stay in its own pixels. */
export const Tall: Story = {
  parameters: { controls: { disable: true }, width: "xs" },
  render: () => scene([photo({ x: 540, y: 1300, width: 800, height: 500 }), title({ x: 540, y: 500, size: 130, width: 800, height: 468 })], { width: 1080, height: 1920, value: "title" }),
};

/**
 * A wide photo fills a tall picture, so its corners are far outside. On a touch screen, two fingers move, resize and turn it together. One of them can be beside
 * the photo.
 */
export const TwoFingers: Story = {
  parameters: { controls: { disable: true }, width: "xs" },
  render: () => html`<div class="demo-clip">${scene([photo({ x: 540, y: 960, width: 3072, height: 1920 }), badge({ x: 540, y: 1600 })], { width: 1080, height: 1920, value: "photo" })}</div>`,
};

/**
 * The states of an item. `invalid` marks an item with a problem: its frame has the danger colour, chosen or not, and its description says it. An `invalid` item
 * outside the picture keeps its dashed line. The app says the reason beside the picture.
 */
export const States: Story = {
  parameters: { controls: { disable: true }, width: "xl" },
  render: () => {
    const shape = (more: Partial<Thing> = {}) => [badge({ x: 960, y: 500, width: 900, height: 500, ...more })];
    return html`<bk-grid min="sm">
      ${scene(shape(), { value: "badge", label: "Chosen" })}
      ${scene(shape({ invalid: true }), { value: "badge", label: "Invalid, chosen" })}
      ${scene(shape({ invalid: true }), { label: "Invalid, not chosen" })}
      ${scene([...shape(), photo({ x: 960, y: 1200, width: 600, height: 200, invalid: true })], { label: "Invalid, outside the picture" })}
      ${scene(shape({ invalid: true, locked: true }), { value: "badge", label: "Invalid, locked" })}
      ${scene(shape(), { label: "Hover", state: "hover" })}
      ${scene(shape({ invalid: true }), { label: "Invalid, hover", state: "hover" })}
      ${scene(shape({ invalid: true }), { value: "badge", label: "Invalid, focus", state: "focus" })}
    </bk-grid>`;
  },
};
