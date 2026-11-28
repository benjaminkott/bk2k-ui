import type { Meta, StoryObj } from "@storybook/web-components-vite";
import { html } from "lit";
import { ifDefined } from "lit/directives/if-defined.js";
import "./bk-copy-button.js";
import "./bk-icon.js";
import "./bk-button.js";
import "./bk-input.js";
import "./bk-stack.js";
import "./bk-grid.js";

type Args = { label: string; hint: string; error: string; placeholder: string; value: string; type: string; size: string; icon?: string; required: boolean; disabled: boolean; readonly: boolean; multiline: boolean; mono: boolean; clearable?: boolean; autogrow?: boolean; maxRows?: number; rows?: number };

const meta = {
  title: "Forms/Input",
  component: "bk-input",
  args: { label: "Project name", hint: "Shown in the sidebar and in shared links.", error: "", placeholder: "My project", value: "", type: "text", size: "md", required: false, disabled: false, readonly: false, multiline: false, mono: false },
  argTypes: {
    rows: { control: false },
    // The text types only: numbers, dates, times, colours, files and choices have their own components.
    type: { control: "select", options: ["text", "email", "password", "search", "url", "tel"] },
    size: { control: "inline-radio", options: ["sm", "md", "lg"] },
    // Shown in their own stories: the Playground field is empty (no clear button) and single-line (no autogrow).
    clearable: { control: false },
    autogrow: { control: false },
    maxRows: { control: false },
  },
  render: (a) => html`<bk-input class="demo-w-sm" label=${a.label} hint=${a.hint} error=${a.error} placeholder=${a.placeholder}
    value=${a.value} type=${a.type} size=${a.size} icon=${ifDefined(a.icon || undefined)}
    ?required=${a.required} ?disabled=${a.disabled} ?readonly=${a.readonly} ?multiline=${a.multiline} ?mono=${a.mono}></bk-input>`,
} satisfies Meta<Args>;
export default meta;
type Story = StoryObj<Args>;

/** A text field with a control for each property. */
export const Playground: Story = {};

/** `size` sets the height of the field. */
export const Sizes: Story = {
  render: () => html`<bk-stack class="demo-w-sm">
    <bk-input size="sm" placeholder="Small"></bk-input>
    <bk-input placeholder="Medium"></bk-input>
    <bk-input size="lg" placeholder="Large"></bk-input>
  </bk-stack>`,
};

/** `error` shows a message and marks the field as invalid. */
export const WithError: Story = { name: "With error", args: { value: "x", error: "Use at least 3 characters." } };

/** `type="search"` with an icon makes a search field. */
export const Search: Story = { args: { label: "", hint: "", type: "search", icon: "search", placeholder: "Search projects…" } };

/** `mono` shows the value in the monospace font: codes, keys, IDs. */
export const Mono: Story = {
  render: () => html`<bk-stack class="demo-w-sm">
    <bk-input label="API key" value="sk_live_51Hx9T2eZvKYlo2C0a1b2c3d" readonly mono>
      <bk-copy-button slot="end" label="Copy key" size="sm"></bk-copy-button>
    </bk-input>
    <bk-input label="OpenSCAD source" multiline mono value="cube([20, 10, 5]);
translate([0, 0, 5]) cylinder(h = 10, r = 3);"></bk-input>
  </bk-stack>`,
};

/** `multiline` renders a text area. */
export const Multiline: Story = { args: { label: "Description", hint: "", multiline: true, placeholder: "What is this about?" } };

/** The `start` and `end` slots take an icon or a small control. */
export const Slots: Story = {
  render: () => html`<bk-stack class="demo-w-sm">
    <bk-input label="Share link" value="https://example.com/demo" readonly>
      <bk-copy-button slot="end" label="Copy link" size="sm"></bk-copy-button>
    </bk-input>
    <bk-input label="Email" type="email" value="ada@example.com"><bk-icon slot="start" name="mail"></bk-icon></bk-input>
  </bk-stack>`,
};

