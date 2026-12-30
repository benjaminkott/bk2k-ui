import type { Meta, StoryObj } from "@storybook/web-components-vite";
import { html, nothing, render } from "lit";
import "./bk-alert.js";
import "./bk-button.js";
import "./bk-card.js";
import "./bk-cluster.js";
import "./bk-link.js";
import "./bk-stack.js";
import "./bk-status-dot.js";

type Args = { tone: string; variant: "plain" | "soft" | "inline"; heading: string; text: string; dismissible: boolean; banner: boolean };

const meta = {
  title: "Feedback/Alert",
  component: "bk-alert",
  parameters: { width: "lg" },
  args: { tone: "warning", variant: "plain", heading: "Storage almost full", text: "You have used 92% of your 10 GB. Old revisions are removed automatically after 30 days.", dismissible: true, banner: false },
  argTypes: {
    tone: { control: "inline-radio", options: ["info", "accent", "success", "warning", "danger", "attention", "neutral"] },
    variant: { control: "inline-radio", options: ["plain", "soft", "inline"] },
  },
  render: (a) => html`<bk-alert tone=${a.tone} variant=${a.variant} heading=${a.heading} ?dismissible=${a.dismissible} ?banner=${a.banner}>
    ${a.text}
    <bk-button slot="actions" size="sm">Manage storage</bk-button>
    <bk-button slot="actions" size="sm" variant="ghost">Learn more</bk-button>
  </bk-alert>`,
} satisfies Meta<Args>;
export default meta;
type Story = StoryObj<Args>;

/** An alert; change its tone, heading and dismiss button with the controls. */
export const Playground: Story = {};

/** One alert for each tone. */
export const Tones: Story = {
  render: () => html`<bk-stack>
    <bk-alert tone="info">A new version is available. Reload to update.</bk-alert>
    <bk-alert tone="success" heading="Backup complete">All 1,204 files were saved.</bk-alert>
    <bk-alert tone="warning">Your trial ends in 3 days.</bk-alert>
    <bk-alert tone="danger" heading="Payment failed" dismissible>We could not charge your card ending in 4242.</bk-alert>
    <bk-alert tone="accent" heading="New: shared folders">Share a whole folder with one link.</bk-alert>
    <bk-alert tone="neutral" icon="schedule">Scheduled maintenance on Sunday, 02:00–03:00 UTC.</bk-alert>
  </bk-stack>`,
};

/** `variant="soft"`: the whole box in the tone, for a message that must stand out from the content around it. */
export const Soft: Story = {
  render: () => html`<bk-stack>
    <bk-alert variant="soft" tone="info">A new version is available. Reload to update.</bk-alert>
    <bk-alert variant="soft" tone="warning">Hook PreToolUse:Bash failed (exit 2): eslint found 3 problems.</bk-alert>
    <bk-alert variant="soft" tone="danger" heading="API error">529 Overloaded. The API is busy right now; try again in a moment.
      <bk-button slot="actions" size="sm" icon="play-arrow">Continue</bk-button></bk-alert>
    <bk-alert variant="soft" tone="attention" icon="key" heading="Signed out">The login expired. Sign in again to continue.</bk-alert>
  </bk-stack>`,
};

/**
 * `variant="inline"`: a short status next to a button, without a box. The icon and the text take the tone.
 * With `live` the alert announces a text that the app sets after the action. Click "Save" to see it.
 */
export const Inline: Story = {
  render: () => html`<bk-stack>
    <bk-cluster>
      <bk-button variant="solid" tone="accent" @click=${(e: Event) => {
        const status = (e.currentTarget as HTMLElement).nextElementSibling as HTMLElement & { tone: string };
        const ok = status.tone !== "success";
        status.tone = ok ? "success" : "danger";
        status.textContent = ok ? "Saved." : "Cannot save. Check the connection and try again.";
        status.hidden = false;
      }}>Save</bk-button>
      <bk-alert variant="inline" live hidden></bk-alert>
    </bk-cluster>
    <bk-cluster><bk-button>Save</bk-button><bk-alert variant="inline" tone="success">Saved.</bk-alert></bk-cluster>
    <bk-cluster><bk-button>Save</bk-button><bk-alert variant="inline" tone="danger">Cannot save.</bk-alert></bk-cluster>
    <bk-cluster><bk-button>Publish</bk-button><bk-alert variant="inline" tone="neutral" icon="schedule">Last saved 2 minutes ago.</bk-alert></bk-cluster>
  </bk-stack>`,
};

