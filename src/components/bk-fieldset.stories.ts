import type { Meta, StoryObj } from "@storybook/web-components-vite";
import { html } from "lit";
import "./bk-button.js";
import "./bk-card.js";
import "./bk-checkbox.js";
import "./bk-fieldset.js";
import "./bk-grid.js";
import "./bk-input-text.js";
import "./bk-radio-group.js";
import "./bk-stack.js";
import "./bk-switch.js";
import type { BkFieldset } from "./bk-fieldset.js";

type Args = { legend: string; hint: string; error: string; required: boolean; disabled: boolean };

const meta = {
  title: "Forms/Fieldset",
  component: "bk-fieldset",
  args: { legend: "Delivery address", hint: "We ship within the EU.", error: "", required: false, disabled: false },
  parameters: { width: "md" },
  render: (a) => html`<bk-fieldset legend=${a.legend} hint=${a.hint} error=${a.error} ?required=${a.required} ?disabled=${a.disabled}>
    <bk-input-text name="street" label="Street and number" autocomplete="street-address"></bk-input-text>
    <bk-grid min="160px">
      <bk-input-text name="zip" label="Postcode" autocomplete="postal-code"></bk-input-text>
      <bk-input-text name="city" label="City" autocomplete="address-level2"></bk-input-text>
    </bk-grid>
    <bk-checkbox name="save">Save this address</bk-checkbox>
  </bk-fieldset>`,
} satisfies Meta<Args>;
export default meta;
type Story = StoryObj<Args>;

/** A group of fields with one legend, with a control for each property. */
export const Playground: Story = {};

/** `error` is a message about the whole group; the fields keep their own messages. `required` marks the legend. */
export const GroupError: Story = {
  name: "Error",
  render: () => html`<bk-fieldset legend="Date of birth" hint="For example 27 3 1990." error="The date must be in the past." required>
    <bk-grid min="96px">
      <bk-input-text name="day" label="Day" inputmode="numeric" value="27"></bk-input-text>
      <bk-input-text name="month" label="Month" inputmode="numeric" value="3"></bk-input-text>
      <bk-input-text name="year" label="Year" inputmode="numeric" value="2090"></bk-input-text>
    </bk-grid>
  </bk-fieldset>`,
};

/** `disabled` disables every control inside, like a native fieldset; they also do not submit. Turn the switch on to edit the address. */
export const Disabled: Story = {
  render: () => html`<bk-stack>
    <bk-switch @change=${(e: Event) => {
      const fs = (e.target as HTMLElement).parentElement!.querySelector<BkFieldset>("bk-fieldset")!;
      fs.disabled = !(e.target as HTMLInputElement).checked;
    }}>Use a different billing address</bk-switch>
    <bk-fieldset legend="Billing address" disabled>
      <bk-input-text name="billing-street" label="Street and number"></bk-input-text>
      <bk-grid min="160px">
        <bk-input-text name="billing-zip" label="Postcode"></bk-input-text>
        <bk-input-text name="billing-city" label="City"></bk-input-text>
      </bk-grid>
    </bk-fieldset>
  </bk-stack>`,
};

/** The `legend` slot takes rich content. */
export const RichLegend: Story = {
  name: "Rich legend",
  render: () => html`<bk-fieldset hint="Members see the project and its pages.">
    <span slot="legend">Access for <em>Website relaunch</em></span>
    <bk-radio-group name="role" label="Role" value="viewer">
      <bk-radio value="viewer">Viewer</bk-radio><bk-radio value="editor">Editor</bk-radio>
    </bk-radio-group>
    <bk-checkbox name="notify" checked>Notify by email</bk-checkbox>
  </bk-fieldset>`,
};

/**
 * The `actions` slot puts content at the end of the legend row: a link to the place where the user changes the
 * group, or a count. It is not part of the legend, so the name of the group stays the legend.
 */
export const Actions: Story = {
  parameters: { width: "lg" },
  render: () => html`<bk-fieldset legend="People with access through the project" hint="The project gives these people access to every page.">
    <bk-button slot="actions" size="sm" variant="ghost" icon-end="arrow-forward" href="#">Change on the project</bk-button>
    <bk-checkbox name="owner" checked disabled>Alex Rivera (owner)</bk-checkbox>
    <bk-checkbox name="editor" checked>Sam Okafor</bk-checkbox>
    <bk-checkbox name="viewer">Kim Laurent</bk-checkbox>
  </bk-fieldset>`,
};

/** The fieldset has no surface. For a box, put it in a container such as `bk-card`. */
export const InACard: Story = {
  name: "In a card",
  render: () => html`<bk-card>
    <bk-fieldset legend="Contact">
      <bk-input-text name="name" label="Name" required></bk-input-text>
      <bk-input-text name="email" type="email" label="Email" required></bk-input-text>
    </bk-fieldset>
  </bk-card>`,
};
