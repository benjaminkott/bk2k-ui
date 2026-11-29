import type { Meta, StoryObj } from "@storybook/web-components-vite";
import { LitElement, css, html } from "lit";
import "./bk-app-state.js";
import "./bk-bar.js";
import "./bk-button.js";
import "./bk-panel.js";
import "./bk-split.js";
import "./bk-stack.js";
import "./bk-surface.js";
import "./bk-tabs.js";
import "./bk-tabs-item.js";
import "./bk-tabs-panel.js";
import type { BkAppState } from "./bk-app-state.js";

/** The entries the components of this story keep in the app. */
const ENTRIES = ["tabs:view", "split:files", "panel:details"];

/** Story-only: the entries of the closest bk-app-state, live (its `change` event); unset ones show the markup default. */
class DemoStateView extends LitElement {
  static styles = css`
    dl { display: grid; grid-template-columns: max-content 1fr; gap: var(--bk-space-1) var(--bk-space-4); margin: 0; font: var(--bk-text-sm) / 1.6 var(--bk-font-mono); }
    dt { color: var(--bk-text-muted); }
    dd { margin: 0; color: var(--bk-text); }
    .unset { color: var(--bk-text-muted); font-family: var(--bk-font); }
  `;
  private app: BkAppState | null = null;
  private onChange = () => this.requestUpdate();
  connectedCallback() {
    super.connectedCallback();
    this.app = this.closest("bk-app-state");
    this.app?.addEventListener("change", this.onChange);
  }
  disconnectedCallback() {
    super.disconnectedCallback();
    this.app?.removeEventListener("change", this.onChange);
  }
  render() {
    return html`<dl>${ENTRIES.map((key) => {
      const value = this.app?.state.get(key);
      return html`<dt>${key}</dt><dd>${value === undefined ? html`<span class="unset">not stored: the markup default</span>` : JSON.stringify(value)}</dd>`;
    })}</dl>`;
  }
}
if (!customElements.get("demo-state-view")) customElements.define("demo-state-view", DemoStateView);

const styles = html`<style>
  .app-demo .stage { height: 160px; }
  .app-demo .stage bk-split { height: 100%; }
  .app-demo .pane { padding: var(--bk-space-4); color: var(--bk-text); font-size: var(--bk-text-sm); }
  .app-demo demo-share { display: block; font-size: var(--bk-text-xl); font-weight: var(--bk-weight-semibold); font-variant-numeric: tabular-nums; }
</style>`;

/** Story-only: the share of the split its pane takes, measured, so restored and app-set sizes show too. */
class DemoShare extends HTMLElement {
  private sizer = new ResizeObserver(() => this.paint());
  connectedCallback() {
    const pane = this.closest(".pane");
    if (pane?.parentElement) [pane, pane.parentElement].forEach((el) => this.sizer.observe(el));
  }
  disconnectedCallback() {
    this.sizer.disconnect();
  }
  private paint() {
    const pane = this.closest(".pane");
    const total = pane?.parentElement?.getBoundingClientRect().width ?? 0;
    this.textContent = total ? `${Math.round((pane!.getBoundingClientRect().width / total) * 100)}%` : "";
  }
}
if (!customElements.get("demo-share")) customElements.define("demo-share", DemoShare);

const app = (e: Event) => (e.target as HTMLElement).closest("bk-app-state")!;

const meta = {
  title: "Page/App State",
  component: "bk-app-state",
  render: () => html`${styles}<bk-app-state storage-key="bk-storybook-app" class="app-demo">
    <bk-stack>
      <bk-tabs persist-key="view">
        <bk-tabs-item value="files">Files</bk-tabs-item>
        <bk-tabs-item value="history">History</bk-tabs-item>
        <bk-tabs-panel value="files">
          <bk-surface class="stage" layer="sunken" bordered padding="0">
            <bk-split persist-key="files" sizes="30 70">
              <div class="pane" tabindex="0" role="region" aria-label="Folders"><demo-share></demo-share>Drag the divider (or focus it and use the arrow keys)</div>
              <div class="pane" tabindex="0" role="region" aria-label="Files"><demo-share></demo-share></div>
            </bk-split>
          </bk-surface>
        </bk-tabs-panel>
        <bk-tabs-panel value="history"><p>Choose a tab and reload: it comes back.</p></bk-tabs-panel>
      </bk-tabs>
      <bk-panel heading="Details" persist-key="details" collapsible>Collapse me, then reload.</bk-panel>
      <bk-bar>
        <strong>Write from the app</strong>
        <bk-button slot="end" size="sm" @click=${(e: Event) => app(e).state.set("tabs:view", app(e).state.get("tabs:view") === "history" ? "files" : "history")}>Switch tab</bk-button>
        <bk-button slot="end" size="sm" @click=${(e: Event) => app(e).state.set("split:files", [0.7, 0.3])}>Split 70/30</bk-button>
        <bk-button slot="end" size="sm" @click=${(e: Event) => app(e).state.update<boolean>("panel:details", (v) => !v)}>Toggle the panel</bk-button>
        <bk-button slot="end" size="sm" variant="ghost" @click=${(e: Event) => app(e).reset()}>Reset</bk-button>
      </bk-bar>
      <demo-state-view></demo-state-view>
    </bk-stack>
  </bk-app-state>`,
} satisfies Meta;
export default meta;
type Story = StoryObj;

/**
 * The tabs, the split and the panel keep their state in the app, each under its `persist-key`
 * (stored as `bk:bk-storybook-app:<entry>`). Change them by hand or with the buttons, which write
 * the entries from outside, and reload: everything comes back. Reset removes the entries and every
 * component returns to its markup state.
 */
export const Playground: Story = {};
