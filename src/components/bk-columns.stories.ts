import type { Meta, StoryObj } from "@storybook/web-components-vite";
import { html } from "lit";
import { ifDefined } from "lit/directives/if-defined.js";
import "./bk-button.js";
import "./bk-card.js";
import "./bk-columns.js";
import "./bk-input-text.js";
import "./bk-input-number.js";
import "./bk-page-header.js";
import "./bk-panel.js";
import "./bk-select.js";

type Args = { startWidth?: string; endWidth?: string; splitAbove: number; stackAbove: number; scrollKey?: string; frameWidth: string };

/** A fixed-height frame standing in for the app shell's workspace area. */
const css = html`<style>
  .columns-frame { inline-size: var(--demo-frame-width, 100%); height: min(100vh, 640px); box-sizing: border-box; margin-inline: auto; background: var(--bk-bg); overflow: auto; }
  .columns-frame .form { display: grid; gap: var(--bk-space-4); }
  .columns-frame .head { display: grid; gap: var(--bk-space-2); }
  .columns-frame h2 { margin: 0; font-size: var(--bk-text-md); font-weight: var(--bk-weight-semibold); color: var(--bk-text); }
  .columns-frame .muted { margin: 0; color: var(--bk-text-muted); font-size: var(--bk-text-sm); line-height: var(--bk-leading); }
  .columns-frame .grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(180px, 1fr)); gap: var(--bk-space-4); }
  .columns-frame .thumb { aspect-ratio: 4 / 3; border-radius: var(--bk-radius-md); background: var(--bk-surface-2); margin-bottom: var(--bk-space-2); }
  .columns-frame dl { display: grid; grid-template-columns: auto 1fr; gap: var(--bk-space-2) var(--bk-space-4); margin: 0; font-size: var(--bk-text-sm); }
  .columns-frame h2.first { margin-block-end: var(--bk-space-4); }
  .columns-frame h2.next { margin: var(--bk-space-6) 0 var(--bk-space-3); }
  .columns-frame dt { color: var(--bk-text-muted); }
  .columns-frame dd { margin: 0; color: var(--bk-text); }
  .columns-frame .log { display: grid; gap: var(--bk-space-2); margin: 0; padding: 0; list-style: none; font-size: var(--bk-text-sm); color: var(--bk-text-muted); }
</style>`;

const form = html`<div class="form" slot="start">
  <bk-page-header heading="Generate" description="Describe the image and pick a model." level="2"></bk-page-header>
  <bk-input-text label="Prompt" multiline rows="5" value="A quiet harbour at dawn, soft fog, film grain"></bk-input-text>
  <bk-select label="Model" value="flux"><option value="flux">Flux 2</option><option value="sdxl">SDXL</option></bk-select>
  <bk-select label="Aspect ratio" value="43"><option value="11">1:1</option><option value="43">4:3</option><option value="169">16:9</option></bk-select>
  <bk-input-number label="Seed" min="0" value="42"></bk-input-number>
  <bk-input-text label="Negative prompt" multiline rows="3"></bk-input-text>
  <bk-button variant="solid" tone="accent" block>Generate</bk-button>
</div>`;

const results = (n = 18) => html`<div class="head"><h2>Results</h2>
<p class="muted">Every column scrolls on its own; the page itself does not.</p></div>
<div class="grid">${Array.from({ length: n }, (_, i) => html`<bk-card padding="sm"><div class="thumb"></div>Render #${i + 1}</bk-card>`)}</div>`;

const details = html`<div slot="end">
  <h2 class="first">Details</h2>
  <dl>
    <dt>Model</dt><dd>Flux 2</dd><dt>Size</dt><dd>1536 × 1152</dd><dt>Seed</dt><dd>42</dd><dt>Steps</dt><dd>28</dd>
  </dl>
  <h2 class="next">Queue</h2>
  <ul class="log">${Array.from({ length: 24 }, (_, i) => html`<li>Job ${240 - i} · done</li>`)}</ul>
</div>`;

const meta = {
  title: "Layout/Columns",
  component: "bk-columns",
  args: { splitAbove: 1024, stackAbove: 768, frameWidth: "100%" },
  argTypes: {
    startWidth: { control: "text" },
    endWidth: { control: "text" },
    scrollKey: { control: "text" },
    frameWidth: { control: "text", description: "Width of the demo frame (try 900px or 600px)." },
  },
  parameters: { layout: "fullscreen", docs: { story: { inline: true, height: "560px" } } },
  render: (a) => html`${css}<div class="columns-frame" style="--demo-frame-width: ${a.frameWidth}">
    <bk-columns start-width=${ifDefined(a.startWidth || undefined)} end-width=${ifDefined(a.endWidth || undefined)}
        split-above=${a.splitAbove} stack-above=${a.stackAbove} scroll-key=${ifDefined(a.scrollKey || undefined)}>
      ${form}${results()}${details}
    </bk-columns>
  </div>`,
} satisfies Meta<Args>;
export default meta;
type Story = StoryObj<Args>;

export const Playground: Story = {};

export const WithPanels: Story = {
  name: "With panels (collapsible start)",
  parameters: { docs: { description: { story: "A <bk-panel> as a side column fills it edge to edge and scrolls its own body; collapsed, it becomes a strip and the column follows." } } },
  render: () => html`${css}<div class="columns-frame">
    <bk-columns start-width="320" end-width="300">
      <bk-panel slot="start" heading="Filters" description="3 active" collapsible density="compact">
        <div class="form">
          <bk-input-text label="Search" icon="search" size="sm"></bk-input-text>
          <bk-select label="Model" size="sm" value="all"><option value="all">All models</option><option value="flux">Flux 2</option></bk-select>
          <bk-select label="Sort" size="sm" value="new"><option value="new">Newest first</option><option value="old">Oldest first</option></bk-select>
        </div>
        <bk-button slot="footer" size="sm" variant="ghost">Reset filters</bk-button>
      </bk-panel>
      ${results(24)}
      <bk-panel slot="end" heading="Details" description="Render #4" collapsible side="end" density="compact">
        <dl><dt>Model</dt><dd>Flux 2</dd><dt>Size</dt><dd>1536 × 1152</dd><dt>Seed</dt><dd>42</dd></dl>
      </bk-panel>
    </bk-columns>
  </div>`,
};

export const Stacked: Story = {
  name: "Stacked (one scroll area)",
  args: { frameWidth: "900px" },
};

export const Flow: Story = {
  name: "Flow (narrow, document scrolls)",
  args: { frameWidth: "600px" },
};

export const ScrollRestore: Story = {
  name: "Scroll positions per key",
  parameters: { docs: { description: { story: "Scroll the columns, switch the key and come back: each key restores its own positions (sessionStorage)." } } },
  render: () => {
    const set = (key: string) => (e: Event) => {
      const cols = (e.currentTarget as HTMLElement).closest(".columns-frame")!.querySelector("bk-columns")!;
      cols.scrollKey = key;
    };
    return html`${css}<div class="columns-frame">
      <bk-columns scroll-key="a">
        <div slot="start" class="form">
          <h2>History entries</h2>
          <bk-button @click=${set("a")}>Entry A</bk-button>
          <bk-button @click=${set("b")}>Entry B</bk-button>
          <p class="muted">${Array.from({ length: 40 }, () => "Scroll this column too. ").join("")}</p>
        </div>
        ${results(30)}
      </bk-columns>
    </div>`;
  },
};
