import type { Meta, StoryObj } from "@storybook/web-components-vite";
import { html } from "lit";
import { ifDefined } from "lit/directives/if-defined.js";
import "./bk-button.js";
import "./bk-card.js";
import "./bk-chip.js";
import "./bk-cluster.js";
import "./bk-nav.js";
import "./bk-split.js";
import "./bk-stack.js";
import "./bk-surface.js";

type Args = { orientation: string; sizes: string; stackBelow?: number; floatBelow?: number; persistKey?: string };

/** A container (bk-surface) for the split to fill; panes get padding and scroll. */
const css = html`<style>
  .split-frame { height: 360px; overflow: hidden; }
  .split-frame.tall { height: 420px; }
  .split-frame.short { height: 120px; }
  .split-frame.auto { height: auto; }
  .split-demo { height: 100%; }
  .split-demo .pane { padding: var(--bk-space-4); }
  .split-demo .muted { color: var(--bk-text-muted); margin: 0; font-size: var(--bk-text-sm); }
  .split-demo h3 { margin: 0 0 var(--bk-space-2); font-size: var(--bk-text-md); font-weight: var(--bk-weight-semibold); color: var(--bk-text); }
  .split-demo .side { background: var(--bk-surface-2); padding: var(--bk-space-2); }
  .split-demo .side.cards { padding: var(--bk-space-flow); }
  .split-demo .code { margin: 0; padding: var(--bk-space-4); font: var(--bk-text-sm)/1.7 var(--bk-font-mono); color: var(--bk-text); white-space: pre; }
  .split-demo .code .ln { color: var(--bk-text-muted); display: inline-block; width: 2.5ch; margin-inline-end: var(--bk-space-3); text-align: end; user-select: none; }
  .split-demo .term { margin: 0; padding: var(--bk-space-3) var(--bk-space-4); font: var(--bk-text-sm)/1.6 var(--bk-font-mono); color: var(--bk-text-muted); white-space: pre-wrap; background: var(--bk-surface-2); }
  .split-demo .term b { color: var(--bk-success-text); font-weight: var(--bk-weight-medium); }
</style>`;

const code = `import { html } from "lit";
import "@bk2k/ui/bk-split.js";

export const layout = html\`
  <bk-split sizes="20 80" persist-key="ide">
    <aside data-min="180" data-collapsible>…</aside>
    <main>…</main>
  </bk-split>\`;

// Sizes come back in every change event:
split.addEventListener("change", (e) => {
  console.log(e.detail.sizes); // [0.2, 0.8]
});`;
const codeBlock = html`<pre class="code">${code.split("\n").map((line, i) => html`<span class="ln">${i + 1}</span>${line}\n`)}</pre>`;

const term = html`<pre class="term">$ npm run test
<b>✓</b> src/components/bk-split.test.ts (14 tests) 412ms
<b>✓</b> src/components/bk-tabs.test.ts (13 tests) 287ms

 Test Files  2 passed (2)
      Tests  27 passed (27)
$ <span aria-hidden="true">▍</span></pre>`;

const nav = html`<bk-nav label="Files">
  <bk-nav-item href="#" icon="folder" current>src</bk-nav-item>
  <bk-nav-item href="#" icon="description">index.ts</bk-nav-item>
  <bk-nav-item href="#" icon="description">tokens.ts</bk-nav-item>
  <bk-nav-item href="#" icon="description">i18n.ts</bk-nav-item>
  <bk-nav-item href="#" icon="settings">package.json</bk-nav-item>
</bk-nav>`;

const card = (title: string, text: string, chip?: string) => html`<bk-card>
  <strong slot="header">${title}</strong>${chip ? html`<bk-chip slot="actions" size="sm" tone="accent">${chip}</bk-chip>` : ""}
  ${text}
</bk-card>`;

const meta = {
  title: "Layout/Split",
  component: "bk-split",
  args: { orientation: "horizontal", sizes: "22 48 30" },
  argTypes: {
    orientation: { control: "inline-radio", options: ["horizontal", "vertical"] },
    sizes: { control: "text" },
    stackBelow: { control: "number" },
    persistKey: { control: "text" },
    floatBelow: { control: false },
  },
  parameters: { docs: { story: { height: "420px" } } },
  render: (a) => html`${css}<bk-surface class="split-frame" padding="0"><bk-split class="split-demo" orientation=${a.orientation} sizes=${a.sizes}
      stack-below=${ifDefined(a.stackBelow || undefined)} persist-key=${ifDefined(a.persistKey || undefined)}>
    <div class="side" data-min="160">${nav}</div>
    <div class="pane" data-min="25%">
      <h3>Release notes</h3>
      <p class="muted">Drag a divider, or focus it with Tab and use the arrow keys (Shift for bigger steps).
        Home and End jump to the limits; a double-click resets the layout.</p>
    </div>
    <div class="pane" data-min="160">
      <bk-stack>${card("Preview", "Rendered output of the open file.", "Live")}${card("Outline", "3 exports, 1 class.")}</bk-stack>
    </div>
  </bk-split></bk-surface>`,
} satisfies Meta<Args>;
export default meta;
type Story = StoryObj<Args>;

