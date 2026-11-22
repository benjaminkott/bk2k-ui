import type { Meta, StoryObj } from "@storybook/web-components-vite";
import { html } from "lit";
import { ifDefined } from "lit/directives/if-defined.js";
import "./bk-cluster.js";
import "./bk-icon-button.js";

type Args = { icon: string; label: string; variant: string; tone: string; size: string; disabled: boolean; disabledReason?: string; pressed: boolean };

const meta = {
  title: "Actions/Icon Button",
  component: "bk-icon-button",
  args: { icon: "settings", label: "Settings", variant: "ghost", tone: "neutral", size: "md", disabled: false, pressed: false },
  argTypes: {
    variant: { control: "inline-radio", options: ["solid", "soft", "outline", "ghost", "quiet"] },
    tone: { control: "inline-radio", options: ["neutral", "accent", "info", "success", "warning", "danger", "attention"] },
    size: { control: "inline-radio", options: ["sm", "md", "lg"] },
  },
  render: (a) => html`<bk-icon-button icon=${a.icon} label=${a.label} variant=${a.variant} tone=${a.tone} size=${a.size} disabled-reason=${ifDefined(a.disabledReason || undefined)} ?disabled=${a.disabled} ?pressed=${a.pressed}></bk-icon-button>`,
} satisfies Meta<Args>;
export default meta;
type Story = StoryObj<Args>;

export const Playground: Story = {};

export const Variants: Story = {
  render: () => html`<bk-cluster>
    <bk-icon-button icon="add" label="Add" variant="solid" tone="accent"></bk-icon-button>
    <bk-icon-button icon="add" label="Add" variant="outline"></bk-icon-button>
    <bk-icon-button icon="add" label="Add"></bk-icon-button>
    <bk-icon-button icon="delete" label="Delete" variant="solid" tone="danger"></bk-icon-button>
  </bk-cluster>`,
};

export const Sizes: Story = {
  render: () => html`<bk-cluster>
    <bk-icon-button icon="search" label="Search" size="sm"></bk-icon-button>
    <bk-icon-button icon="search" label="Search"></bk-icon-button>
    <bk-icon-button icon="search" label="Search" size="lg"></bk-icon-button>
  </bk-cluster>`,
};

export const Toolbar: Story = {
  render: () => html`<bk-cluster>
    <bk-icon-button icon="edit" label="Edit"></bk-icon-button>
    <bk-icon-button icon="copy" label="Duplicate"></bk-icon-button>
    <bk-icon-button icon="star" label="Favourite" pressed></bk-icon-button>
    <bk-icon-button icon="delete" label="Delete" variant="ghost" tone="danger"></bk-icon-button>
    <bk-icon-button icon="more-vert" label="More"></bk-icon-button>
  </bk-cluster>`,
};

export const States: Story = {
  render: () => html`<bk-cluster>
    <bk-icon-button icon="edit" label="Default"></bk-icon-button>
    <bk-icon-button icon="edit" label="Hover" data-state="hover"></bk-icon-button>
    <bk-icon-button icon="edit" label="Pressed" data-state="active"></bk-icon-button>
    <bk-icon-button icon="edit" label="Focus" data-state="focus"></bk-icon-button>
    <bk-icon-button icon="star" label="Toggled" pressed></bk-icon-button>
    <bk-icon-button icon="edit" label="Disabled" disabled data-state="hover" data-state-still></bk-icon-button>
  </bk-cluster>`,
};