/**
 * `clearable` adds a clear button while the field has a value. It is not in the tab order: Escape
 * clears a search field (with or without `clearable`), select all and delete clears any field.
 */
export const Clearable: Story = {
  render: () => html`<bk-stack class="demo-w-sm">
    <bk-input type="search" clearable aria-label="Search projects" placeholder="Search projects…" value="atlas"></bk-input>
    <bk-input label="Customer" clearable value="Example GmbH"></bk-input>
  </bk-stack>`,
};

/**
 * A password field always has a toggle that shows the password as plain text (`aria-pressed`).
 * It keeps the caret and the selection. Form reset hides the password again.
 */
export const Password: Story = {
  render: () => html`<bk-stack class="demo-w-sm">
    <bk-input type="password" label="Password" value="correct horse" autocomplete="current-password"></bk-input>
  </bk-stack>`,
};

/**
 * `prefix` and `suffix` show fixed text next to the value: a URL scheme, a domain, a handle sign.
 * Screen readers get it as part of the description. For icons and buttons use the `start` and
 * `end` slots. For amounts with a currency or a unit use `bk-number-field`, which has the same
 * `prefix` and `suffix`.
 */
export const PrefixSuffix: Story = {
  name: "Prefix and suffix",
  render: () => html`<bk-stack class="demo-w-sm">
    <bk-input label="Website" type="url" prefix="https://" placeholder="example.com"></bk-input>
    <bk-input label="Handle" prefix="@" value="ada"></bk-input>
    <bk-input label="Subdomain" prefix="https://" suffix=".example.com" value="studio"></bk-input>
  </bk-stack>`,
};

/**
 * `counter` shows the number of characters below the box: `12 / 80` with `maxlength`. Screen
 * readers hear the number of characters left only near the limit.
 */
export const Counter: Story = {
  render: () => html`<bk-stack class="demo-w-sm">
    <bk-input label="Title" counter maxlength="60" value="Parametric cable clip"></bk-input>
    <bk-input label="Summary" multiline counter maxlength="140" hint="Shown in search results."
      value="A cable clip for desks and shelves. Set the cable diameter and the board thickness, and print it without supports."></bk-input>
  </bk-stack>`,
};

/** `autogrow` lets a multiline field grow with its content from `rows` lines (default 2) up to `max-rows`, then it scrolls. */
export const Autogrow: Story = {
  render: () => html`<bk-stack class="demo-w-sm">
    <bk-input label="Comment" multiline autogrow max-rows="6" placeholder="Write a comment…"></bk-input>
    <bk-input label="Notes" multiline autogrow max-rows="4" value="Line one
Line two
Line three
Line four
Line five
Line six"></bk-input>
  </bk-stack>`,
};

/** Hover, keyboard focus (focus-within ring on the box), invalid, disabled and required side by side, and the clear and reveal buttons. The clear button is not in the tab order, so it has no focus cell. */
export const States: Story = {
  name: "States",
  render: () => html`<bk-grid min="200px" class="demo-grid-start">
    <bk-input label="Default" placeholder="Text"></bk-input>
    <bk-input data-state="hover" label="Hover" placeholder="Text"></bk-input>
    <bk-input data-state="focus" label="Focus" placeholder="Text"></bk-input>
    <bk-input label="Invalid" error="Something is wrong." placeholder="Text"></bk-input>
    <bk-input label="Disabled" disabled placeholder="Text"></bk-input>
    <bk-input label="Required" required placeholder="Text"></bk-input>
    <bk-input label="Optional" optional placeholder="Text"></bk-input>
    <bk-input data-state="hover" data-state-part=".clear" label="Clear button hover" clearable value="Text"></bk-input>
    <bk-input data-state="active" data-state-part=".clear" label="Clear button pressed" clearable value="Text"></bk-input>
    <bk-input data-state="hover" data-state-part=".reveal" label="Reveal hover" type="password" value="secret"></bk-input>
    <bk-input data-state="focus" data-state-part=".reveal" label="Reveal focus" type="password" value="secret"></bk-input>
  </bk-grid>`,
};
