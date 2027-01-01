import type { Meta, StoryObj } from "@storybook/web-components-vite";
import { html, nothing } from "lit";
import { toast, type ToastOptions } from "./bk-toast-group.js";
import "./bk-button.js";
import "./bk-cluster.js";
import "./bk-stack.js";
import "./bk-toast.js";
import "./bk-toast-group.js";

type Args = { tone: string; heading: string; message: string; dismissible: boolean; action: boolean };

const meta = {
  title: "Feedback/Toast",
  component: "bk-toast",
  subcomponents: { BkToastGroup: "bk-toast-group" },
  parameters: {
    docs: { description: { component: "One notification as inline content. Call `toast(message, options)` to show one in the corner: it creates a `<bk-toast-group>` on first use. Inline, put the toast in a container." } },
  },
  args: { tone: "success", heading: "Published", message: "The project is live for everyone with the link.", dismissible: true, action: true },
  argTypes: { tone: { control: "select", options: ["neutral", "accent", "info", "success", "warning", "danger", "attention"] } },
  render: (a) => html`<div class="demo-w-sm">
    <bk-toast tone=${a.tone} heading=${a.heading} ?dismissible=${a.dismissible}>
      ${a.message}
      ${a.action ? html`<bk-button slot="actions" size="sm" variant="ghost">View</bk-button>` : ""}
    </bk-toast>
  </div>`,
} satisfies Meta<Args>;
export default meta;
type Story = StoryObj<Args>;

/** One toast, inline; change its tone, heading and actions with the controls. */
export const Playground: Story = {};

const tones = [
  ["neutral", "Link copied"],
  ["success", "Project published"],
  ["warning", "Storage is 90% full"],
  ["danger", "Upload failed: file too large"],
  ["info", "A new version is available"],
  ["accent", "Shared folders are here"],
] as const;

/** Inline, for example a notification list in a panel. */
export const Tones: Story = {
  parameters: { width: "sm" },
  render: () => html`<div>
    <bk-stack>
      ${tones.map(([tone, text]) => html`<bk-toast tone=${tone}>${text}</bk-toast>`)}
    </bk-stack>
  </div>`,
};

/** The same content as real toasts: `toast()` creates a `<bk-toast-group>` on first use and puts each toast on an overlay surface in the corner. */
export const AsToasts: Story = {
  name: "As toasts (toast())",
  render: () => html`<bk-cluster>
    ${tones.map(([tone, text]) => html`<bk-button @click=${() => toast(text, { tone, heading: tone === "danger" ? "Upload failed" : undefined })}>${tone}</bk-button>`)}
    <bk-button @click=${() => toast("Comment deleted", { action: { label: "Undo", onClick: () => toast("Restored", { tone: "success" }) } })}>With action</bk-button>
  </bk-cluster>`,
};

/** An action: the toast stays its time, and the button runs your code. */
export const WithAction: Story = {
  name: "With action",
  render: () => html`<bk-button @click=${() => toast("Comment deleted", { action: { label: "Undo", onClick: () => toast("Restored", { tone: "success" }) } })}>Delete comment</bk-button>`,
};

/** The action is beside a text that fits on one line. A longer text keeps the full width, and the action goes below it. */
export const LongText: Story = {
  name: "Long text with an action",
  parameters: { width: "sm" },
  render: () => html`<bk-stack>
    <bk-toast dismissible>Comment deleted<bk-button slot="actions" size="sm" variant="ghost">Undo</bk-button></bk-toast>
    <bk-toast tone="info" dismissible>Version 6.2 is available. New projects still start on version 6.1, and you can change that in the settings.
      <bk-button slot="actions" size="sm" variant="ghost">Open settings</bk-button></bk-toast>
    <bk-toast tone="success" heading="Published" dismissible>The project is live for everyone with the link.
      <bk-button slot="actions" size="sm" variant="ghost">View</bk-button></bk-toast>
  </bk-stack>`,
};

let countdown: ReturnType<typeof setInterval> | undefined;

/** A floating announcement with a countdown. The updates are silent, so a screen reader does not read each second. */
function announceRestart() {
  clearInterval(countdown);
  let left = 42;
  const stop = () => clearInterval(countdown);
  const options = { tone: "attention", dismissible: false, actions: [
    { label: "Restart now", variant: "solid", onClick: () => { stop(); toast("The server restarts now."); } },
    { label: "In 5 minutes", onClick: () => { stop(); toast("The server restarts in 5 minutes."); } },
    { label: "Do not restart", onClick: () => { stop(); toast("The server does not restart."); } },
  ] } satisfies ToastOptions;
  const text = () => `The server restarts in ${left} s.`;
  const t = toast(text(), options);
  countdown = setInterval(() => {
    left--;
    // The last ten seconds are news: the group announces that step once.
    if (left > 0) t.update(text(), { ...options, silent: left !== 10 });
    else { stop(); t.update("The server restarts now.", { tone: "info", dismissible: true }); }
  }, 1000);
}

/**
 * `actions` gives a toast several buttons. It stays until the user decides, also over an open modal dialog. Actions
 * that do not fit on one line wrap. `dismissible: false` leaves out the close button, so the user cannot hide an
 * announcement that still applies. A countdown calls `update()` with `silent: true` and the same `actions`.
 */
