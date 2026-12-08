import type { Meta, StoryObj } from "@storybook/web-components-vite";
import { html } from "lit";
import "./bk-button.js";
import "./bk-card.js";
import "./bk-input-text.js";
import "./bk-stack.js";
import "./bk-switch.js";
import "./bk-tabs.js";

type Args = { value: string; variant: string; size: string; orientation: string; activation: string; label: string };

const p = (text: string) => html`<p class="demo-flush demo-muted">${text}</p>`;

const meta = {
  title: "Navigation/Tabs",
  component: "bk-tabs",
  subcomponents: { BkTabsItem: "bk-tabs-item", BkTabsPanel: "bk-tabs-panel" },
  args: { value: "overview", variant: "underline", size: "md", orientation: "horizontal", activation: "automatic", label: "Project" },
  argTypes: {
    value: { control: "inline-radio", options: ["overview", "activity", "settings"] },
    variant: { control: "inline-radio", options: ["underline", "pills"] },
    size: { control: "inline-radio", options: ["sm", "md", "lg"] },
    orientation: { control: "inline-radio", options: ["horizontal", "vertical", "auto"] },
    activation: { control: "inline-radio", options: ["automatic", "manual"] },
  },
  render: (a) => html`<bk-tabs value=${a.value} variant=${a.variant} size=${a.size} orientation=${a.orientation} activation=${a.activation} label=${a.label}>
    <bk-tabs-item value="overview">Overview</bk-tabs-item>
    <bk-tabs-item value="activity" count="12">Activity</bk-tabs-item>
    <bk-tabs-item value="settings">Settings</bk-tabs-item>
    <bk-tabs-panel value="overview">${p("Everything about this project at a glance.")}</bk-tabs-panel>
    <bk-tabs-panel value="activity">${p("Twelve new events since your last visit.")}</bk-tabs-panel>
    <bk-tabs-panel value="settings">${p("Name, visibility and members.")}</bk-tabs-panel>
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
      <bk-tabs-item value="inbox" icon="inbox" count="4">Inbox</bk-tabs-item>
      <bk-tabs-item value="starred" icon="star">Starred</bk-tabs-item>
      <bk-tabs-item value="trash" icon="delete">Trash</bk-tabs-item>
    </bk-tabs>`)}
  </bk-stack>`,
};

/** The pill look. */
export const Pills: Story = { args: { variant: "pills" } };

/** Wide containers use a side navigation; narrow ones keep the content at full width below the tab row. */
export const ResponsiveOrientation: Story = {
  name: "Responsive orientation",
  args: { orientation: "auto", variant: "pills" },
};

/** Icons and counts in the tabs. */
export const WithIconsAndCounts: Story = {
  name: "With icons and counts",
  render: () => html`<bk-tabs value="inbox" label="Mail">
    <bk-tabs-item value="inbox" icon="inbox" count="4">Inbox</bk-tabs-item>
    <bk-tabs-item value="starred" icon="star">Starred</bk-tabs-item>
    <bk-tabs-item value="scheduled" icon="schedule" count="1">Scheduled</bk-tabs-item>
    <bk-tabs-item value="trash" icon="delete" disabled>Trash</bk-tabs-item>
    <bk-tabs-panel value="inbox">${p("Four unread messages.")}</bk-tabs-panel>
    <bk-tabs-panel value="starred">${p("Nothing starred yet.")}</bk-tabs-panel>
    <bk-tabs-panel value="scheduled">${p("One message goes out tomorrow.")}</bk-tabs-panel>
    <bk-tabs-panel value="trash">${p("Trash is empty.")}</bk-tabs-panel>
  </bk-tabs>`,
};

/** Tabs with only an icon and a name for assistive technology. */
export const IconOnly: Story = {
  name: "Icon-only pills",
  render: () => html`<bk-tabs value="preview" variant="pills" label="Mode">
    <bk-tabs-item value="preview" icon="visibility" label="Preview"></bk-tabs-item>
    <bk-tabs-item value="edit" icon="edit" label="Edit"></bk-tabs-item>
    <bk-tabs-item value="share" icon="link" label="Share"></bk-tabs-item>
    <bk-tabs-panel value="preview">${p("Preview mode.")}</bk-tabs-panel>
    <bk-tabs-panel value="edit">${p("Edit mode.")}</bk-tabs-panel>
    <bk-tabs-panel value="share">${p("Share settings.")}</bk-tabs-panel>
  </bk-tabs>`,
};

/** Tabs stacked at the side of the panels. */
export const Vertical: Story = {
  render: () => html`<bk-tabs value="profile" orientation="vertical" label="Settings">
    <bk-tabs-item value="profile" icon="person">Profile</bk-tabs-item>
    <bk-tabs-item value="notifications" icon="notifications" count="2">Notifications</bk-tabs-item>
    <bk-tabs-item value="appearance" icon="dark-mode">Appearance</bk-tabs-item>
    <bk-tabs-panel value="profile">
      <bk-stack class="demo-w-sm">
        <bk-input-text label="Display name" value="Alex"></bk-input-text>
        <bk-input-text label="Email" type="email" value="ben@example.com"></bk-input-text>
      </bk-stack>
    </bk-tabs-panel>
    <bk-tabs-panel value="notifications">
      <bk-stack><bk-switch checked>Email digests</bk-switch><bk-switch>Push notifications</bk-switch></bk-stack>
    </bk-tabs-panel>
    <bk-tabs-panel value="appearance">${p("Follows your system theme.")}</bk-tabs-panel>
  </bk-tabs>`,
};

/** In a vertical list the dot stands before the label and the counts line up at the end of the row. */
export const VerticalMarks: Story = {
  name: "Vertical marks",
  render: () => html`<bk-tabs value="images" orientation="vertical" label="Library">
    <bk-tabs-item value="images" count="0" dot dot-label="New images">Images</bk-tabs-item>
    <bk-tabs-item value="documents" icon="description" count="128">Documents and spreadsheets</bk-tabs-item>
    <bk-tabs-item value="audio" count="7">Audio</bk-tabs-item>
    <bk-tabs-item value="archive" dot>Archive</bk-tabs-item>
    <bk-tabs-panel value="images">${p("No images yet.")}</bk-tabs-panel>
    <bk-tabs-panel value="documents">${p("128 documents.")}</bk-tabs-panel>
    <bk-tabs-panel value="audio">${p("7 files.")}</bk-tabs-panel>
    <bk-tabs-panel value="archive">${p("Archived items.")}</bk-tabs-panel>
  </bk-tabs>`,
};

/** Stacked tabs in the pill look. */
export const VerticalPills: Story = {
  name: "Vertical pills",
  render: () => html`<bk-tabs value="general" orientation="vertical" variant="pills" label="Workspace">
    <bk-tabs-item value="general" icon="settings">General</bk-tabs-item>
    <bk-tabs-item value="members" icon="person" count="8">Members</bk-tabs-item>
    <bk-tabs-item value="billing" icon="description">Billing</bk-tabs-item>
    <bk-tabs-panel value="general">${p("Workspace name and URL.")}</bk-tabs-panel>
    <bk-tabs-panel value="members">${p("Eight people have access.")}</bk-tabs-panel>
    <bk-tabs-panel value="billing">${p("Invoices and payment method.")}</bk-tabs-panel>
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
      @click=${(e: Event) => (e.target as Element).closest("bk-tabs-item") && e.preventDefault()}>
    <bk-tabs-item value="files" href="#files" icon="folder">Files</bk-tabs-item>
    <bk-tabs-item value="issues" href="#issues" count="3">Issues</bk-tabs-item>
    <bk-tabs-item value="docs" href="#docs" icon="description">Docs</bk-tabs-item>
  </bk-tabs>`,
};

/** Actions at the end of the tab bar. */
export const WithActions: Story = {
  name: "With actions in the bar",
  render: () => html`<bk-tabs value="all" label="Projects">
    <bk-tabs-item value="all" count="24">All</bk-tabs-item>
    <bk-tabs-item value="mine" count="5">Mine</bk-tabs-item>
    <bk-tabs-item value="archived">Archived</bk-tabs-item>
    <bk-button slot="end" size="sm" variant="solid" tone="accent" icon="add">New project</bk-button>
    <bk-tabs-panel value="all">${p("All 24 projects.")}</bk-tabs-panel>
    <bk-tabs-panel value="mine">${p("Five projects you own.")}</bk-tabs-panel>
    <bk-tabs-panel value="archived">${p("Archived projects are read-only.")}</bk-tabs-panel>
  </bk-tabs>`,
};

/** Tabs that do not fit the row move into a "More" menu at the end; the selected tab stays in the row. Narrow the story to see it. */
export const Overflow: Story = {
  parameters: { width: "sm" },
  render: () => html`<bk-tabs value="mon" label="Days">
    ${["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"].map((d) => html`<bk-tabs-item value=${d.toLowerCase().slice(0, 3)}>${d}</bk-tabs-item>`)}
    ${["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"].map((d) => html`<bk-tabs-panel value=${d.toLowerCase().slice(0, 3)}>${p(`${d} schedule.`)}</bk-tabs-panel>`)}
  </bk-tabs>`,
};

/**
 * `overflow="scroll"`: the row scrolls sideways (a swipe on a touch screen) instead of a "More" menu. The selected tab
 * is in view on load, and the row scrolls to each tab that the user selects. Use it on a narrow screen.
 */
export const OverflowScroll: Story = {
  name: "Overflow scroll",
  parameters: { stage: "phone" },
  render: () => html`<bk-tabs value="fri" overflow="scroll" label="Days">
    ${["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"].map((d) => html`<bk-tabs-item value=${d.toLowerCase().slice(0, 3)}>${d}</bk-tabs-item>`)}
    ${["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"].map((d) => html`<bk-tabs-panel value=${d.toLowerCase().slice(0, 3)}>${p(`${d} schedule.`)}</bk-tabs-panel>`)}
  </bk-tabs>`,
};

/** `removable` shows a close button and fires a cancelable `remove`; Delete on a tab does the same. The tabs remove the tab and its panel. */
export const Closable: Story = {
  render: () => html`<bk-tabs value="index" label="Open files">
    <bk-tabs-item value="index" removable>index.html</bk-tabs-item>
    <bk-tabs-item value="app" removable>app.ts</bk-tabs-item>
    <bk-tabs-item value="styles" removable>styles.css</bk-tabs-item>
    <bk-tabs-item value="readme">README.md</bk-tabs-item>
    <bk-tabs-panel value="index">${p("The page. Press Delete on a tab, or use its close button.")}</bk-tabs-panel>
    <bk-tabs-panel value="app">${p("The script.")}</bk-tabs-panel>
    <bk-tabs-panel value="styles">${p("The styles.")}</bk-tabs-panel>
    <bk-tabs-panel value="readme">${p("This tab stays: it is not removable.")}</bk-tabs-panel>
  </bk-tabs>`,
};

/** `addable` shows a plus button at the end of the bar and fires `add`. The app asks for a name and appends the tab. */
export const Addable: Story = {
  render: () => html`<bk-tabs value="all" label="Views" addable add-label="Save view as"
    @add=${(e: Event) => {
      const tabs = e.currentTarget as HTMLElement;
      const n = tabs.querySelectorAll("bk-tabs-item").length;
      const item = document.createElement("bk-tabs-item");
      item.setAttribute("value", `view-${n}`);
      item.setAttribute("removable", "");
      item.textContent = `View ${n}`;
      tabs.append(item);
      tabs.setAttribute("value", `view-${n}`);
    }}>
    <bk-tabs-item value="all">All</bk-tabs-item>
    <bk-tabs-item value="unpaid" removable>Unpaid</bk-tabs-item>
  </bk-tabs>`,
};

/** Hover, pressed, focus, selected and disabled tabs. */
export const States: Story = {
  render: () => html`<bk-stack>
    <bk-tabs value="a" label="Tab states">
      <bk-tabs-item value="a" count="3">Selected</bk-tabs-item>
      <bk-tabs-item value="b" data-state="hover">Hover</bk-tabs-item>
      <bk-tabs-item value="c" data-state="active">Pressed</bk-tabs-item>
      <bk-tabs-item value="d" data-state="focus">Focus</bk-tabs-item>
      <bk-tabs-item value="e" disabled>Disabled</bk-tabs-item>
      <bk-tabs-item value="f" removable>Removable</bk-tabs-item>
      <bk-tabs-item value="g" dot>Dot</bk-tabs-item>
      <bk-tabs-panel value="a">Panel A</bk-tabs-panel><bk-tabs-panel value="b">B</bk-tabs-panel><bk-tabs-panel value="c">C</bk-tabs-panel>
      <bk-tabs-panel value="d">D</bk-tabs-panel><bk-tabs-panel value="e">E</bk-tabs-panel><bk-tabs-panel value="f">F</bk-tabs-panel>
      <bk-tabs-panel value="g">G</bk-tabs-panel>
    </bk-tabs>
    <bk-tabs value="a" variant="pills" label="Pill states">
      <bk-tabs-item value="a">Selected</bk-tabs-item>
      <bk-tabs-item value="b" data-state="hover">Hover</bk-tabs-item>
      <bk-tabs-item value="c" data-state="focus">Focus</bk-tabs-item>
      <bk-tabs-panel value="a">Panel A</bk-tabs-panel><bk-tabs-panel value="b">B</bk-tabs-panel><bk-tabs-panel value="c">C</bk-tabs-panel>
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
      <bk-tabs-item value="logs">Logs</bk-tabs-item>
      <bk-tabs-item value="env" count="6">Environment</bk-tabs-item>
      <bk-tabs-item value="domains">Domains</bk-tabs-item>
      <bk-tabs-panel value="logs">${p("Build finished in 42 s.")}</bk-tabs-panel>
      <bk-tabs-panel value="env">${p("Six variables configured.")}</bk-tabs-panel>
      <bk-tabs-panel value="domains">${p("share.example.com")}</bk-tabs-panel>
    </bk-tabs>
  </bk-card>`,
};

/** `persist-key` remembers the chosen tab across reloads (localStorage `bk:tabs:<key>`). */
export const Persisted: Story = {
  render: () => html`<bk-tabs persist-key="storybook-tabs" label="Remembered">
    <bk-tabs-item value="a">Overview</bk-tabs-item><bk-tabs-item value="b">Activity</bk-tabs-item><bk-tabs-item value="c">Settings</bk-tabs-item>
    <bk-tabs-panel value="a">Pick a tab and reload the story.</bk-tabs-panel>
    <bk-tabs-panel value="b">Activity.</bk-tabs-panel><bk-tabs-panel value="c">Settings.</bk-tabs-panel>
  </bk-tabs>`,
};
