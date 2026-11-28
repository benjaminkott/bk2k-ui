import type { Meta, StoryObj } from "@storybook/web-components-vite";
import { html } from "lit";
import "./bk-button.js";
import "./bk-card.js";
import "./bk-input.js";
import "./bk-stack.js";
import "./bk-switch.js";
import "./bk-tabs.js";

type Args = { value: string; variant: string; size: string; orientation: string; activation: string; label: string };

const p = (text: string) => html`<p class="demo-flush demo-muted">${text}</p>`;

const meta = {
  title: "Navigation/Tabs",
  component: "bk-tabs",
  subcomponents: { BkTab: "bk-tab", BkTabPanel: "bk-tab-panel" },
  args: { value: "overview", variant: "underline", size: "md", orientation: "horizontal", activation: "automatic", label: "Project" },
  argTypes: {
    value: { control: "inline-radio", options: ["overview", "activity", "settings"] },
    variant: { control: "inline-radio", options: ["underline", "pills"] },
    size: { control: "inline-radio", options: ["sm", "md", "lg"] },
    orientation: { control: "inline-radio", options: ["horizontal", "vertical"] },
    activation: { control: "inline-radio", options: ["automatic", "manual"] },
  },
  render: (a) => html`<bk-tabs value=${a.value} variant=${a.variant} size=${a.size} orientation=${a.orientation} activation=${a.activation} label=${a.label}>
    <bk-tab value="overview">Overview</bk-tab>
    <bk-tab value="activity" count="12">Activity</bk-tab>
    <bk-tab value="settings">Settings</bk-tab>
    <bk-tab-panel value="overview">${p("Everything about this project at a glance.")}</bk-tab-panel>
    <bk-tab-panel value="activity">${p("Twelve new events since your last visit.")}</bk-tab-panel>
    <bk-tab-panel value="settings">${p("Name, visibility and members.")}</bk-tab-panel>
  </bk-tabs>`,
} satisfies Meta<Args>;
export default meta;
type Story = StoryObj<Args>;

/** Tabs with panels; change the look and activation with the controls. */
export const Playground: Story = {};

/** The three sizes. */
export const Sizes: Story = {
  render: () => html`<bk-stack>
    ${(["sm", "md", "lg"] as const).map((size) => html`<bk-tabs value="inbox" size=${size} label=${`Mail (${size})`}>
      <bk-tab value="inbox" icon="inbox" count="4">Inbox</bk-tab>
      <bk-tab value="starred" icon="star">Starred</bk-tab>
      <bk-tab value="trash" icon="delete">Trash</bk-tab>
    </bk-tabs>`)}
  </bk-stack>`,
};

/** The pill look. */
export const Pills: Story = { args: { variant: "pills" } };

/** Icons and counts in the tabs. */
export const WithIconsAndCounts: Story = {
  name: "With icons and counts",
  render: () => html`<bk-tabs value="inbox" label="Mail">
    <bk-tab value="inbox" icon="inbox" count="4">Inbox</bk-tab>
    <bk-tab value="starred" icon="star">Starred</bk-tab>
    <bk-tab value="scheduled" icon="schedule" count="1">Scheduled</bk-tab>
    <bk-tab value="trash" icon="delete" disabled>Trash</bk-tab>
    <bk-tab-panel value="inbox">${p("Four unread messages.")}</bk-tab-panel>
    <bk-tab-panel value="starred">${p("Nothing starred yet.")}</bk-tab-panel>
    <bk-tab-panel value="scheduled">${p("One message goes out tomorrow.")}</bk-tab-panel>
    <bk-tab-panel value="trash">${p("Trash is empty.")}</bk-tab-panel>
  </bk-tabs>`,
};

/** Tabs with only an icon and a name for assistive technology. */
export const IconOnly: Story = {
  name: "Icon-only pills",
  render: () => html`<bk-tabs value="preview" variant="pills" label="Mode">
    <bk-tab value="preview" icon="visibility" label="Preview"></bk-tab>
    <bk-tab value="edit" icon="edit" label="Edit"></bk-tab>
    <bk-tab value="share" icon="link" label="Share"></bk-tab>
    <bk-tab-panel value="preview">${p("Preview mode.")}</bk-tab-panel>
    <bk-tab-panel value="edit">${p("Edit mode.")}</bk-tab-panel>
    <bk-tab-panel value="share">${p("Share settings.")}</bk-tab-panel>
  </bk-tabs>`,
};

/** Tabs stacked at the side of the panels. */
export const Vertical: Story = {
  render: () => html`<bk-tabs value="profile" orientation="vertical" label="Settings">
    <bk-tab value="profile" icon="person">Profile</bk-tab>
    <bk-tab value="notifications" icon="notifications" count="2">Notifications</bk-tab>
    <bk-tab value="appearance" icon="dark-mode">Appearance</bk-tab>
    <bk-tab-panel value="profile">
      <bk-stack class="demo-w-sm">
        <bk-input label="Display name" value="Alex"></bk-input>
        <bk-input label="Email" type="email" value="ben@example.com"></bk-input>
      </bk-stack>
    </bk-tab-panel>
    <bk-tab-panel value="notifications">
      <bk-stack><bk-switch checked>Email digests</bk-switch><bk-switch>Push notifications</bk-switch></bk-stack>
    </bk-tab-panel>
    <bk-tab-panel value="appearance">${p("Follows your system theme.")}</bk-tab-panel>
  </bk-tabs>`,
};

