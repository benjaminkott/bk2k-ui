import type { Meta, StoryObj } from "@storybook/web-components-vite";
import { html } from "lit";
import { ifDefined } from "lit/directives/if-defined.js";
import "./bk-button.js";
import "./bk-icon-button.js";
import "./bk-surface.js";
import "./bk-cluster.js";
import "./bk-icon.js";
import "./bk-stack.js";

type Args = { label: string; variant: string; tone: string; size: string; icon?: string; iconEnd?: string; disabled: boolean; disabledReason?: string; loading: boolean; block: boolean; align?: string; pressed: boolean; href?: string };

const meta = {
  title: "Actions/Button",
  component: "bk-button",
  args: { label: "Save changes", variant: "solid", tone: "accent", size: "md", disabled: false, loading: false, block: false, pressed: false },
  argTypes: {
    label: { control: "text", description: "Default slot content" },
    variant: { control: "inline-radio", options: ["solid", "soft", "outline", "ghost", "quiet"] },
    tone: { control: "inline-radio", options: ["neutral", "accent", "info", "success", "warning", "danger", "attention"] },
    size: { control: "inline-radio", options: ["sm", "md", "lg"] },
    icon: { control: "text" },
    iconEnd: { control: "text", name: "icon-end" },
    align: { control: false },
  },
  render: (a) => html`<bk-button variant=${a.variant} tone=${a.tone} size=${a.size} icon=${ifDefined(a.icon || undefined)}
    icon-end=${ifDefined(a.iconEnd || undefined)} href=${ifDefined(a.href || undefined)}
    disabled-reason=${ifDefined(a.disabledReason || undefined)}
    ?disabled=${a.disabled} ?loading=${a.loading} ?block=${a.block} ?pressed=${a.pressed}>${a.label}</bk-button>`,
} satisfies Meta<Args>;
export default meta;
type Story = StoryObj<Args>;

const VARIANTS = ["solid", "soft", "outline", "ghost", "quiet"];
const TONES = ["neutral", "accent", "info", "success", "warning", "danger", "attention"];

export const Playground: Story = {};

/** The usual set: one solid accent button for the main action, outline (default) for the rest, ghost and quiet for low weight, danger for destructive actions. */
export const Variants: Story = {
  render: () => html`<bk-cluster>
    <bk-button variant="solid" tone="accent">Save</bk-button>
    <bk-button>Cancel</bk-button>
    <bk-button variant="soft">Soft</bk-button>
    <bk-button variant="ghost">Ghost</bk-button>
    <bk-button variant="quiet">Quiet</bk-button>
    <bk-button variant="solid" tone="danger">Delete</bk-button>
    <bk-button variant="ghost" tone="danger">Remove</bk-button>
  </bk-cluster>`,
};

/** `variant` (visual weight) and `tone` (meaning) combine freely. */
export const VariantsAndTones: Story = {
  name: "Variants × tones",
  render: () => html`<bk-stack>
    ${VARIANTS.map((v) => html`<bk-cluster>
      ${TONES.map((t) => html`<bk-button variant=${v} tone=${t}>${v} ${t}</bk-button>`)}
    </bk-cluster>`)}
  </bk-stack>`,
};

export const Sizes: Story = {
  render: () => html`<bk-cluster>
    <bk-button size="sm">Small</bk-button>
    <bk-button>Medium</bk-button>
    <bk-button size="lg">Large</bk-button>
  </bk-cluster>`,
};

export const WithIcons: Story = {
  name: "With icons",
  render: () => html`<bk-cluster>
    <bk-button variant="solid" tone="accent" icon="add">New project</bk-button>
    <bk-button icon-end="external" href="https://example.com" target="_blank">Open docs</bk-button>
    <bk-button><bk-icon slot="start" name="download"></bk-icon>Download</bk-button>
  </bk-cluster>`,
};

export const Block: Story = { args: { block: true } };

/** A list of answers: `block align="start"` puts the labels at the start and lets a long label wrap. */
export const Answers: Story = {
  parameters: { width: "sm" },
  render: () => html`<bk-stack>
    <bk-button block align="start" variant="solid" tone="accent">Yes</bk-button>
    <bk-button block align="start">Yes, and don't ask again for this host in any sandbox of this project</bk-button>
    <bk-button block align="start">No, and tell the agent what to do differently</bk-button>
  </bk-stack>`,
};

/**
 * `disabled-reason`: the button is off and says why. It stays focusable, so the reason shows on
 * hover and on keyboard focus and is read as the description. A menu trigger with a reason does
 * not open its menu.
 */