export const SeveralActions: Story = {
  name: "Several actions",
  parameters: { width: "sm" },
  render: () => html`<bk-stack>
    <bk-toast tone="attention">The server restarts in 42 s.
      <bk-button slot="actions" size="sm" variant="solid">Restart now</bk-button>
      <bk-button slot="actions" size="sm" variant="ghost">In 5 minutes</bk-button>
      <bk-button slot="actions" size="sm" variant="ghost">Do not restart</bk-button></bk-toast>
    <bk-cluster><bk-button @click=${announceRestart}>Announce a restart</bk-button></bk-cluster>
  </bk-stack>`,
};

/** `duration: 0`: the toast stays until the user dismisses it. */
export const Sticky: Story = {
  render: () => html`<bk-button @click=${() => toast("Stays until dismissed", { duration: 0 })}>Show sticky toast</bk-button>`,
};

/** Place your own `<bk-toast-group position="top-center">`: `toast()` then uses it. */
export const Position: Story = {
  render: () => html`<bk-cluster>
    <bk-toast-group position="top-center"></bk-toast-group>
    <bk-button @click=${() => toast("Shown at the top", { tone: "info" })}>Show toast at the top</bk-button>
  </bk-cluster>`,
};

/** `--bk-toast-group-bottom` is the height that a fixed control at the bottom edge uses. The toasts stand above it, also on a phone. An app sets it on `:root`. */
export const AboveAControl: Story = {
  name: "Above a control",
  render: () => html`<bk-cluster>
    <bk-toast-group style="--bk-toast-group-bottom: var(--bk-space-16)"></bk-toast-group>
    <bk-button @click=${() => toast("Picture saved", { tone: "success" })}>Show toast above the control</bk-button>
  </bk-cluster>`,
};

/** `stacked` folds several toasts into a deck. It opens while the pointer or the focus is on it; a swipe toward the edge dismisses a toast on a touch screen. */
export const Stacked: Story = {
  render: () => html`<bk-cluster>
    <bk-toast-group stacked></bk-toast-group>
    <bk-button @click=${() => { for (const m of ["Report exported", "Invite sent", "Comment added"]) toast(m, { tone: "success", duration: 0 }); }}>Show three toasts</bk-button>
  </bk-cluster>`,
};

/**
 * A toast that is equal to a toast that shows (the same message, tone, heading and action labels) replaces it, and its
 * timer starts again. Click a button a few times: one toast stays longer, and the group announces it again. With
 * `duplicate: true` each click shows a new toast.
 */
export const Repeats: Story = {
  render: () => html`<bk-cluster>
    <bk-button @click=${() => toast("Saved", { tone: "success" })}>Save</bk-button>
    <bk-button @click=${() => toast("Cannot save. Check the connection and try again.", { tone: "danger" })}>Fail to save</bk-button>
    <bk-button @click=${() => toast("Comment added", { duplicate: true })}>Add a comment (duplicate)</bk-button>
  </bk-cluster>`,
};

/** `toast()` returns a handle: `update()` changes the toast in place and announces the new text once. */
export const Updatable: Story = {
  render: () => html`<bk-button @click=${() => {
    const t = toast("Uploading report.pdf", { loading: true });
    setTimeout(() => t.update("Uploaded report.pdf", { tone: "success" }), 2000);
  }}>Start upload</bk-button>`,
};

/** A task that takes a while: `progress` shows a bar, and `progress()` of the handle moves it for each report. `update()` ends it. */
export const Progress: Story = {
  render: () => html`<bk-button @click=${() => {
    const t = toast("Preparing the files", { heading: "Export", progress: null, actions: [{ label: "Cancel", onClick: () => clearInterval(timer) }] });
    let file = 0;
    const timer = setInterval(() => {
      if (++file <= 8) return t.progress(file / 8, `File ${file} of 8`);
      clearInterval(timer);
      t.update("8 files are ready.", { heading: "Export", tone: "success" });
    }, 1000);
  }}>Export 8 files</bk-button>`,
};

/** `toast.promise()` shows a spinner while the promise is pending, then a success or danger toast. Messages can be functions of the result or the error. */
export const PromiseToast: Story = {
  name: "Promise",
  render: () => html`<bk-cluster>
    <bk-button @click=${() => void toast.promise(new Promise<number>((r) => setTimeout(() => r(3), 1500)), {
      loading: "Saving", success: (n) => `Saved ${n} changes`, error: "Could not save" })}>Succeeds</bk-button>
    <bk-button @click=${() => void toast.promise(new Promise<number>((_, r) => setTimeout(() => r(new Error("Offline")), 1500)), {
      loading: "Saving", success: "Saved", error: (e) => `Could not save: ${(e as Error).message}` }).catch(() => {})}>Fails</bk-button>
  </bk-cluster>`,
};

/** Action button states (hover, pressed, keyboard focus) and the dismissible variant. */
export const States: Story = {
  parameters: { width: "sm" },
  render: () => html`<bk-stack>
    ${[["Rest", ""], ["Hover", "hover"], ["Pressed", "active"], ["Keyboard focus", "focus"]].map(([label, state]) => html`
      <bk-toast heading=${label} dismissible>Comment deleted.<bk-button data-state=${state || nothing} slot="actions" size="sm" variant="ghost">Undo</bk-button></bk-toast>`)}
    <bk-toast tone="danger" icon="none">No icon, not dismissible.</bk-toast>
  </bk-stack>`,
};
