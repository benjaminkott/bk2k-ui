import type { Meta, StoryObj } from "@storybook/web-components-vite";
import { html, nothing } from "lit";
import { ifDefined } from "lit/directives/if-defined.js";
import { colourCard } from "../stories/colour-card.js";
import { photos } from "../stories/photos.js";
import "./bk-button.js";
import type { BkButton } from "./bk-button.js";
import "./bk-cluster.js";
import "./bk-grid.js";
import "./bk-image-areas.js";
import type { BkImageAreas, ImageArea } from "./bk-image-areas.js";
import "./bk-stack.js";
import "./bk-stage.js";
import "./bk-text.js";

/** The buttons under the picture follow the drawing. */
const follow = (e: Event) => {
  const el = e.currentTarget as BkImageAreas;
  for (const b of el.closest("bk-stack")!.querySelectorAll<BkButton>("bk-button[data-min]")) b.disabled = !el.drawing || el.drawnPoints < Number(b.dataset.min);
};
const areasOf = (e: Event) => (e.currentTarget as HTMLElement).closest("bk-stack")!.querySelector("bk-image-areas")!;

type Args = { areas: ImageArea[]; value: string; fixed: boolean; readonly: boolean; label: string; step?: number };

const picture = html`<img src=${photos.ceramics.src} alt=${photos.ceramics.alt}>`;
const parts: ImageArea[] = [
  { id: "jug", label: "Jug", points: [{ x: 0.66, y: 0.19 }, { x: 0.84, y: 0.18 }, { x: 0.95, y: 0.34 }, { x: 0.9, y: 0.62 }, { x: 0.68, y: 0.6 }] },
  { id: "window", label: "Window", points: [{ x: 0.02, y: 0.04 }, { x: 0.22, y: 0.04 }, { x: 0.23, y: 0.42 }, { x: 0.02, y: 0.47 }] },
];
const corners: ImageArea[] = [{ id: "card", label: "", points: [{ x: 0.25, y: 0.22, label: "Top left" }, { x: 0.78, y: 0.24, label: "Top right" }, { x: 0.76, y: 0.8, label: "Bottom right" }, { x: 0.24, y: 0.72, label: "Bottom left" }] }];

/** The button of the app: the element draws, and puts the area into `areas`. */
const draw = (e: Event) => {
  const el = (e.currentTarget as HTMLElement).closest("bk-stack")!.querySelector("bk-image-areas")!, n = el.areas.length + 1;
  el.draw({ id: `area-${n}-${Date.now()}`, label: `Area ${n}` });
};
/** A cup: curves all round. */
const cup: ImageArea = { id: "cup", label: "Cup", points: [
  { x: 0.326, y: 0.61, in: { x: 0.005, y: 0.1 }, out: { x: -0.002, y: -0.035 }, smooth: true }, { x: 0.43, y: 0.557, in: { x: -0.06, y: 0 }, out: { x: 0.06, y: 0 }, smooth: true },
  { x: 0.533, y: 0.61, in: { x: 0.002, y: -0.035 }, out: { x: -0.005, y: 0.1 }, smooth: true }, { x: 0.497, y: 0.85, in: { x: 0.02, y: -0.07 }, out: { x: -0.02, y: 0.05 } }, { x: 0.368, y: 0.85, in: { x: 0.02, y: 0.05 }, out: { x: -0.02, y: -0.07 } }] };

const meta = {
  title: "Display/Image Areas",
  component: "bk-image-areas",
  parameters: { width: "lg" },
  args: { areas: parts, value: "jug", fixed: false, readonly: false, label: "" },
  argTypes: { value: { control: "inline-radio", options: ["jug", "window", ""] }, step: { control: false } },
  render: (a) => html`<bk-stack>${a.fixed || a.readonly ? nothing : html`<bk-cluster><bk-button icon="add" @click=${draw}>Draw an area</bk-button><bk-text variant="small" muted>Ctrl + click on the line adds a point, Alt + click on a point removes it. Right-click for the menu.</bk-text></bk-cluster>`}
    <bk-stage ratio="3/2">${picture}<bk-image-areas slot="overlay" .areas=${a.areas} .value=${a.value} ?fixed=${a.fixed} ?readonly=${a.readonly} label=${ifDefined(a.label || undefined)}></bk-image-areas></bk-stage></bk-stack>`,
} satisfies Meta<Args>;
export default meta;
type Story = StoryObj<Args>;

