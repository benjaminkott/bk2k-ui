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
import "./bk-code.js";
import "./bk-lines.js";

type Args = { orientation: string; sizes: string; stackBelow?: number; floatBelow?: number; persistKey?: string };

/** A container (bk-surface) for the split to fill; panes get padding and scroll. */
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
const codeBlock = html`<bk-code variant="plain" line-numbers>${code}</bk-code>`;

const term = html`<bk-code variant="terminal" verbatim>$ npm run test
✓ src/components/bk-split.test.ts (14 tests) 412ms
✓ src/components/bk-tabs.test.ts (13 tests) 287ms

 Test Files  2 passed (2)
      Tests  27 passed (27)</bk-code>`;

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
  render: (a) => html`<bk-surface class="demo-fill-frame" padding="none"><bk-split orientation=${a.orientation} sizes=${a.sizes}
      stack-below=${ifDefined(a.stackBelow || undefined)} persist-key=${ifDefined(a.persistKey || undefined)}>
    <bk-surface layer="sunken" padding="sm" radius="none" data-min="160">${nav}</bk-surface>
    <bk-lines class="demo-pad" data-min="25%">
      <h3 class="demo-heading">Release notes</h3>
      <p class="demo-note demo-flush">Drag a divider, or focus it with Tab and use the arrow keys (Shift for bigger steps).
        Home and End jump to the limits; a double-click resets the layout.</p>
    </bk-lines>
    <div class="demo-pad" data-min="160">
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
  <bk-surface class="demo-fill-frame" padding="none"><bk-split sizes="65 35" float-below="560" @resize=${syncSide}>
    <bk-lines class="demo-pad" data-min="240">
      <h3 class="demo-heading">Conversation</h3>
      <p class="demo-note demo-flush">The details are a collapsible pane at the end. The button calls <code>toggle()</code>.</p>
    </bk-lines>
    <bk-surface layer="sunken" radius="none" data-min="200" data-collapsible aria-label="Details"><bk-stack>${card("Environment", "WSL · Ubuntu 24.04")}${card("Context", "52 % used")}</bk-stack></bk-surface>
  </bk-split></bk-surface>
</bk-stack>`;

const keptPane = () => html`<bk-stack>
  <bk-cluster><bk-button size="sm" icon="sidebar-collapse" pressed @click=${toggleSide}>Details</bk-button></bk-cluster>
  <bk-surface class="demo-fill-frame" padding="none"><bk-split sizes="70 30" float-below="560" @resize=${syncSide} @change=${syncSide}>
    <bk-lines class="demo-pad" data-min="240">
      <h3 class="demo-heading">Conversation</h3>
      <p class="demo-note demo-flush">The details keep their width in px while the split resizes (<code>data-keep-size</code>), up to <code>data-max="360"</code>. Closed, they leave no divider (<code>data-collapsible="toggle"</code>). Floating, Escape or a press here closes them.</p>
    </bk-lines>
    <bk-surface layer="sunken" radius="none" data-min="200" data-max="360" data-keep-size data-collapsible="toggle" aria-label="Details"><bk-stack>${card("Environment", "WSL · Ubuntu 24.04")}${card("Context", "52 % used")}</bk-stack></bk-surface>
  </bk-split></bk-surface>
</bk-stack>`;

/** Drag a divider, or click it (no drag): a menu offers 25 %, 50 %, 75 % and Reset size. */
export const Playground: Story = {};

/** `orientation="vertical"`: the panes stack, and the divider between them moves up and down. */
export const Vertical: Story = {
  args: { orientation: "vertical", sizes: "65 35" },
  render: () => html`<bk-surface class="demo-fill-frame" padding="none"><bk-split orientation="vertical" sizes="65 35">
    <div class="demo-pad" data-min="120" tabindex="0" role="region" aria-label="Editor">${codeBlock}</div>
    <div data-min="80" tabindex="0" role="region" aria-label="Terminal">${term}</div>
  </bk-split></bk-surface>`,
};

/** A split inside a split: a sidebar beside an editor above a terminal. The sidebar and the terminal can collapse. */
export const Nested: Story = {
  name: "Nested (sidebar | editor / terminal)",
  render: () => html`<bk-surface class="demo-fill-frame tall" padding="none"><bk-split sizes="22 78">
    <bk-surface layer="sunken" padding="sm" radius="none" data-min="160" data-collapsible>${nav}</bk-surface>
    <bk-split orientation="vertical" sizes="68 32" data-min="300">
      <div class="demo-pad" data-min="100" tabindex="0" role="region" aria-label="Editor">${codeBlock}</div>
      <div data-min="60" data-collapsible tabindex="0" role="region" aria-label="Terminal">${term}</div>
    </bk-split>
  </bk-split></bk-surface>`,
};

