import type { Meta, StoryObj } from "@storybook/web-components-vite";
import { html, nothing } from "lit";
import "./bk-timeline.js";
import "./bk-timeline-item.js";
import "./bk-avatar.js";
import "./bk-button.js";
import "./bk-card.js";
import "./bk-chip.js";
import "./bk-cluster.js";
import "./bk-icon.js";
import "./bk-icon-tile.js";
import "./bk-time-relative.js";
import "./bk-text.js";
import "./bk-code.js";
import "./bk-link.js";
import "./bk-message-tool.js";
import "./bk-stack.js";

type Args = { tone: string; current: boolean; heading: string; description: string; time: string; label?: string };

const tones = ["neutral", "accent", "info", "success", "warning", "danger", "attention"];
const ago = (min: number) => new Date(Date.now() - min * 60_000).toISOString();

const meta = {
  title: "Display/Timeline",
  component: "bk-timeline",
  subcomponents: { BkTimelineItem: "bk-timeline-item" },
  parameters: { width: "md" },
  args: { tone: "success", current: true, heading: "Revision 3 published", description: "Ada Lindholm · 4 files, 1.2 MB", time: "2026-11-14T09:30" },
  argTypes: {
   
    tone: { control: "inline-radio", options: tones, description: "First item: colour of the dot." },
    current: { description: "First item: it is live now." },
    heading: { description: "First item: title." },
    description: { description: "First item: secondary line." },
    time: { description: "First item: ISO date or date-time." },
    label: { control: false },
  },
  render: (a) => html`<bk-timeline label="History">
    <bk-timeline-item tone=${a.tone} ?current=${a.current} heading=${a.heading} description=${a.description} time=${a.time}></bk-timeline-item>
    <bk-timeline-item heading="Revision 2" description="Grace Holt · fixed typos" time="2026-11-12T16:05"></bk-timeline-item>
    <bk-timeline-item heading="Revision 1" description="Alan Tran · first draft" time="2026-11-10"></bk-timeline-item>
  </bk-timeline>`,
} satisfies Meta<Args>;
export default meta;
type Story = StoryObj<Args>;

export const Playground: Story = {};

/** `tone` colours the dot; `current` adds a halo (and makes a neutral dot the accent). */
export const Tones: Story = {
  render: () => html`<bk-timeline label="Tones">
    ${tones.map((t) => html`<bk-timeline-item tone=${t} heading=${t}></bk-timeline-item>`)}
    <bk-timeline-item current heading="current"></bk-timeline-item>
  </bk-timeline>`,
};

/** Activity of a workspace: avatars in `marker`, a relative time in `end`. */
export const Activity: Story = {
  render: () => html`<bk-timeline label="Recent activity">
    ${[["Ada Lindholm", "commented on", "Q3 report", 3], ["Grace Holt", "published", "Roadmap 2027", 42], ["Alan Tran", "shared", "Pricing concept", 180]].map(([who, what, target, min]) =>
      html`<bk-timeline-item description=${`${what} ${target}`}>
        <bk-avatar slot="marker" name=${who} size="xs" decorative></bk-avatar>
        <span slot="heading">${who}</span>
        <bk-time-relative slot="end" datetime=${ago(min as number)}></bk-time-relative>
      </bk-timeline-item>`)}
  </bk-timeline>`,
};

/** An activity feed in a card, an icon as the marker, the time at the end, titles on one line. */
export const Compact: Story = {
  parameters: { width: "sm" },
  render: () => html`<bk-timeline label="Recent activity">
    ${[["person", "Fix the flaky test", "11:55"], ["terminal", "npm test -- --run src/api.test.ts --reporter verbose", "11:56"],
      ["edit", "Edited src/api.test.ts", "11:57"], ["chat-bubble", "The test passes now.", "11:58"]].map(([icon, text, t]) =>
      html`<bk-timeline-item>
        <bk-icon slot="marker" name=${icon}></bk-icon>
        <bk-text slot="heading" variant="inherit" overflow="ellipsis">${text}</bk-text>
        <span slot="end">${t}</span>
      </bk-timeline-item>`)}
  </bk-timeline>`,
};

/**
 * A card per event: an item without `heading`, `description` and `time` puts its content (a
 * `bk-card`) beside the marker, at the top of the marker. The card of the `current` item takes the
 * tone colour as its border (--bk-timeline-card-border). Numbered icon tiles are the markers here;
 * the marker column takes their size.
 */
