import type { Meta, StoryObj } from "@storybook/web-components-vite";
import { html } from "lit";
import { toast } from "./bk-toast-group.js";
import "./bk-button.js";
import "./bk-button-group.js";
import "./bk-cluster.js";
import "./bk-menu.js";
import "./bk-menu-item.js";
import "./bk-stack.js";

type Args = { orientation: string; selection: string; disabled: boolean; label?: string; name?: string; value?: string; required?: boolean };

const meta = {
  title: "Actions/Button Group",
  component: "bk-button-group",
  args: { orientation: "horizontal", selection: "none", disabled: false },
  argTypes: {
    orientation: { control: "inline-radio", options: ["horizontal", "vertical"] },
    selection: { control: "inline-radio", options: ["none", "single", "multiple"] },
    label: { control: false }, name: { control: false }, value: { control: false }, required: { control: false },
  },
  render: (a) => html`<bk-button-group label="Layout" orientation=${a.orientation} selection=${a.selection} ?disabled=${a.disabled}>
    <bk-button value="grid" icon="apps">Grid</bk-button>
    <bk-button value="list" icon="view-agenda">List</bk-button>
    <bk-button value="columns" icon="view-column">Columns</bk-button>
  </bk-button-group>`,
} satisfies Meta<Args>;
export default meta;
type Story = StoryObj<Args>;

/** Buttons joined into one shape; `selection` makes them a toggle group. */
export const Playground: Story = {};

/** The buttons of a group have the variants, tones and sizes of single buttons. */
export const VariantsAndTones: Story = {
  render: () => html`<bk-stack>
    ${(["outline", "soft", "ghost"] as const).map((variant) => html`<bk-button-group label=${variant}>
      <bk-button variant=${variant}>Day</bk-button><bk-button variant=${variant}>Week</bk-button><bk-button variant=${variant}>Month</bk-button>
    </bk-button-group>`)}
    <bk-button-group label="Publish">
      <bk-button variant="solid" tone="accent">Publish</bk-button><bk-button variant="solid" tone="accent">Schedule</bk-button>
    </bk-button-group>
  </bk-stack>`,
};

/** The three sizes. */
export const Sizes: Story = {
  render: () => html`<bk-stack>
    ${(["sm", "md", "lg"] as const).map((size) => html`<bk-button-group label=${`Range (${size})`}>
      <bk-button size=${size}>Day</bk-button><bk-button size=${size}>Week</bk-button><bk-button size=${size}>Month</bk-button>
    </bk-button-group>`)}
  </bk-stack>`,
};

/** `orientation="vertical"` stacks the buttons. */
export const Vertical: Story = {
  args: { orientation: "vertical" },
};

/** A toggle group of one choice: one button is pressed, and one stays pressed. Arrow keys move focus. */
export const SingleChoice: Story = {
  name: "Single choice",
  args: { selection: "single" },
  render: (a) => html`<bk-button-group label="View" selection="single" value="list" orientation=${a.orientation} ?disabled=${a.disabled}
      @change=${(e: Event) => toast(`View: ${(e.target as HTMLElement & { value: string }).value}`)}>
    <bk-button value="grid" icon="apps" label="Grid"></bk-button>
    <bk-button value="list" icon="view-agenda" label="List"></bk-button>
    <bk-button value="columns" icon="view-column" label="Columns"></bk-button>
  </bk-button-group>`,
};

/** A toggle group of several choices: each button toggles on its own. */
export const MultipleChoice: Story = {
  name: "Multiple choice",
  args: { selection: "multiple" },
  render: (a) => html`<bk-button-group label="Show" selection="multiple" orientation=${a.orientation} ?disabled=${a.disabled}
      @change=${(e: Event) => toast(`Shown: ${(e.target as HTMLElement & { values: string[] }).values.join(", ") || "nothing"}`)}>
    <bk-button value="starred" icon="star" pressed>Starred</bk-button>
    <bk-button value="unread" icon="mail">Unread</bk-button>
    <bk-button value="archived" icon="archive">Archived</bk-button>
  </bk-button-group>`,
};

/** A button and a menu: the main action and the others behind a chevron. */
export const SplitButton: Story = {
  name: "Split button",
  render: () => html`<bk-cluster>
    <bk-button-group label="Save" @select=${(e: CustomEvent<{ value: string }>) => toast(`Chosen: ${e.detail.value}`)}>
      <bk-button variant="solid" tone="accent" @click=${() => toast("Saved")}>Save</bk-button>
      <bk-menu placement="bottom-end">
        <bk-button slot="trigger" variant="solid" tone="accent" icon="chevron-down" label="More ways to save"></bk-button>
        <bk-menu-item value="draft">Save as draft</bk-menu-item>
        <bk-menu-item value="copy">Save a copy</bk-menu-item>
        <bk-menu-item value="template">Save as template</bk-menu-item>
      </bk-menu>
    </bk-button-group>
    <bk-button-group label="Share">
      <bk-button icon="link">Share</bk-button>
      <bk-menu placement="bottom-end">
        <bk-button slot="trigger" icon="chevron-down" label="More ways to share"></bk-button>
        <bk-menu-item value="email">By email</bk-menu-item>
        <bk-menu-item value="link">Copy link</bk-menu-item>
      </bk-menu>
    </bk-button-group>
  </bk-cluster>`,
};

/** Hover, pressed, keyboard focus, a pressed toggle and a disabled button in a group. */
export const States: Story = {
  render: () => html`<bk-stack>
    <bk-button-group label="Interaction states">
      <bk-button>Rest</bk-button>
      <bk-button data-state="hover">Hover</bk-button>
      <bk-button data-state="active">Pressed</bk-button>
      <bk-button data-state="focus">Focus</bk-button>
      <bk-button disabled>Disabled</bk-button>
    </bk-button-group>
    <bk-button-group label="Toggle states" selection="single" value="b">
      <bk-button value="a">Off</bk-button>
      <bk-button value="b">On</bk-button>
      <bk-button value="c" data-state="hover">Hover</bk-button>
    </bk-button-group>
  </bk-stack>`,
};

/** A toggle group in a form submits the pressed values under its `name`. */
export const InAForm: Story = {
  name: "In a form",
  render: () => html`<form @submit=${(e: SubmitEvent) => { e.preventDefault(); toast(`Sent: ${[...new FormData(e.target as HTMLFormElement).getAll("channel")].join(", ") || "nothing"}`); }}>
    <bk-stack>
      <bk-button-group label="Channels" selection="multiple" name="channel">
        <bk-button value="email" pressed>Email</bk-button>
        <bk-button value="sms">SMS</bk-button>
        <bk-button value="push">Push</bk-button>
      </bk-button-group>
      <bk-cluster><bk-button type="submit" variant="solid" tone="accent">Send</bk-button><bk-button type="reset">Reset</bk-button></bk-cluster>
    </bk-stack>
  </form>`,
};