/** Shows or hides the side pane of the split next to the button. */
const toggleSide = (e: Event) => {
  const split = (e.currentTarget as HTMLElement).closest("bk-stack")?.querySelector("bk-split");
  const side = split?.lastElementChild;
  if (split && side) (e.currentTarget as HTMLElement & { pressed: boolean }).pressed = split.toggle(side);
};
/** Keeps the button in step when the pane closes or opens by itself (it starts closed while it floats). */
const syncSide = (e: Event) => {
  const split = e.currentTarget as HTMLElement;
  const button = split.closest("bk-stack")?.querySelector<HTMLElement & { pressed: boolean }>("bk-button");
  if (button) button.pressed = !split.lastElementChild?.hasAttribute("data-collapsed");
};
const sidePane = () => html`<bk-stack>
  <bk-cluster><bk-button size="sm" icon="sidebar-collapse" pressed @click=${toggleSide}>Details</bk-button></bk-cluster>
  <bk-surface class="split-frame" padding="0"><bk-split class="split-demo" sizes="65 35" float-below="560" @resize=${syncSide}>
    <div class="pane" data-min="240">
      <h3>Conversation</h3>
      <p class="muted">The details are a collapsible pane at the end. The button calls <code>toggle()</code>.</p>
    </div>
    <div class="side cards" data-min="200" data-collapsible aria-label="Details"><bk-stack>${card("Environment", "WSL · Ubuntu 24.04")}${card("Context", "52 % used")}</bk-stack></div>
  </bk-split></bk-surface>
</bk-stack>`;

const keptPane = () => html`<bk-stack>
  <bk-cluster><bk-button size="sm" icon="sidebar-collapse" pressed @click=${toggleSide}>Details</bk-button></bk-cluster>
  <bk-surface class="split-frame" padding="0"><bk-split class="split-demo" sizes="70 30" float-below="560" @resize=${syncSide} @change=${syncSide}>
    <div class="pane" data-min="240">
      <h3>Conversation</h3>
      <p class="muted">The details keep their width in px while the split resizes (<code>data-keep-size</code>), up to <code>data-max="360"</code>. Closed, they leave no divider (<code>data-collapsible="toggle"</code>). Floating, Escape or a press here closes them.</p>
    </div>
    <div class="side cards" data-min="200" data-max="360" data-keep-size data-collapsible="toggle" aria-label="Details"><bk-stack>${card("Environment", "WSL · Ubuntu 24.04")}${card("Context", "52 % used")}</bk-stack></div>
  </bk-split></bk-surface>
</bk-stack>`;

/** Drag a divider, or click it (no drag): a menu offers 25 %, 50 %, 75 % and Reset size. */
export const Playground: Story = {};

export const Vertical: Story = {
  args: { orientation: "vertical", sizes: "65 35" },
  render: () => html`${css}<bk-surface class="split-frame" padding="0"><bk-split class="split-demo" orientation="vertical" sizes="65 35">
    <div data-min="120" tabindex="0" role="region" aria-label="Editor">${codeBlock}</div>
    <div data-min="80" tabindex="0" role="region" aria-label="Terminal">${term}</div>
  </bk-split></bk-surface>`,
};

export const Nested: Story = {
  name: "Nested (sidebar | editor / terminal)",
  render: () => html`${css}<bk-surface class="split-frame tall" padding="0"><bk-split class="split-demo" sizes="22 78">
    <div class="side" data-min="160" data-collapsible>${nav}</div>
    <bk-split orientation="vertical" sizes="68 32" data-min="300">
      <div data-min="100" tabindex="0" role="region" aria-label="Editor">${codeBlock}</div>
      <div data-min="60" data-collapsible tabindex="0" role="region" aria-label="Terminal">${term}</div>
    </bk-split>
  </bk-split></bk-surface>`,
};

