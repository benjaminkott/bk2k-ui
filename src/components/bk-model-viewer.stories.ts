import type { Meta, StoryObj } from "@storybook/web-components-vite";
import { html } from "lit";
import { ifDefined } from "lit/directives/if-defined.js";
import { DEMO_BRACKET, DEMO_CRATE, DEMO_GRILLE, DEMO_KNOB, DEMO_KNOB_OBJ, DEMO_MODELS, DEMO_NUT, DEMO_STAND_3MF, DEMO_STRIP_3MF } from "../stories/models.js";
import "./bk-model-viewer.js";
import "./model-viewer-three.js";
import type { BkDialog } from "./bk-dialog.js";
import "./bk-button.js";
import "./bk-dialog.js";
import "./bk-grid.js";
import "./bk-stack.js";
import "./bk-text.js";

const details = html`<bk-stack slot="details">
  <bk-text variant="h3" level="2">Angle bracket</bk-text>
  <bk-text>A bracket for a shelf. It holds a board of up to 24 mm and takes two screws of 4 mm.</bk-text>
  <bk-text variant="small" muted>40 × 24 × 32 mm · PLA · 18 g</bk-text>
  <bk-button variant="solid" tone="accent" icon="download">Download STL</bk-button>
</bk-stack>`;

type Args = { label: string; color?: string; src?: string; type?: string; index?: number; fill?: boolean };

const meta = {
  title: "Display/Model Viewer",
  component: "bk-model-viewer",
  parameters: { width: "lg" },
  args: { label: "Angle bracket" },
  argTypes: {
    color: { control: "color" },
    // The demo models are data URLs without an extension: the viewer reads them as STL.
    src: { control: false }, type: { control: false }, index: { control: false },
    // `fill` needs a container with a height: the Fill story shows it.
    fill: { control: false },
  },
  render: (a) => html`<bk-model-viewer src=${DEMO_BRACKET} label=${a.label} color=${ifDefined(a.color || undefined)}></bk-model-viewer>`,
} satisfies Meta<Args>;
export default meta;
type Story = StoryObj<Args>;

/** One model on the bed. Drag to turn and tilt it, scroll to zoom, or focus the view and use the arrow keys, Plus, Minus and Home. The buttons do each move without a drag. */
export const Playground: Story = {};

/** `color` gives the part its own colour, for example the colour of a filament. Without it the part takes `--bk-model-viewer-part-color`. */
export const Colours: Story = {
  parameters: { width: "2xl" },
  render: () => html`<bk-grid min="md">
    <bk-model-viewer src=${DEMO_KNOB} label="Knob"></bk-model-viewer>
    <bk-model-viewer src=${DEMO_KNOB} label="Knob in orange" color="oklch(0.7 0.15 55)"></bk-model-viewer>
    <bk-model-viewer src=${DEMO_NUT} label="Hex nut in blue" color="oklch(0.6 0.12 250)"></bk-model-viewer>
  </bk-grid>`,
};

/**
 * The viewer limits the lightness of very dark and very light colours and keeps their hue: the faces and edges of a
 * black or a white part show. Other colours stay as they are.
 */
export const DarkAndLight: Story = {
  parameters: { width: "2xl" },
  render: () => html`<bk-grid min="md">
    <bk-model-viewer src=${DEMO_CRATE} label="Black box" color="#000000"></bk-model-viewer>
    <bk-model-viewer src=${DEMO_CRATE} label="White box" color="#ffffff"></bk-model-viewer>
    <bk-model-viewer src=${DEMO_GRILLE} label="Dark blue grille" color="#0a1050"></bk-model-viewer>
    <bk-model-viewer src=${DEMO_CRATE} label="Orange box" color="#e07020"></bk-model-viewer>
    <bk-model-viewer src=${DEMO_GRILLE} label="Black grille" color="#000000"></bk-model-viewer>
    <bk-model-viewer src=${DEMO_STRIP_3MF} type="3mf" label="White and black strip from a 3MF file"></bk-model-viewer>
  </bk-grid>`,
};

