import type { Meta, StoryObj } from "@storybook/web-components-vite";
import { html } from "lit";
import "./bk-feature.js";
import "./bk-grid.js";
import "./bk-icon.js";
import "./bk-link.js";
import "./bk-stack.js";
import "./bk-text.js";

type Args = { heading: string; icon: string; text: string; link: boolean; level?: number };

const meta = {
  title: "Display/Feature",
  component: "bk-feature",
  args: { heading: "Fast by default", icon: "bolt", text: "Pages load in under a second, also on a slow mobile network.", link: true },
  argTypes: { level: { control: false } },
  parameters: { width: "xs" },
  render: (a) => html`<bk-feature heading=${a.heading} icon=${a.icon}>
    ${a.text}
    ${a.link ? html`<bk-link slot="actions" href="#">Learn more <bk-icon name="arrow-forward" size="sm"></bk-icon></bk-link>` : ""}
  </bk-feature>`,
} satisfies Meta<Args>;
export default meta;
type Story = StoryObj<Args>;

/** One feature: an icon, a heading, a text and a link. */
export const Playground: Story = {};

/** The `media` slot takes a visual of your own instead of the icon tile. The `heading` slot takes inline markup. */
export const WithMedia: Story = {
  name: "With media",
  parameters: { width: "sm" },
  render: () => html`<bk-feature>
    <div slot="media" class="demo-placeholder small demo-fw-xs">Picture</div>
    <span slot="heading">Works <em>offline</em></span>
    The app keeps your changes on the device and sends them when the network is back.
  </bk-feature>`,
};

/** Features stacked in a column, beside a text or in a narrow side area. Each feature after the first one adds `--bk-feature-spacing` above it. */
export const Stacked: Story = {
  parameters: { width: "sm" },
  render: () => html`<bk-stack>
    <bk-feature icon="lock" heading="Private by default">Only the people you invite can open a project.</bk-feature>
    <bk-feature icon="group" heading="Made for teams">Roles decide who can view, comment and edit.</bk-feature>
    <bk-feature icon="cloud-done" heading="Always saved">Each change is a revision that you can restore.</bk-feature>
  </bk-stack>`,
};

/**
 * Points in an order are a list: `role="list"` on the grid, `role="listitem"` on each feature. A screen reader reads
 * "list, 3 items" and the position of each point. The visible number is decoration (`aria-hidden="true"`).
 */
export const Numbered: Story = {
  parameters: { width: "2xl" },
  render: () => html`<bk-grid role="list" fit min="14rem">
    ${[
      ["Three documents", "Finance needs the shipment, the invoice and the proof of delivery."],
      ["Three teams", "Each document comes from another team, and each team has its own tool."],
      ["Many weeks", "A payment waits until the last document arrives and someone checks it."],
    ].map(([heading, text], i) => html`<bk-feature role="listitem" heading=${heading}>
      <bk-text slot="media" variant="h2" muted aria-hidden="true">${String(i + 1).padStart(2, "0")}</bk-text>${text}
    </bk-feature>`)}
  </bk-grid>`,
};

/** A row of three in a `<bk-grid>`. The row wraps on a narrow screen. All tiles stay neutral. */
export const InARow: Story = {
  name: "In a row",
  parameters: { width: "2xl" },
  render: () => html`<bk-grid min="220px">
    <bk-feature icon="bolt" heading="Fast by default">
      Pages load in under a second, also on a slow mobile network.
      <bk-link slot="actions" href="#">Learn more <bk-icon name="arrow-forward" size="sm"></bk-icon></bk-link>
    </bk-feature>
    <bk-feature icon="lock" heading="Private by default">
      Only the people you invite can open a project. You decide what each person can do.
      <bk-link slot="actions" href="#">Learn more <bk-icon name="arrow-forward" size="sm"></bk-icon></bk-link>
    </bk-feature>
    <bk-feature icon="devices" heading="On every device">
      The same workspace on a phone, a tablet and a desktop computer.
      <bk-link slot="actions" href="#">Learn more <bk-icon name="arrow-forward" size="sm"></bk-icon></bk-link>
    </bk-feature>
  </bk-grid>`,
};

/** German content: the feature has no built-in text. */
export const Localized: Story = {
  parameters: { width: "xs" },
  render: () => html`<div lang="de">
    <bk-feature icon="verified" heading="Geprüfte Qualität">
      Jede Vorlage geht vor der Veröffentlichung durch eine Prüfung.
      <bk-link slot="actions" href="#">Mehr erfahren <bk-icon name="arrow-forward" size="sm"></bk-icon></bk-link>
    </bk-feature>
  </div>`,
};