export const CollapsibleSidebar: Story = {
  name: "Collapsible sidebar",
  parameters: {
    docs: { description: { story: "The sidebar has `data-min=\"200\" data-collapsible`: drag it below 100px and it snaps shut. Enter or a double-click on the divider brings it back." } },
  },
  render: () => html`<bk-surface class="demo-fill-frame" padding="none"><bk-split sizes="24 76">
    <bk-surface layer="sunken" padding="sm" radius="none" data-min="200" data-collapsible>${nav}</bk-surface>
    <bk-lines class="demo-pad" data-min="40%">
      <h3 class="demo-heading">Inbox</h3>
      <p class="demo-note demo-flush">Focus the divider and press Enter to collapse or restore the sidebar.</p>
    </bk-lines>
  </bk-split></bk-surface>`,
};

export const Stacked: Story = {
  name: "Stacked on narrow width",
  parameters: {
    docs: { description: { story: "`stack-below=\"560\"`: in a container narrower than 560px the panes stack without dividers. This one is 420px wide." } },
  },
  render: () => html`<div class="demo-w-md">
    <bk-surface class="demo-clip" padding="none"><bk-split sizes="30 70" stack-below="560">
      <bk-surface layer="sunken" padding="sm" radius="none">${nav}</bk-surface>
      <div class="demo-pad"><bk-stack>${card("Preview", "Rendered output of the open file.", "Live")}${card("Outline", "3 exports, 1 class.")}</bk-stack></div>
    </bk-split></bk-surface>
  </div>`,
};

/** `show="list|detail"` with `stack-below`: a compact width shows one pane at a time, the detail has a Back button. This one is 420px wide. */
export const OnePaneAtATime: Story = {
  name: "One pane at a time",
  render: () => html`<div class="demo-w-md">
    <bk-surface class="demo-clip" padding="none"><bk-split sizes="30 70" stack-below="560" show="detail">
      <bk-surface layer="sunken" padding="sm" radius="none">${nav}</bk-surface>
      <div class="demo-pad"><bk-stack>${card("Preview", "Rendered output of the open file.", "Live")}</bk-stack></div>
    </bk-split></bk-surface>
  </div>`,
};

export const SidePane: Story = {
  name: "Side pane: toggle and float",
  parameters: {
    docs: { description: { story: "A button shows or hides a collapsible pane with `toggle(pane)`. With `float-below=\"560\"` the pane floats over its neighbour in a split narrower than 560px (the lower one, 420px wide), like the aside of an app shell. There it starts closed until the button opens it." } },
  },
  render: () => html`<bk-stack>${sidePane()}<div class="demo-w-md">${sidePane()}</div></bk-stack>`,
};

/** A details column that keeps its px size, has a maximum and opens only from its button; narrow, it floats and closes like an overlay. */
export const KeptSize: Story = {
  name: "Side pane: kept size",
  render: () => html`<bk-stack>${keptPane()}<div class="demo-w-md">${keptPane()}</div></bk-stack>`,
};

/** A divider under the pointer and with keyboard focus, then a pane with keyboard focus. */
export const States: Story = {
  render: () => html`<bk-stack>
    <bk-surface class="demo-fill-frame lower" padding="none"><bk-split data-state="hover" data-state-part=".divider" resize-label="Hovered divider {index}">
      <div class="demo-pad">Divider: hover (after a short delay)</div><div class="demo-pad">The pane at the end</div>
    </bk-split></bk-surface>
    <bk-surface class="demo-fill-frame lower" padding="none"><bk-split data-state="focus" data-state-part=".divider" resize-label="Focused divider {index}">
      <div class="demo-pad">Divider: keyboard focus shows a grip with the ring</div><div class="demo-pad">The pane at the end</div>
    </bk-split></bk-surface>
    <bk-surface class="demo-fill-frame lower" padding="none"><bk-split resize-label="Pane focus {index}">
      <div class="demo-pad" data-state="focus" tabindex="0" role="region" aria-label="Focused pane">Focused pane: ring inside its edge</div><div class="demo-pad">The pane at the end</div>
    </bk-split></bk-surface>
  </bk-stack>`,
};

export const Persisted: Story = {
  parameters: {
    docs: { description: { story: "`persist-key=\"bk-split-demo\"` keeps the sizes in localStorage: resize, then reload the page." } },
  },
  render: () => html`<bk-surface class="demo-fill-frame" padding="none"><bk-split sizes="30 70" persist-key="bk-split-demo"
      @change=${(e: CustomEvent<{ sizes: number[] }>) => {
        const out = (e.currentTarget as HTMLElement).querySelector("output");
        if (out) out.textContent = e.detail.sizes.map((s) => `${Math.round(s * 100)}%`).join(" / ");
      }}>
    <bk-surface layer="sunken" padding="sm" radius="none" data-min="160">${nav}</bk-surface>
    <bk-lines class="demo-pad">
      <h3 class="demo-heading">Saved layout</h3>
      <p class="demo-note demo-flush">Last change: <output>none yet</output></p>
    </bk-lines>
  </bk-split></bk-surface>`,
};