/**
 * `items` holds several models. The buttons, and Page Up and Page Down in the view, step through them. The
 * status line shows the position and the name. The viewer fires `change`: the app keeps its address in sync.
 */
export const Items: Story = {
  render: () => html`<bk-model-viewer .items=${DEMO_MODELS}></bk-model-viewer>`,
};

/**
 * The `details` slot stands beside the view: the parameters or the description of the model. In a viewer
 * narrower than `--bk-model-viewer-stack-below` it stands under the view.
 */
export const Details: Story = {
  parameters: { width: "2xl" },
  render: () => html`<bk-model-viewer .items=${DEMO_MODELS}>${details}</bk-model-viewer>`,
};

/**
 * `fill`: the viewer takes the height of its container, here a frame of a fixed height. The view takes the height that
 * the row under it leaves. Details that are taller than the viewer scroll on their own. Without `fill` the view keeps its ratio.
 */
export const Fill: Story = {
  parameters: { width: "2xl" },
  render: () => html`<div class="demo-frame demo-frame-lg">
    <bk-model-viewer fill .items=${DEMO_MODELS}>${details}</bk-model-viewer>
  </div>`,
};

/**
 * A 3MF file with materials and an OBJ file with vertex colours keep their own colours. An explicit `color`
 * replaces them: the third view shows the 3MF file in one colour.
 */
export const FileColours: Story = {
  parameters: { width: "2xl" },
  render: () => html`<bk-grid min="md">
    <bk-model-viewer src=${DEMO_STAND_3MF} type="3mf" label="Stand from a 3MF file"></bk-model-viewer>
    <bk-model-viewer src=${DEMO_KNOB_OBJ} type="obj" label="Knob from an OBJ file"></bk-model-viewer>
    <bk-model-viewer src=${DEMO_STAND_3MF} type="3mf" label="Stand in one colour" color="oklch(0.6 0.12 250)"></bk-model-viewer>
  </bk-grid>`,
};

/** A model that cannot load shows a message and a button that loads it again. */
export const LoadError: Story = {
  parameters: { width: "md" },
  render: () => html`<bk-model-viewer src="/missing-model.stl" label="Missing model"></bk-model-viewer>`,
};

/**
 * The states of the viewer and the real interaction states of its parts: a button under the pointer and
 * pressed, the focus ring of the view and of a button. Without a model the buttons are disabled.
 */
export const States: Story = {
  parameters: { width: "2xl" },
  render: () => html`<bk-grid min="lg">
    <bk-model-viewer src=${DEMO_BRACKET} label="Default"></bk-model-viewer>
    <bk-model-viewer src=${DEMO_BRACKET} label="Hover on a button" data-state="hover" data-state-part="button[part='control']"></bk-model-viewer>
    <bk-model-viewer src=${DEMO_BRACKET} label="Button pressed" data-state="active" data-state-part="button[part='control']"></bk-model-viewer>
    <bk-model-viewer src=${DEMO_BRACKET} label="View focused" data-state="focus" data-state-part=".view"></bk-model-viewer>
    <bk-model-viewer src=${DEMO_BRACKET} label="Button focused" data-state="focus" data-state-part="button[part='control']"></bk-model-viewer>
    <bk-model-viewer label="No model"></bk-model-viewer>
    <bk-model-viewer src="/missing-model.stl" label="Cannot load"></bk-model-viewer>
  </bk-grid>`,
};

/**
 * In a `<bk-dialog size="full">`: with `fill`, the viewer takes the height of the body of the dialog. A heading that wraps
 * or a larger footer makes the view lower. The view never runs out of the dialog.
 */
export const InADialog: Story = {
  name: "In a dialog",
  render: () => html`<bk-button @click=${(e: Event) => ((e.target as HTMLElement).nextElementSibling as BkDialog).show()}>Show the model</bk-button>
    <bk-dialog size="full" heading="Angle bracket" description="Version 3 · uploaded by Alex Rivera">
      <bk-model-viewer fill .items=${DEMO_MODELS}>${details}</bk-model-viewer>
      <bk-button slot="footer" data-close>Close</bk-button>
    </bk-dialog>`,
};
