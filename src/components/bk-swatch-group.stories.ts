import type { Meta, StoryObj } from "@storybook/web-components-vite";
import { html } from "lit";
import "./bk-button.js";
import "./bk-grid.js";
import "./bk-input-text.js";
import "./bk-stack.js";
import "./bk-swatch-group.js";
import { toast } from "./bk-toast-group.js";

const options = html`<option value="#e03131">Red</option><option value="#e8590c">Orange</option><option value="#f08c00">Yellow</option>
  <option value="#2f9e44">Green</option><option value="#0c8599">Teal</option><option value="#1971c2">Blue</option>
  <option value="#6741d9">Violet</option><option value="#c2255c">Pink</option>`;

type Args = { label: string; hint: string; value: string; size: "sm" | "md" | "lg"; shape: "square" | "circle"; clearable: boolean; required: boolean; disabled: boolean };

const meta = {
  title: "Forms/Swatch Group",
  component: "bk-swatch-group",
  args: { label: "Colour", hint: "The colour of the project in lists.", value: "#2f9e44", size: "md", shape: "square", clearable: false, required: false, disabled: false },
  argTypes: {
    size: { control: "inline-radio", options: ["sm", "md", "lg"] },
    shape: { control: "inline-radio", options: ["square", "circle"] },
    value: { control: false },
  },
  render: (a) => html`<bk-swatch-group name="color" label=${a.label} hint=${a.hint} value=${a.value} size=${a.size} shape=${a.shape}
    ?clearable=${a.clearable} ?required=${a.required} ?disabled=${a.disabled}>${options}</bk-swatch-group>`,
} satisfies Meta<Args>;
export default meta;
type Story = StoryObj<Args>;

const off = { label: { control: false }, hint: { control: false }, size: { control: false }, shape: { control: false }, clearable: { control: false }, required: { control: false }, disabled: { control: false } } as const;

/** A row of colours to choose from, with a control for each property. */
export const Playground: Story = {};

/** `size` sets the size of the swatches. */
export const Sizes: Story = {
  argTypes: off,
  render: () => html`<bk-stack>${(["sm", "md", "lg"] as const).map((size) => html`<bk-swatch-group label=${size} size=${size} value="#1971c2">${options}</bk-swatch-group>`)}</bk-stack>`,
};

/** `shape="circle"` makes the swatches round. */
export const Circles: Story = {
  argTypes: off,
  render: () => html`<bk-swatch-group label="Label colour" shape="circle" value="#6741d9">${options}</bk-swatch-group>`,
};

/** `clearable` adds a first swatch for no colour: the app then takes its own (a colour from the name, the accent). `none-label` names it. */
export const NoColour: Story = {
  name: "No colour",
  argTypes: off,
  render: () => html`<bk-swatch-group label="Colour" hint="Automatic takes a colour from the name." clearable none-label="Automatic">${options}</bk-swatch-group>`,
};

/** The colours as a property: CSS colours of any form, with a name where the value says little. */
export const FromAProperty: Story = {
  name: "From a property",
  argTypes: off,
  render: () => html`<bk-swatch-group label="Status colour" value="oklch(0.62 0.19 259)"
    .colors=${[{ color: "oklch(0.62 0.19 259)", label: "Calm blue" }, { color: "oklch(0.7 0.17 150)", label: "Fresh green" }, { color: "oklch(0.75 0.16 75)", label: "Warm amber" }, "#111827"]}></bk-swatch-group>`,
};

/** Hover, keyboard focus, the chosen swatch, invalid and disabled. */
export const States: Story = {
  argTypes: off,
  render: () => html`<bk-grid min="240px">
    <bk-swatch-group label="Default" value="#2f9e44">${options}</bk-swatch-group>
    <bk-swatch-group data-state="hover" data-state-part=".swatch" label="Hover">${options}</bk-swatch-group>
    <bk-swatch-group data-state="focus" data-state-part=".swatch" label="Focus">${options}</bk-swatch-group>
    <bk-swatch-group label="Required" required>${options}</bk-swatch-group>
    <bk-swatch-group label="Optional" optional>${options}</bk-swatch-group>
    <bk-swatch-group label="Disabled" disabled value="#1971c2">${options}</bk-swatch-group>
  </bk-grid>`,
};

/** In a form the chosen colour is the value under `name`; a required group blocks the submit while none is chosen. */
export const InAForm: Story = {
  name: "In a form",
  parameters: { width: "md" },
  argTypes: off,
  render: () => html`<form @submit=${(e: SubmitEvent) => {
    e.preventDefault();
    toast(`Saved: ${new FormData(e.target as HTMLFormElement).get("color")}`, { tone: "success" });
  }}>
    <bk-stack>
      <bk-input-text name="name" label="Project" value="Garden plan" required></bk-input-text>
      <bk-swatch-group name="color" label="Colour" required>${options}</bk-swatch-group>
      <bk-button type="submit" variant="solid" tone="accent">Save</bk-button>
    </bk-stack>
  </form>`,
};
