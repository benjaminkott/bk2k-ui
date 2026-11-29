import type { Meta, StoryObj } from "@storybook/web-components-vite";
import { html } from "lit";
import { ifDefined } from "lit/directives/if-defined.js";
import "./bk-input-group.js";
import "./bk-input-number.js";
import "./bk-input-text.js";
import "./bk-select.js";
import "./bk-stack.js";
import "./bk-grid.js";

type Args = { label: string; hint: string; error: string; required: boolean; optional: boolean; disabled: boolean };

const meta = {
  title: "Forms/Input Group",
  component: "bk-input-group",
  parameters: { width: "sm" },
  args: { label: "Duration", hint: "Pick an amount and a unit.", error: "", required: false, optional: false, disabled: false },
  render: (a) => html`<bk-input-group name="duration" label=${a.label} hint=${a.hint} error=${ifDefined(a.error || undefined)}
      ?required=${a.required} ?optional=${a.optional} ?disabled=${a.disabled}>
    <bk-input-number aria-label="Amount" value="30" min="0"></bk-input-number>
    <bk-select aria-label="Unit" value="min"><option value="min">minutes</option><option value="h">hours</option><option value="d">days</option></bk-select>
  </bk-input-group>`,
} satisfies Meta<Args>;
export default meta;
type Story = StoryObj<Args>;

/** One label, one hint and one error for two inputs. The children name themselves with `aria-label`. */
export const Playground: Story = {};

/** `compose` builds the value of the group from the values of its children. The form submits it under `name`; the group fires its own `input` and `change`. */
export const Compose: Story = {
  render: () => html`<bk-stack>
    <bk-input-group name="phone" label="Phone" hint="Country code and number."
      .compose=${(values: string[]) => (values[1] ? `${values[0]} ${values[1]}` : "")}>
      <bk-select aria-label="Country code" value="+49"><option value="+49">+49 Germany</option><option value="+1">+1 United States</option><option value="+44">+44 United Kingdom</option></bk-select>
      <bk-input-text aria-label="Number" type="tel" value="30 1234567" enterkeyhint="done"></bk-input-text>
    </bk-input-group>
    <bk-input-group name="price" label="Price" .compose=${(values: string[]) => values.join(" ")}>
      <bk-input-number aria-label="Amount" value="19.9" step="0.1"></bk-input-number>
      <bk-select aria-label="Currency" value="EUR"><option>EUR</option><option>USD</option><option>GBP</option></bk-select>
    </bk-input-group>
  </bk-stack>`,
};

/** A group that is required, has an error or is disabled. A disabled group disables its children. */
export const States: Story = {
  parameters: { width: "lg" },
  render: () => html`<bk-grid min="240px" class="demo-grid-start">
    <bk-input-group label="Default" hint="One hint for both parts.">
      <bk-input-number aria-label="Amount" value="30"></bk-input-number>
      <bk-select aria-label="Unit" value="min"><option value="min">minutes</option></bk-select>
    </bk-input-group>
    <bk-input-group label="Required" required>
      <bk-input-number aria-label="Amount"></bk-input-number>
      <bk-select aria-label="Unit" value="min"><option value="min">minutes</option></bk-select>
    </bk-input-group>
    <bk-input-group label="Invalid" error="Pick an amount above zero.">
      <bk-input-number aria-label="Amount" value="0"></bk-input-number>
      <bk-select aria-label="Unit" value="min"><option value="min">minutes</option></bk-select>
    </bk-input-group>
    <bk-input-group label="Disabled" disabled>
      <bk-input-number aria-label="Amount" value="30"></bk-input-number>
      <bk-select aria-label="Unit" value="min"><option value="min">minutes</option></bk-select>
    </bk-input-group>
  </bk-grid>`,
};

/** The required marker and the optional mark follow the language. */
export const Localized: Story = {
  render: () => html`<div lang="de"><bk-input-group label="Dauer" required hint="Menge und Einheit wählen.">
    <bk-input-number aria-label="Menge" value="30"></bk-input-number>
    <bk-select aria-label="Einheit" value="min"><option value="min">Minuten</option><option value="h">Stunden</option></bk-select>
  </bk-input-group></div>`,
};