export const DisabledReason: Story = {
  name: "Disabled with a reason",
  render: () => html`<bk-cluster>
    <bk-button icon="add" disabled-reason="A group holds at most 4 sessions">Add session</bk-button>
    <bk-icon-button icon="delete" label="Delete" disabled-reason="A running session can't be deleted"></bk-icon-button>
    <bk-button variant="solid" tone="accent" disabled-reason="Fill in the required fields first" data-state="focus">Publish</bk-button>
  </bk-cluster>`,
};

/** `aria-current` on the button goes to the inner control and shows the selected look: page numbers, the current step. */
export const Current: Story = {
  render: () => html`<nav aria-label="Pages"><bk-cluster>
    ${[1, 2, 3, 4].map((n) => html`<bk-button variant="ghost" size="sm" href="#page-${n}" aria-current=${ifDefined(n === 2 ? "page" : undefined)}>${n}</bk-button>`)}
  </bk-cluster></nav>`,
};

/** `quiet`: muted text, no frame until hovered. For rows of secondary actions that shouldn't compete with content. */
export const Quiet: Story = {
  render: () => html`<bk-cluster>
    <bk-button variant="quiet" size="sm" icon="copy">Copy</bk-button>
    <bk-button variant="quiet" size="sm" icon="refresh">Retry</bk-button>
    <bk-button variant="quiet" size="sm" icon="edit">Edit</bk-button>
    <bk-button variant="quiet" size="sm" icon="delete" disabled>Delete</bk-button>
  </bk-cluster>`,
};

/** `floating`: a pill on a floating surface with elevation 2, for controls laid over content. */
export const Floating: Story = {
  parameters: { width: "lg" },
  render: () => html`<bk-surface layer="sunken" bordered padding="0" class="demo-float-stage">
    <div class="demo-pad demo-note">Older messages above … new ones arrived below.</div>
    <bk-button floating size="sm" icon="arrow-forward" class="demo-float-bottom">Jump to latest</bk-button>
    <bk-button floating variant="solid" tone="accent" icon="add" class="demo-float-top-end">New</bk-button>
  </bk-surface>`,
};

/**
 * `collapse`: icon only while the nearest size container is narrow. The toolbar below is a container
 * (`container-type: inline-size`); drag its corner to resize it. Below 640px (default) or 480px
 * (`collapse="sm"`) the labels hide but stay the accessible name and tooltip.
 */
export const Collapse: Story = {
  render: () => html`<bk-stack align="start"><div class="demo-container demo-container-resize">
    <bk-cluster>
      <bk-button collapse="sm" icon="add" variant="solid" tone="accent">New document</bk-button>
      <bk-button collapse icon="upload">Import</bk-button>
      <bk-button collapse icon="download">Export</bk-button>
      <bk-button collapse icon="settings" variant="ghost">Settings</bk-button>
    </bk-cluster>
  </div>
  <div class="demo-container demo-fw-md">
    <bk-cluster>
      <bk-button collapse="sm" icon="add" variant="solid" tone="accent">New document</bk-button>
      <bk-button collapse icon="upload">Import</bk-button>
      <bk-button collapse icon="download">Export</bk-button>
    </bk-cluster>
  </div></bk-stack>`,
};

export const States: Story = {
  render: () => html`<bk-stack>
  <bk-cluster>
    <bk-button data-state="hover">Hover</bk-button>
    <bk-button data-state="active">Pressed</bk-button>
    <bk-button data-state="focus">Focus (keyboard)</bk-button>
    <bk-button variant="solid" tone="accent" data-state="hover">Primary hover</bk-button>
    <bk-button variant="solid" tone="accent" data-state="focus">Primary focus</bk-button>
    <bk-button variant="ghost" data-state="hover">Ghost hover</bk-button>
    <bk-button variant="quiet" data-state="hover">Quiet hover</bk-button>
  </bk-cluster>
  <bk-cluster>
    <bk-button variant="solid" tone="accent" loading>Saving</bk-button>
    <bk-button disabled>Disabled</bk-button>
    <bk-button pressed icon="star">Starred</bk-button>
    <bk-button disabled data-state="hover" data-state-still>Disabled, hovered (no hover)</bk-button>
  </bk-cluster>
  </bk-stack>`,
};

export const InAForm: Story = {
  name: "In a form",
  render: () => html`<form @submit=${(e: SubmitEvent) => { e.preventDefault(); alert(`submitted by ${(e.submitter as HTMLButtonElement)?.value || "button"}`); }}>
    <bk-cluster>
      <bk-button type="submit" variant="solid" tone="accent" name="action" value="publish">Publish</bk-button>
      <bk-button type="submit" name="action" value="draft">Save draft</bk-button>
      <bk-button type="reset" variant="ghost">Reset</bk-button>
    </bk-cluster>
  </form>`,
};
