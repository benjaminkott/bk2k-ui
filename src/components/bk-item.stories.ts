import type { Meta, StoryObj } from "@storybook/web-components-vite";
import { html } from "lit";
import { ifDefined } from "lit/directives/if-defined.js";
import "./bk-avatar.js";
import "./bk-button.js";
import "./bk-card.js";
import "./bk-chip.js";
import "./bk-icon.js";
import "./bk-icon-button.js";
import "./bk-item.js";
import "./bk-item-group.js";
import "./bk-stack.js";
import "./bk-switch.js";

type Args = { title: string; description: string; icon: string; href: string };

const meta = {
  title: "Display/Item",
  component: "bk-item",
  parameters: { width: "md" },
  args: { title: "Security", description: "Two-factor authentication is on", icon: "lock", href: "" },
  render: (a) => html`<bk-item icon=${ifDefined(a.icon || undefined)} description=${a.description} href=${ifDefined(a.href || undefined)}>
    ${a.title}
    <bk-button slot="end" size="sm">Manage</bk-button>
  </bk-item>`,
} satisfies Meta<Args>;
export default meta;
type Story = StoryObj<Args>;

export const Playground: Story = {};

/** A settings list: icons, controls in `end`, dividers from the group. */
export const Settings: Story = {
  render: () => html`<bk-item-group label="Notifications" divided>
    <bk-item icon="mail" description="A summary of the week, every Monday">Email digest<bk-switch slot="end" checked aria-label="Email digest"></bk-switch></bk-item>
    <bk-item icon="notifications" description="Mentions and replies">Push notifications<bk-switch slot="end" aria-label="Push notifications"></bk-switch></bk-item>
    <bk-item icon="schedule" description="No notifications from 20:00 to 8:00">Quiet hours<bk-chip slot="end" size="sm" tone="success">On</bk-chip></bk-item>
  </bk-item-group>`,
};

/** `heading`: several groups in one panel, each under a small heading in the group label look. */
export const GroupHeadings: Story = {
  name: "Group headings",
  render: () => html`<bk-stack>
    <bk-item-group heading="This project" density="compact">
      <bk-item description="12 tools"><bk-icon slot="start" name="check-circle" tone="success" label="Connected"></bk-icon>playwright</bk-item>
      <bk-item description="needs sign-in"><bk-icon slot="start" name="key" tone="attention" label="Needs sign-in"></bk-icon>github</bk-item>
    </bk-item-group>
    <bk-item-group heading="Your account" density="compact">
      <bk-item description="4 tools"><bk-icon slot="start" name="check-circle" tone="success" label="Connected"></bk-icon>calendar</bk-item>
      <bk-item description="failed"><bk-icon slot="start" name="error" tone="danger" label="Failed"></bk-icon>drive</bk-item>
    </bk-item-group>
  </bk-stack>`,
};

/** `href`: the whole row is the link; the button in `end` keeps its own action. */
export const Links: Story = {
  render: () => html`<bk-item-group label="Projects">
    ${["Design review", "Quarterly report", "Onboarding"].map((name, i) => html`<bk-item href="#" icon="folder" description=${`${i + 3} artifacts · updated ${i + 1} days ago`}>
      ${name}<bk-icon-button slot="end" icon="more-vert" label=${`More for ${name}`} size="sm"></bk-icon-button>
    </bk-item>`)}
  </bk-item-group>`,
};

/** `align="start"`: with a long description the icon and the end stay on the first line. */
export const LongText: Story = {
  name: "Long text",
  parameters: { width: "md" },
  render: () => html`<bk-item-group label="Recommendations" divided>
    <bk-item align="start" icon="schedule" description="27 times the session went on after more than an hour's break. The cache had expired, so it wrote the whole conversation again: $74.89, about $2.77 each time.">
      Long breaks write the whole conversation again<bk-chip slot="end" size="sm">$74.89</bk-chip></bk-item>
    <bk-item align="start" icon="lock" description="Every sign-in from a new device asks for a code from your authenticator app. Recovery codes let you in when the phone is lost.">
      Two-factor authentication<bk-switch slot="end" checked aria-label="Two-factor authentication"></bk-switch></bk-item>
  </bk-item-group>`,
};

/** People with avatars in `start` and meta text in `end`; `density` sets the row height. */
export const People: Story = {
  render: () => html`<bk-item-group label="Members" density="compact" divided>
    ${[["Ada Lovelace", "Owner"], ["Grace Hopper", "Editor"], ["Alan Turing", "Viewer"]].map(([name, role]) => html`<bk-item description=${`${name.split(" ")[0].toLowerCase()}@example.com`}>
      <bk-avatar slot="start" name=${name} size="sm"></bk-avatar>${name}<span slot="end">${role}</span>
    </bk-item>`)}
  </bk-item-group>`,
};

/** In a container: the card gives the frame, the group the rows. Rows without `href` have no inline padding: their text lines up with the card's heading. */
export const InACard: Story = {
  name: "In a card",
  render: () => html`<bk-card heading="Connected apps">
    <bk-item-group label="Connected apps" divided>
      <bk-item icon="link" description="Read and write">GitHub<bk-button slot="end" size="sm" variant="ghost" tone="danger">Disconnect</bk-button></bk-item>
      <bk-item icon="link" description="Read only">Figma<bk-button slot="end" size="sm" variant="ghost" tone="danger">Disconnect</bk-button></bk-item>
    </bk-item-group>
  </bk-card>`,
};