export const CollapsibleSidebar: Story = {
  name: "Collapsible sidebar",
  parameters: {
    docs: { description: { story: "The sidebar has `data-min=\"200\" data-collapsible`: drag it below 100px and it snaps shut. Enter or a double-click on the divider brings it back." } },
  },
  render: () => html`${css}<bk-surface class="split-frame" padding="0"><bk-split class="split-demo" sizes="24 76">
    <div class="side" data-min="200" data-collapsible>${nav}</div>
    <div class="pane" data-min="40%">
      <h3>Inbox</h3>
      <p class="muted">Focus the divider and press Enter to collapse or restore the sidebar.</p>
    </div>
  </bk-split></bk-surface>`,
};

export const Stacked: Story = {
  name: "Stacked on narrow width",
  parameters: {
    docs: { description: { story: "`stack-below=\"560\"`: in a container narrower than 560px the panes stack without dividers. This one is 420px wide." } },
  },
  render: () => html`${css}<div class="demo-w-md">
    <bk-surface class="split-frame auto" padding="0"><bk-split class="split-demo" sizes="30 70" stack-below="560">
      <div class="side">${nav}</div>
      <div class="pane"><bk-stack>${card("Preview", "Rendered output of the open file.", "Live")}${card("Outline", "3 exports, 1 class.")}</bk-stack></div>
    </bk-split></bk-surface>
  </div>`,
};

/** `show="list|detail"` with `stack-below`: a compact width shows one pane at a time, the detail has a Back button. This one is 420px wide. */
export const OnePaneAtATime: Story = {
  name: "One pane at a time",
  render: () => html`${css}<div class="demo-w-md">
    <bk-surface class="split-frame auto" padding="0"><bk-split class="split-demo" sizes="30 70" stack-below="560" show="detail">
      <div class="side">${nav}</div>
      <div class="pane"><bk-stack>${card("Preview", "Rendered output of the open file.", "Live")}</bk-stack></div>
    </bk-split></bk-surface>
  </div>`,
};

export const SidePane: Story = {
  name: "Side pane: toggle and float",
  parameters: {
    docs: { description: { story: "A button shows or hides a collapsible pane with `toggle(pane)`. With `float-below=\"560\"` the pane floats over its neighbour in a split narrower than 560px (the lower one, 420px wide), like the aside of an app shell. There it starts closed until the button opens it." } },
  },
  render: () => html`${css}<bk-stack>${sidePane()}<div class="demo-w-md">${sidePane()}</div></bk-stack>`,
};

/** A details column that keeps its px size, has a maximum and opens only from its button; narrow, it floats and closes like an overlay. */
export const KeptSize: Story = {
  name: "Side pane: kept size",
  render: () => html`${css}<bk-stack>${keptPane()}<div class="demo-w-md">${keptPane()}</div></bk-stack>`,
};

export const States: Story = {
  render: () => html`${css}<bk-stack>
    <bk-surface class="split-frame short" padding="0"><bk-split class="split-demo" data-state="hover" data-state-part=".divider" resize-label="Hovered divider {index}">
      <div class="pane">Divider: hover (after a short delay)</div><div class="pane">Right</div>
    </bk-split></bk-surface>
    <bk-surface class="split-frame short" padding="0"><bk-split class="split-demo" data-state="focus" data-state-part=".divider" resize-label="Focused divider {index}">
      <div class="pane">Divider: keyboard focus shows a grip with the ring</div><div class="pane">Right</div>
    </bk-split></bk-surface>
    <bk-surface class="split-frame short" padding="0"><bk-split class="split-demo" resize-label="Pane focus {index}">
      <div class="pane" data-state="focus" tabindex="0" role="region" aria-label="Focused pane">Focused pane: ring inside its edge</div><div class="pane">Right</div>
    </bk-split></bk-surface>
  </bk-stack>`,
};

export const Persisted: Story = {
  parameters: {
    docs: { description: { story: "`persist-key=\"bk-split-demo\"` keeps the sizes in localStorage: resize, then reload the page." } },
  },
  render: () => html`${css}<bk-surface class="split-frame" padding="0"><bk-split class="split-demo" sizes="30 70" persist-key="bk-split-demo"
      @change=${(e: CustomEvent<{ sizes: number[] }>) => {
        const out = (e.currentTarget as HTMLElement).querySelector("output");
        if (out) out.textContent = e.detail.sizes.map((s) => `${Math.round(s * 100)}%`).join(" / ");
      }}>
    <div class="side" data-min="160">${nav}</div>
    <div class="pane">
      <h3>Saved layout</h3>
      <p class="muted">Last change: <output>none yet</output></p>
    </div>
  </bk-split></bk-surface>`,
};
