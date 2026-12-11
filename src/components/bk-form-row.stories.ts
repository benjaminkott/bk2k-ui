import type { Meta, StoryObj } from "@storybook/web-components-vite";
import { html } from "lit";
import "./bk-button.js";
import "./bk-card.js";
import "./bk-checkbox.js";
import "./bk-form-row.js";
import "./bk-input-search.js";
import "./bk-select.js";
import "./bk-stack.js";
import "./bk-switch.js";

type Args = { size: "sm" | "md" | "lg" };

/** The fields of a filter, a toggle and the submit button, all in one size. */
const row = (size: Args["size"]) => html`<bk-form-row>
  <bk-select name="owner" label="Owner" size=${size} clearable placeholder="All">
    <option value="alex">Alex Rivera</option><option value="kim">Kim Lee</option>
  </bk-select>
  <bk-select name="status" label="Status" size=${size} clearable placeholder="All">
    <option value="open">Open</option><option value="done">Done</option>
  </bk-select>
  <bk-select name="project" label="Project" size=${size} clearable placeholder="All">
    <option value="backoffice">backoffice</option><option value="storefront">storefront</option>
  </bk-select>
  <bk-checkbox name="errors" size=${size}>Only with errors</bk-checkbox>
  <bk-button type="submit" size=${size} variant="solid" tone="accent">Show</bk-button>
</bk-form-row>`;

const meta = {
  title: "Layout/Form Row",
  component: "bk-form-row",
  args: { size: "md" },
  argTypes: {
    size: { control: "inline-radio", options: ["sm", "md", "lg"], description: "The `size` of the controls in the row (an attribute of each control, not of the row)." },
  },
  render: (a) => row(a.size),
} satisfies Meta<Args>;
export default meta;

export const Playground: StoryObj<Args> = {};

/** The controls of a row have one size. A checkbox and a switch are on the middle line of the fields and the button. */
export const Sizes: StoryObj<Args> = {
  argTypes: { size: { control: false } },
  render: () => html`<bk-stack>
    ${(["sm", "md", "lg"] as const).map((size) => html`<bk-form-row>
      <bk-input-search label="Search" size=${size} placeholder="Name or id"></bk-input-search>
      <bk-select label="Status" size=${size} clearable placeholder="All">
        <option value="open">Open</option><option value="done">Done</option>
      </bk-select>
      <bk-checkbox size=${size}>Only with errors</bk-checkbox>
      <bk-switch size=${size}>Archived</bk-switch>
      <bk-button type="submit" size=${size} variant="solid" tone="accent">Show</bk-button>
    </bk-form-row>`)}
  </bk-stack>`,
};

/** Fields without a visible label (`aria-label`), a toolbar above a list: the row needs no other markup. */
export const WithoutLabels: StoryObj<Args> = {
  name: "Without labels",
  argTypes: { size: { control: false } },
  render: () => html`<bk-form-row>
    <bk-input-search aria-label="Search" placeholder="Search the records"></bk-input-search>
    <bk-select aria-label="Status" clearable placeholder="All states">
      <option value="open">Open</option><option value="done">Done</option>
    </bk-select>
    <bk-switch>Archived</bk-switch>
    <bk-button variant="solid" tone="accent">Search</bk-button>
  </bk-form-row>`,
};

/** In a narrow container each field has a line of its own. The toggle and the button follow at the start. */
export const Phone: StoryObj<Args> = {
  parameters: { stage: "phone" },
  argTypes: { size: { control: false } },
  render: () => html`<bk-card heading="Sessions">${row("sm")}</bk-card>`,
};

/** A boxed filter: the row fills the card to its padding. */
export const InACard: StoryObj<Args> = {
  name: "In a card",
  argTypes: { size: { control: false } },
  render: () => html`<bk-card>${row("sm")}</bk-card>`,
};