/** Stacked tabs in the pill look. */
export const VerticalPills: Story = {
  name: "Vertical pills",
  render: () => html`<bk-tabs value="general" orientation="vertical" variant="pills" label="Workspace">
    <bk-tab value="general" icon="settings">General</bk-tab>
    <bk-tab value="members" icon="person" count="8">Members</bk-tab>
    <bk-tab value="billing" icon="description">Billing</bk-tab>
    <bk-tab-panel value="general">${p("Workspace name and URL.")}</bk-tab-panel>
    <bk-tab-panel value="members">${p("Eight people have access.")}</bk-tab-panel>
    <bk-tab-panel value="billing">${p("Invoices and payment method.")}</bk-tab-panel>
  </bk-tabs>`,
};

/** Arrow keys move focus; Enter or Space shows the panel. */
export const ManualActivation: Story = {
  name: "Manual activation",
  args: { activation: "manual" },
};

/** Tabs that are links, for a router. */
export const Links: Story = {
  name: "Links (router-driven)",
  render: () => html`<bk-tabs value="files" label="Repository"
      @click=${(e: Event) => (e.target as Element).closest("bk-tab") && e.preventDefault()}>
    <bk-tab value="files" href="#files" icon="folder">Files</bk-tab>
    <bk-tab value="issues" href="#issues" count="3">Issues</bk-tab>
    <bk-tab value="docs" href="#docs" icon="description">Docs</bk-tab>
  </bk-tabs>`,
};

/** Actions at the end of the tab bar. */
export const WithActions: Story = {
  name: "With actions in the bar",
  render: () => html`<bk-tabs value="all" label="Projects">
    <bk-tab value="all" count="24">All</bk-tab>
    <bk-tab value="mine" count="5">Mine</bk-tab>
    <bk-tab value="archived">Archived</bk-tab>
    <bk-button slot="end" size="sm" variant="solid" tone="accent" icon="add">New project</bk-button>
    <bk-tab-panel value="all">${p("All 24 projects.")}</bk-tab-panel>
    <bk-tab-panel value="mine">${p("Five projects you own.")}</bk-tab-panel>
    <bk-tab-panel value="archived">${p("Archived projects are read-only.")}</bk-tab-panel>
  </bk-tabs>`,
};

/** Hover, pressed, focus, selected and disabled tabs. */
export const States: Story = {
  render: () => html`<bk-stack>
    <bk-tabs value="a" label="Tab states">
      <bk-tab value="a" count="3">Selected</bk-tab>
      <bk-tab value="b" data-state="hover">Hover</bk-tab>
      <bk-tab value="c" data-state="active">Pressed</bk-tab>
      <bk-tab value="d" data-state="focus">Focus</bk-tab>
      <bk-tab value="e" disabled>Disabled</bk-tab>
      <bk-tab-panel value="a">Panel A</bk-tab-panel><bk-tab-panel value="b">B</bk-tab-panel><bk-tab-panel value="c">C</bk-tab-panel>
      <bk-tab-panel value="d">D</bk-tab-panel><bk-tab-panel value="e">E</bk-tab-panel>
    </bk-tabs>
    <bk-tabs value="a" variant="pills" label="Pill states">
      <bk-tab value="a">Selected</bk-tab>
      <bk-tab value="b" data-state="hover">Hover</bk-tab>
      <bk-tab value="c" data-state="focus">Focus</bk-tab>
      <bk-tab-panel value="a">Panel A</bk-tab-panel><bk-tab-panel value="b">B</bk-tab-panel><bk-tab-panel value="c">C</bk-tab-panel>
    </bk-tabs>
  </bk-stack>`,
};

/** Tabs in a card. */
export const InACard: Story = {
  name: "In a card",
  parameters: { width: "md" },
  render: () => html`<bk-card>
    <strong slot="header">Deployment</strong>
    <bk-tabs value="logs" variant="pills" label="Deployment details">
      <bk-tab value="logs">Logs</bk-tab>
      <bk-tab value="env" count="6">Environment</bk-tab>
      <bk-tab value="domains">Domains</bk-tab>
      <bk-tab-panel value="logs">${p("Build finished in 42 s.")}</bk-tab-panel>
      <bk-tab-panel value="env">${p("Six variables configured.")}</bk-tab-panel>
      <bk-tab-panel value="domains">${p("share.example.com")}</bk-tab-panel>
    </bk-tabs>
  </bk-card>`,
};

/** `persist-key` remembers the chosen tab across reloads (localStorage `bk:tabs:<key>`). */
export const Persisted: Story = {
  render: () => html`<bk-tabs persist-key="storybook-tabs" label="Remembered">
    <bk-tab value="a">Overview</bk-tab><bk-tab value="b">Activity</bk-tab><bk-tab value="c">Settings</bk-tab>
    <bk-tab-panel value="a">Pick a tab and reload the story.</bk-tab-panel>
    <bk-tab-panel value="b">Activity.</bk-tab-panel><bk-tab-panel value="c">Settings.</bk-tab-panel>
  </bk-tabs>`,
};
