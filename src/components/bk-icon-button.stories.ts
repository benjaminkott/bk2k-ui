import type { Meta, StoryObj } from "@storybook/web-components-vite";
import { html } from "lit";
import { ifDefined } from "lit/directives/if-defined.js";
import "./bk-avatar.js";
import "./bk-cluster.js";
import "./bk-icon-button.js";
import "./bk-menu.js";
import "./bk-menu-item.js";
import "./bk-menu-label.js";
import "./bk-menu-divider.js";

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

/** An avatar in the slot is the face of the button: the trigger of an account menu. The button takes the round shape of the avatar, and the avatar names the button: there is no `label`. */
export const WithAvatar: Story = {
  name: "With avatar",
  render: () => html`<bk-cluster>
    <bk-icon-button size="sm"><bk-avatar name="Alex Rivera"></bk-avatar></bk-icon-button>
    <bk-menu placement="bottom-start">
      <bk-icon-button slot="trigger"><bk-avatar name="Alex Rivera" status="online"></bk-avatar></bk-icon-button>
      <bk-menu-label>Alex Rivera</bk-menu-label>
      <bk-menu-item icon="person">Profile</bk-menu-item>
      <bk-menu-item icon="settings">Settings</bk-menu-item>
      <bk-menu-divider></bk-menu-divider>
      <bk-menu-item icon="logout">Sign out</bk-menu-item>
    </bk-menu>
    <bk-icon-button size="lg"><bk-avatar name="Mina Okafor"></bk-avatar></bk-icon-button>
    <bk-icon-button variant="outline"><bk-avatar name="Design" shape="square"></bk-avatar></bk-icon-button>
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
    <bk-icon-button data-state="hover"><bk-avatar name="Alex Rivera"></bk-avatar></bk-icon-button>
    <bk-icon-button data-state="focus"><bk-avatar name="Alex Rivera"></bk-avatar></bk-icon-button>
  </bk-cluster>`,
};