export const Revisions: Story = {
  parameters: { width: "lg" },
  render: () => html`<bk-timeline label="Revisions" style="--bk-timeline-marker-size: var(--bk-control-sm)">
    ${[{ n: 3, msg: "Final layout", who: "Ada Lindholm", live: true, min: 25 }, { n: 2, msg: "Fixed typos", who: "Grace Holt", live: false, min: 1500 }, { n: 1, msg: "First draft", who: "Alan Tran", live: false, min: 4400 }].map((r) =>
      html`<bk-timeline-item ?current=${r.live} tone=${r.live ? "success" : "neutral"}>
        <bk-icon-tile slot="marker" size="sm" tone=${r.live ? "success" : "neutral"} variant=${r.live ? "solid" : "soft"} style="--bk-icon-tile-radius: var(--bk-radius-full)">${r.n}</bk-icon-tile>
        <bk-card>
          <bk-cluster slot="header"><bk-text strong>${r.msg}</bk-text>${r.live ? html`<bk-chip size="sm" tone="success" dot>Live</bk-chip>` : nothing}</bk-cluster>
          <bk-text variant="small" muted>${r.who} · <bk-time-relative datetime=${ago(r.min)}></bk-time-relative></bk-text>
          <bk-button slot="footer" size="sm" variant="ghost" icon="visibility">View</bk-button>
          ${r.live ? nothing : html`<bk-button slot="footer" size="sm" variant="ghost" icon="refresh">Restore</bk-button>`}
        </bk-card>
      </bk-timeline-item>`)}
  </bk-timeline>`,
};

/** Rich items: chips in the title, the time in `end`, content below the title. */
export const RichItems: Story = {
  name: "Rich items",
  parameters: { width: "lg" },
  render: () => html`<bk-timeline label="Deployments">
    <bk-timeline-item tone="success" current>
      <bk-cluster slot="heading">Deploy 42<bk-chip size="sm" tone="success" dot>Live</bk-chip></bk-cluster>
      <bk-time-relative slot="end" datetime=${ago(12)}></bk-time-relative>
      <span slot="description">Ada Lindholm</span>
      <bk-cluster><bk-button size="sm" variant="ghost" icon="visibility">Logs</bk-button></bk-cluster>
    </bk-timeline-item>
    <bk-timeline-item heading="Deploy 41" description="Grace Holt" time=${ago(2000)}>
      <bk-cluster><bk-button size="sm" variant="ghost" icon="refresh">Roll back</bk-button></bk-cluster>
    </bk-timeline-item>
  </bk-timeline>`,
};

/**
 * Several blocks below the title go into one `bk-stack`: a tool call, an error and a link get the same space. Each
 * time stays at the end of the line of its title, also beside a long title. In a narrow timeline each time goes under
 * its title.
 */
export const BlocksBelowTheTitle: Story = {
  name: "Blocks below the title",
  render: () => html`<bk-timeline label="Calls in order">
    <bk-timeline-item tone="danger" heading="search_records_by_owner_and_state" description="152 ms · 0.1 KB · error" time="2026-11-12T08:21">
      <bk-stack>
        <bk-message-tool name="search_records_by_owner_and_state" state="error" size="sm">
          <bk-code slot="input" language="json">{ "owner": "Alex Rivera" }</bk-code>
        </bk-message-tool>
        <bk-text tone="danger">The tool is not available.</bk-text>
        <bk-link href="#">Request and answer</bk-link>
      </bk-stack>
    </bk-timeline-item>
    <bk-timeline-item tone="success" heading="list_tools" description="155 ms · 232.1 KB" time="2026-11-12T08:21">
      <bk-link href="#">Request and answer</bk-link>
    </bk-timeline-item>
    <bk-timeline-item tone="success" heading="read_resource" description="210 ms · 19.6 KB" time="2026-11-12T08:22">
      <bk-stack>
        <bk-message-tool name="read_resource" state="done" size="sm">
          <bk-code slot="input" language="json">{ "uri": "docs://guide" }</bk-code>
        </bk-message-tool>
        <bk-link href="#">Request and answer</bk-link>
      </bk-stack>
    </bk-timeline-item>
  </bk-timeline>`,
};

/** Dates without a time show the day only; the format follows the page locale. */
export const Dates: Story = {
  render: () => html`<bk-timeline label="Order">
    <bk-timeline-item tone="success" current heading="Delivered" time="2026-11-14"></bk-timeline-item>
    <bk-timeline-item heading="Shipped" description="DHL 00340434161094042557" time="2026-11-12"></bk-timeline-item>
    <bk-timeline-item heading="Ordered" time="2026-11-11"></bk-timeline-item>
  </bk-timeline>`,
};

/** `time-zone` writes a date-time in an IANA zone, with its name: the same moment in two zones. */
export const TimeZones: Story = {
  name: "Time zones",
  render: () => html`<bk-timeline label="Release">
    <bk-timeline-item tone="success" heading="Deployed in Berlin" time="2026-11-12T09:30:00Z" time-zone="Europe/Berlin"></bk-timeline-item>
    <bk-timeline-item heading="Seen in New York" time="2026-11-12T09:30:00Z" time-zone="America/New_York"></bk-timeline-item>
    <bk-timeline-item heading="Ordered" time="2026-11-11"></bk-timeline-item>
  </bk-timeline>`,
};

/** In a container: the card gives the frame. */
export const InACard: Story = {
  name: "In a card",
  render: () => html`<bk-card heading="History">
    <bk-timeline label="History">
      <bk-timeline-item tone="accent" current heading="Invoice paid" time=${ago(30)}></bk-timeline-item>
      <bk-timeline-item heading="Reminder sent" time=${ago(4000)}></bk-timeline-item>
      <bk-timeline-item heading="Invoice created" time=${ago(12000)}></bk-timeline-item>
    </bk-timeline>
  </bk-card>`,
};