const CONNECTION = [
  { tone: "warning", text: "No printer connected", action: "Connect" },
  { tone: "info", text: "Connecting to Office printer…", action: "" },
  { tone: "success", text: "Office printer connected", action: "" },
  { tone: "danger", text: "Office printer does not answer", action: "Try again" },
] as const;

/**
 * A status row: the soft box with a `bk-status-dot` in the `icon` slot, one line of text and one small action. `live` announces
 * each new state. The row has the same height with and without the action. The last row changes its state on each click.
 */
export const StatusRow: Story = {
  name: "Status row",
  render: () => {
    const row = (state: (typeof CONNECTION)[number]) => html`<bk-alert variant="soft" tone=${state.tone}>
      <bk-status-dot slot="icon" tone=${state.tone} ?pulse=${state.tone === "info"}></bk-status-dot>${state.text}
      ${state.action ? html`<bk-button slot="actions" size="sm">${state.action}</bk-button>` : nothing}
    </bk-alert>`;
    const root = document.createElement("div");
    let at = 0;
    const draw = () => {
      const state = CONNECTION[at % CONNECTION.length];
      render(html`<bk-stack>
        ${CONNECTION.map(row)}
        <bk-alert variant="soft" live tone=${state.tone}>
          <bk-status-dot slot="icon" tone=${state.tone}></bk-status-dot><span>${state.text}</span>
          <bk-button slot="actions" size="sm" @click=${() => { at++; draw(); }}>Next state</bk-button>
        </bk-alert>
      </bk-stack>`, root);
    };
    draw();
    return root;
  },
};

/** The `banner` alert sits flush at the top of a card. */
export const Banner: Story = {
  render: () => html`<bk-card padding="none">
    <bk-alert slot="media" banner tone="info" dismissible>This project is read-only while the export runs.</bk-alert>
    <div class="demo-pad-lg">Card content below a banner.</div>
  </bk-card>`,
};

/** `level` exposes the heading in the document outline; without it the heading is plain bold text. */
export const HeadingLevel: Story = {
  name: "Heading level",
  render: () => html`<bk-alert tone="danger" heading="Payment failed" level="2">We could not charge your card ending in 4242.</bk-alert>`,
};

/** The dismiss button in its states: hover, keyboard focus, pressed. */
/** `autofocus` moves focus to the message once, after a redirect. Here a button adds an alert with `autofocus`. */
export const AfterARedirect: Story = {
  name: "After a redirect",
  render: () => html`<bk-stack>
    <bk-button @click=${(e: Event) => {
      const host = (e.currentTarget as HTMLElement).parentElement!;
      host.querySelector("bk-alert")?.remove();
      const alert = document.createElement("bk-alert");
      alert.setAttribute("tone", "success");
      alert.setAttribute("heading", "Saved");
      alert.setAttribute("autofocus", "");
      alert.textContent = "Your changes are saved.";
      host.append(alert);
    }}>Save and redirect</bk-button>
  </bk-stack>`,
};

/** The close button of a dismissible alert under the pointer, with keyboard focus and pressed. */
export const States: Story = {
  render: () => html`<bk-stack>
    <bk-alert data-state="hover" tone="info" dismissible heading="Hover">The close button is hovered.</bk-alert>
    <bk-alert data-state="focus" tone="warning" dismissible heading="Focus visible">The close button has keyboard focus.</bk-alert>
    <bk-alert data-state="active" tone="danger" dismissible heading="Pressed">The close button is pressed.</bk-alert>
  </bk-stack>`,
};

/**
 * An announcement above the header of a site: `banner`, `dismissible` and `persist-key`. After a
 * dismissal the alert stays hidden on the next pages and visits; a new announcement takes a new key.
 * The button below shows it again (it clears the entry `alert:launch-2026-12`).
 */
export const Persisted: Story = {
  render: () => html`<bk-stack>
    <bk-alert id="demo-announcement" banner dismissible persist-key="launch-2026-12" tone="neutral" icon="campaign" heading="Previews for every branch">
      Every push gets its own address.
      <bk-link slot="actions" href="#previews">Read the release notes</bk-link>
    </bk-alert>
    <bk-cluster><bk-button @click=${() => {
      localStorage.removeItem("bk:alert:launch-2026-12");
      const el = document.getElementById("demo-announcement");
      if (el) el.hidden = false;
    }}>Show the announcement again</bk-button></bk-cluster>
  </bk-stack>`,
};
