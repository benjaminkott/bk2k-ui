import type { Meta, StoryObj } from "@storybook/web-components-vite";
import { html } from "lit";
import { ifDefined } from "lit/directives/if-defined.js";
import "./bk-button.js";
import "./bk-bar.js";
import "./bk-card.js";
import "./bk-columns.js";
import "./bk-facts.js";
import "./bk-facts-item.js";
import "./bk-grid.js";
import "./bk-item.js";
import "./bk-item-group.js";
import "./bk-lines.js";
import "./bk-stack.js";
import "./bk-text.js";
import "./bk-input-text.js";
import "./bk-input-number.js";
import "./bk-page-header.js";
import "./bk-pane.js";
import "./bk-panel.js";
import "./bk-select.js";

type Args = { startWidth?: string; endWidth?: string; splitAbove?: string; stackAbove?: string; scrollKey?: string };

const form = html`<bk-stack slot="start">
  <bk-page-header heading="Generate" description="Describe the image and select a model." level="2"></bk-page-header>
  <bk-input-text label="Prompt" multiline rows="5" value="A quiet harbour at dawn, soft fog, film grain"></bk-input-text>
  <bk-select label="Model" value="standard"><option value="standard">Standard</option><option value="detailed">Detailed</option></bk-select>
  <bk-select label="Aspect ratio" value="43"><option value="11">1:1</option><option value="43">4:3</option><option value="169">16:9</option></bk-select>
  <bk-input-number label="Seed" min="0" value="42"></bk-input-number>
  <bk-input-text label="Negative prompt" multiline rows="3"></bk-input-text>
  <bk-button variant="solid" tone="accent" block>Generate</bk-button>
</bk-stack>`;

const results = (n = 18) => html`<bk-stack>
  <bk-lines><h2 class="demo-heading">Results</h2><bk-text muted>Every column scrolls on its own. The page itself does not scroll.</bk-text></bk-lines>
  <bk-grid min="xs">${Array.from({ length: n }, (_, i) => html`<bk-card padding="sm" media-ratio="4/3"><div slot="media" class="demo-placeholder small"></div>Render #${i + 1}</bk-card>`)}</bk-grid>
</bk-stack>`;

const facts = (steps = true) => html`<bk-facts>
  <bk-facts-item label="Model">Standard</bk-facts-item><bk-facts-item label="Size">1536 × 1152</bk-facts-item><bk-facts-item label="Seed">42</bk-facts-item>
  ${steps ? html`<bk-facts-item label="Steps">28</bk-facts-item>` : ""}
</bk-facts>`;

const details = html`<bk-stack slot="end">
  <h2 class="demo-heading">Details</h2>
  ${facts()}
  <bk-item-group heading="Queue" level="2">${Array.from({ length: 24 }, (_, i) => html`<bk-item>Job ${240 - i}<bk-text slot="end" variant="small" muted>Done</bk-text></bk-item>`)}</bk-item-group>
</bk-stack>`;

const meta = {
  title: "Layout/Columns",
  component: "bk-columns",
  argTypes: {
    scrollKey: { control: "text" },
  },
  parameters: { layout: "fullscreen", stage: "full", docs: { story: { inline: true, height: "560px" } } },
  render: (a) => html`<div class="demo-columns-frame">
    <bk-columns start-width=${ifDefined(a.startWidth || undefined)} end-width=${ifDefined(a.endWidth || undefined)}
        split-above=${ifDefined(a.splitAbove || undefined)} stack-above=${ifDefined(a.stackAbove || undefined)} scroll-key=${ifDefined(a.scrollKey || undefined)}>
      ${form}${results()}${details}
    </bk-columns>
  </div>`,
} satisfies Meta<Args>;
export default meta;
type Story = StoryObj<Args>;

/** Three columns that scroll on their own. `split-above` and `stack-above` set the widths where the layout changes. */
export const Playground: Story = {};

/** A `<bk-panel>` as a side column fills it edge to edge and scrolls its own body. Collapsed, it is a strip and the column follows. */
export const WithPanels: Story = {
  name: "With panels",
  render: () => html`<div class="demo-columns-frame">
    <bk-columns start-width="lg" end-width="lg">
      <bk-panel slot="start" heading="Filters" description="3 active" collapsible>
        <bk-stack>
          <bk-input-text label="Search" icon="search" size="sm"></bk-input-text>
          <bk-select label="Model" size="sm" value="all"><option value="all">All models</option><option value="standard">Standard</option></bk-select>
          <bk-select label="Sort" size="sm" value="new"><option value="new">Newest first</option><option value="old">Oldest first</option></bk-select>
        </bk-stack>
        <bk-button slot="footer" size="sm" variant="ghost">Reset filters</bk-button>
      </bk-panel>
      ${results(24)}
      <bk-panel slot="end" heading="Details" description="Render #4" collapsible side="end">
        ${facts(false)}
      </bk-panel>
    </bk-columns>
  </div>`,
};

/** A `<bk-pane>` alone in a column has the height of the column: its header and its footer stay in view, and its body scrolls. */
export const WithAPane: Story = {
  name: "With a pane",
  render: () => html`<div class="demo-columns-frame">
    <bk-columns start-width="lg">
      ${form}
      <bk-pane>
        <bk-page-header slot="header" heading="Choose the best renders" level="2"></bk-page-header>
        ${results(24)}
        <bk-bar slot="footer"><bk-button variant="ghost">Back</bk-button><bk-button slot="end" variant="solid" tone="accent">Go on</bk-button></bk-bar>
      </bk-pane>
    </bk-columns>
  </div>`,
};

/** Between `stack-above` and `split-above` the columns stack in one scroll area. */
export const Stacked: Story = {
  parameters: { stage: "tablet" },
};

/** Below `stack-above` the columns flow one after the other and the document scrolls. */
export const Flow: Story = {
  parameters: { stage: "phone" },
};

/** Scroll the columns, change the key and come back: each `scroll-key` restores its own positions (sessionStorage). */
export const ScrollRestore: Story = {
  name: "Scroll positions for each key",
  render: () => {
    const set = (key: string) => (e: Event) => {
      const cols = (e.currentTarget as HTMLElement).closest(".demo-columns-frame")!.querySelector("bk-columns")!;
      cols.scrollKey = key;
    };
    return html`<div class="demo-columns-frame">
      <bk-columns scroll-key="a">
        <bk-stack slot="start">
          <h2 class="demo-heading">History entries</h2>
          <bk-button @click=${set("a")}>Entry A</bk-button>
          <bk-button @click=${set("b")}>Entry B</bk-button>
          <bk-text muted>${Array.from({ length: 40 }, () => "Scroll this column too. ").join("")}</bk-text>
        </bk-stack>
        ${results(30)}
      </bk-columns>
    </div>`;
  },
};