/** Drag a point to move it. Ctrl and a press on the line adds a point, Alt and a press on a point removes it. A right click (or a tap of a finger) opens the menu. */
export const Playground: Story = {};

/** `fixed`: the area keeps its four corners, and the user puts them on the corners of the card. An area without a `label` has no tag. */
export const FourCorners: Story = {
  args: { areas: corners, value: "card", fixed: true },
  argTypes: { value: { control: false } },
  render: (a) => html`<bk-stage ratio="3/2"><img src=${colourCard} alt="A colour card on a grey table"><bk-image-areas slot="overlay" .areas=${a.areas} .value=${a.value} ?fixed=${a.fixed} ?readonly=${a.readonly} label="Corners of the colour card"></bk-image-areas></bk-stage>`,
};

/** A curve is data of its points: `in` and `out` are the two handles. Press a point to see its handles, and drag one to bend the line. */
export const Curves: Story = { args: { areas: [cup], value: "cup" }, argTypes: { value: { control: false } } };

/**
 * The app starts the drawing with `draw()`. While the user draws, its buttons call `undoPoint()`, `finishDrawing()` and `stopDrawing()`.
 * `draw` fires with each new point, and `drawnPoints` is their number. The app removes an area with a new list.
 */
export const DrawAndRemove: Story = {
  render: () => html`<bk-stack>
    <bk-stage ratio="3/2">${picture}<bk-image-areas slot="overlay" .areas=${[]} @draw=${follow} @change=${follow} @cancel=${follow}></bk-image-areas></bk-stage>
    <bk-cluster>
      <bk-button @click=${draw}>Draw an area</bk-button>
      <bk-button data-min="1" disabled icon="undo" @click=${(e: Event) => areasOf(e).undoPoint()}>Undo point</bk-button>
      <bk-button data-min="3" disabled icon="check" @click=${(e: Event) => areasOf(e).finishDrawing()}>Done</bk-button>
      <bk-button data-min="0" disabled variant="ghost" @click=${(e: Event) => areasOf(e).stopDrawing()}>Cancel</bk-button>
      <bk-button variant="ghost" @click=${(e: Event) => { const el = (e.currentTarget as HTMLElement).closest("bk-stack")!.querySelector("bk-image-areas")!; el.areas = el.areas.filter((a) => a.id !== el.value); el.value = el.areas.at(-1)?.id ?? ""; }}>Remove the area</bk-button>
    </bk-cluster>
  </bk-stack>`,
};

/** No area chosen, a chosen one that the user cannot change, and the pointer and the keyboard on the parts. */
export const States: Story = {
  parameters: { width: "2xl" },
  render: () => html`<bk-grid min="sm">
    <bk-stage ratio="3/2">${picture}<bk-image-areas slot="overlay" .areas=${parts}></bk-image-areas></bk-stage>
    <bk-stage ratio="3/2">${picture}<bk-image-areas slot="overlay" .areas=${parts} value="jug" readonly></bk-image-areas></bk-stage>
    ${[["hover", "[part=point]"], ["active", "[part=point]"], ["focus", "[part=point]"], ["hover", "[part=tag]"], ["active", "[part=tag]"], ["focus", "[part=tag]"]].map(([state, selector]) => html`<bk-stage ratio="3/2">${picture}
      <bk-image-areas slot="overlay" .areas=${parts} value="jug" data-state=${state} data-state-part=${selector}></bk-image-areas></bk-stage>`)}
  </bk-grid>`,
};

/** The component tokens change the line, the points and the fill. */
export const Tokens: Story = {
  render: () => html`<bk-stage ratio="3/2">${picture}<bk-image-areas slot="overlay" .areas=${parts} value="jug"
    style="--bk-image-areas-line: var(--bk-warning-solid); --bk-image-areas-point-bg: var(--bk-warning-solid); --bk-image-areas-point-size: var(--bk-icon-md); --bk-image-areas-fill: transparent"></bk-image-areas></bk-stage>`,
};
