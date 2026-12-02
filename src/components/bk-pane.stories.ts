import type { Meta, StoryObj } from "@storybook/web-components-vite";
import { html, nothing } from "lit";
import "./bk-bar.js";
import "./bk-button.js";
import "./bk-chip.js";
import "./bk-input-text.js";
import "./bk-page-header.js";
import "./bk-pane.js";
import "./bk-segmented.js";
import "./bk-segmented-item.js";
import "./bk-split.js";
import "./bk-surface.js";
import "./bk-tabs.js";
import "./bk-tabs-item.js";
import "./bk-tabs-panel.js";

type Args = { header: boolean; footer: boolean; label: string };

/** A fixed-height stage for the pane to fill (it takes the height of its container). */
const css = html`<style>
  .pane-frame { height: 360px; max-width: 640px; }
  .pane-frame.tall { height: 480px; max-width: none; }
  .pane-demo h3, .pane-demo h2 { margin: 0; font-size: var(--bk-text-md); font-weight: var(--bk-weight-semibold); color: var(--bk-text); }
  .pane-demo .muted { margin: 0; color: var(--bk-text-muted); font-size: var(--bk-text-sm); }
  .pane-demo ol { margin: 0; padding-inline-start: var(--bk-space-8); display: grid; gap: var(--bk-space-2); color: var(--bk-text); }
  .pane-demo .msg { margin: 0 0 var(--bk-space-3); color: var(--bk-text); }
  .pane-demo .msg strong { display: block; font-size: var(--bk-text-sm); color: var(--bk-text-muted); font-weight: var(--bk-weight-medium); }
  .pane-demo .side { padding: var(--bk-space-4); }
  .pane-demo .preview { block-size: 100%; }
  .pane-demo .doc { max-width: 60ch; margin: 0 auto; padding: var(--bk-space-8) var(--bk-space-6); color: var(--bk-text); }
  .pane-demo .doc p { color: var(--bk-text-muted); }
</style>`;

const steps = Array.from({ length: 24 }, (_, i) => html`<li>Step ${i + 1}: check the import, map the fields, write the record</li>`);
const paragraphs = Array.from({ length: 10 }, () => html`<p>Editors change content right on the page, without losing the structure the backend gives them. Every change is a revision; nothing is lost.</p>`);

const meta = {
  title: "Layout/Pane",
  component: "bk-pane",
  args: { header: true, footer: true, label: "" },
  render: (a) => html`${css}<div class="pane-frame pane-demo">
    <bk-pane label=${a.label || nothing}>
      ${a.header ? html`<bk-bar slot="header"><h3>Import steps</h3><bk-chip slot="end" size="sm" tone="info">24 steps</bk-chip></bk-bar>` : nothing}
      <ol>${steps}</ol>
      ${a.footer ? html`<bk-button slot="footer">Cancel</bk-button><bk-button slot="footer" variant="solid" tone="accent">Run import</bk-button>` : nothing}
    </bk-pane>
  </div>`,
} satisfies Meta<Args>;
export default meta;
type Story = StoryObj<Args>;

/** The header and footer stay in view; the list between them scrolls and is a keyboard-scrollable region while it overflows. */
export const Playground: Story = {};

/** A conversation: the log scrolls, the composer in `footer` stays at the bottom (block content fills the row). `--bk-pane-footer-divider` draws the line over it, `--bk-pane-footer-padding` gives it room. */
export const LogAndComposer: Story = {
  name: "Log and composer",
  render: () => html`${css}<div class="pane-frame pane-demo">
    <bk-pane label="Conversation" style="--bk-pane-footer-divider: var(--bk-border-width) solid var(--bk-line); --bk-pane-footer-padding: var(--bk-space-3) 0 0">
      ${Array.from({ length: 8 }, (_, i) => html`<p class="msg"><strong>${i % 2 ? "Agent" : "You"}</strong>${i % 2 ? "Done: the headline now reads “Visual Editing: a proposal”." : "Please sharpen the headline and keep the subline."}</p>`)}
      <bk-bar slot="footer">
        <bk-input-text aria-label="Message" placeholder="Reply…"></bk-input-text>
        <bk-button slot="end" variant="solid" tone="accent" icon="arrow-forward">Send</bk-button>
      </bk-bar>
    </bk-pane>
  </div>`,
};

/** Filling content: a `bk-split` under the header takes exactly the rest, so the pane itself never scrolls; its panes do. */
export const FillingContent: Story = {
  name: "Filling content",
  render: () => html`${css}<div class="pane-frame tall pane-demo">
    <bk-pane>
      <bk-page-header slot="header" heading="Import" description="The steps at the start, the log at the end.">
        <bk-button slot="actions" variant="solid" tone="accent">Run</bk-button>
      </bk-page-header>
      <bk-split sizes="40 60">
        <div class="side" tabindex="0" role="region" aria-label="Steps"><ol>${steps}</ol></div>
        <div class="side" tabindex="0" role="region" aria-label="Log">${paragraphs}</div>
      </bk-split>
    </bk-pane>
  </div>`,
};

/**
 * Tabs in a pane fill it and give the selected panel the height: the Preview panel holds a pane of
 * its own (toolbar on top, the preview filling the rest and scrolling inside), the Notes panel only
 * scrolls with the outer pane.
 */
export const WithTabs: Story = {
  name: "With tabs",
  render: () => html`${css}<div class="pane-frame tall pane-demo">
    <bk-pane>
      <bk-page-header slot="header" heading="Concept paper" description="Revision #3 · updated 12 minutes ago"></bk-page-header>
      <bk-tabs value="preview">
        <bk-tabs-item value="preview" icon="visibility">Preview</bk-tabs-item>
        <bk-tabs-item value="notes" icon="description">Notes</bk-tabs-item>
        <bk-tabs-panel value="preview">
          <bk-pane>
            <bk-bar slot="header">
              <bk-chip tone="success" dot>Live</bk-chip>
              <bk-segmented slot="end" size="sm" value="desktop" aria-label="Device">
                <bk-segmented-item value="desktop">Desktop</bk-segmented-item><bk-segmented-item value="mobile">Mobile</bk-segmented-item>
              </bk-segmented>
            </bk-bar>
            <bk-surface class="preview" layer="sunken" bordered padding="0" radius="lg">
              <bk-pane label="Preview of Concept paper"><div class="doc"><h2>Visual Editing: a proposal</h2>${paragraphs}</div></bk-pane>
            </bk-surface>
          </bk-pane>
        </bk-tabs-panel>
        <bk-tabs-panel value="notes"><ol>${steps}</ol></bk-tabs-panel>
      </bk-tabs>
    </bk-pane>
  </div>`,
};

/** `busy` covers the pane with a veil and a spinner and blocks it while its content reloads. */
export const Busy: Story = {
  render: () => html`${css}<div class="pane-frame pane-demo">
    <bk-pane>
      <bk-page-header slot="header" heading="Orders"></bk-page-header>
      <ol>${steps}</ol>
      <bk-button slot="footer" @click=${(e: Event) => {
        const pane = (e.currentTarget as HTMLElement).closest("bk-pane")!;
        pane.busy = true;
        setTimeout(() => { pane.busy = false; }, 2000);
      }}>Reload</bk-button>
    </bk-pane>
  </div>`,
};
