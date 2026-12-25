import type { Meta, StoryObj } from "@storybook/web-components-vite";
import { html } from "lit";
import type { BkDialog } from "./bk-dialog.js";
import { chooseDialog, confirmDialog, promptDialog } from "./confirm.js";
import { toast } from "./bk-toast-group.js";
import "./bk-button.js";
import "./bk-card.js";
import "./bk-dialog.js";
import "./bk-item.js";
import "./bk-item-group.js";
import "./bk-input-text.js";
import "./bk-select.js";
import "./bk-stack.js";

type Args = { heading: string; description: string; size: string; dismissible: boolean; closedby: "any" | "closerequest"; sheet: string };

const open = (e: Event) => ((e.target as HTMLElement).nextElementSibling as BkDialog).show();

const meta = {
  title: "Overlays/Dialog",
  component: "bk-dialog",
  args: { heading: "Rename project", description: "The new name shows everywhere the project is linked.", size: "md", dismissible: true, closedby: "any", sheet: "auto" },
  argTypes: { size: { control: "inline-radio", options: ["sm", "md", "lg", "full"] }, closedby: { control: "inline-radio", options: ["any", "closerequest"] }, sheet: { control: "inline-radio", options: ["auto", "never", "always"] } },
  render: (a) => html`<bk-button @click=${open}>Open dialog</bk-button>
    <bk-dialog heading=${a.heading} description=${a.description} size=${a.size} sheet=${a.sheet} closedby=${a.closedby} .dismissible=${a.dismissible}
      @close=${(e: CustomEvent) => toast(`closed with "${e.detail.returnValue}"`)}>
      <bk-input-text label="Name" value="Design review"></bk-input-text>
      <bk-button slot="footer" data-close value="cancel">Cancel</bk-button>
      <bk-button slot="footer" data-close value="save" variant="solid" tone="accent">Save</bk-button>
    </bk-dialog>`,
} satisfies Meta<Args>;
export default meta;
type Story = StoryObj<Args>;

/** A button opens a modal dialog. */
export const Playground: Story = {};

/** A `<form method="dialog">` in a dialog: a submit (the button or Enter in a field) checks the fields and closes the dialog. */
export const Form: Story = {
  render: () => html`<bk-button variant="solid" tone="accent" @click=${open}>Invite people</bk-button>
    <bk-dialog heading="Invite people">
      <form id="invite" method="dialog" @submit=${(e: Event) => toast(`Invited ${new FormData(e.target as HTMLFormElement).get("email")}`, { tone: "success" })}>
        <bk-stack>
          <bk-input-text label="Email" type="email" name="email" required placeholder="name@example.com"></bk-input-text>
          <bk-select label="Role" name="role" value="viewer"><option value="viewer">Viewer</option><option value="commenter">Commenter</option></bk-select>
        </bk-stack>
      </form>
      <bk-button slot="footer" data-close>Cancel</bk-button>
      <bk-button slot="footer" type="submit" form="invite" value="sent" variant="solid" tone="accent">Send invite</bk-button>
    </bk-dialog>`,
};

/** `promptDialog()` asks for one line of text, for example a new name. Enter confirms; Cancel and Esc give `null`. */
export const Prompt: Story = {
  name: "promptDialog()",
  render: () => html`<bk-button icon="edit" @click=${async () => {
    const name = await promptDialog({ heading: "Rename the project", label: "Name", value: "Atlas", confirmLabel: "Rename" });
    if (name !== null) toast(`Renamed to ${name}`);
  }}>Rename project</bk-button>`,
};

/** A confirm dialog with a danger action. */
export const Confirm: Story = {
  name: "confirmDialog()",
  render: () => html`<bk-button variant="solid" tone="danger" icon="delete" @click=${async () => {
    const ok = await confirmDialog({ heading: "Delete project?", message: "All artifacts and comments are removed. This cannot be undone.", confirmLabel: "Delete", danger: true });
    toast(ok ? "Deleted" : "Kept", { tone: ok ? "danger" : "neutral" });
  }}>Delete project</bk-button>`,
};

/** `action` runs an async action on confirm. The confirm button shows `loading`, Cancel is disabled, and Esc and the backdrop do not dismiss. A failure shows its message in the dialog, and the user can try again. */
export const ConfirmAction: Story = {
  name: "confirmDialog() with action",
  render: () => html`<bk-button variant="solid" tone="danger" icon="delete" @click=${async () => {
    let tries = 0;
    const ok = await confirmDialog({ heading: "Delete project?", message: "The first try fails, so you can see the error and try again.", confirmLabel: "Delete", danger: true,
      action: () => new Promise((resolve, reject) => setTimeout(() => (++tries === 1 ? reject(new Error("The server did not answer.")) : resolve(true)), 1200)) });
    toast(ok ? "Deleted" : "Kept", { tone: ok ? "danger" : "neutral" });
  }}>Delete project</bk-button>`,
};

/** A word that is longer than the line, for example a key or a path, breaks. So the user can read and compare all of it. */
export const ConfirmLongWord: Story = {
  name: "confirmDialog() with a long word",
  render: () => html`<bk-button icon="key" @click=${() => void confirmDialog({ heading: "Trust this server?", icon: "key", confirmLabel: "Trust",
    message: "Compare this key with the key on the server:\n\nSHA256:q3Zy1f9mXk0S7bVwT2nJ8dRcLpUeHaGi5oYtQvKx4Bs" })}>Trust server</bk-button>`,
};

/**
 * chooseDialog(): a question with an extra answer between Cancel and the confirm button. Resolves to the answer's value, "confirm" or null.
 * `icon` puts an icon tile before the heading (the dialog's `start` slot); a blank line in `message` starts a new paragraph.
 */
export const Choose: Story = {
  name: "chooseDialog()",
  render: () => html`<bk-button icon="refresh" @click=${async () => {
    const choice = await chooseDialog({ heading: "Start fresh?", icon: "refresh",
      message: "The new session starts with an empty context. A handoff note carries over what matters.\n\nThe old session ends; its conversation stays in the history.",
      confirmLabel: "Start fresh", choices: [{ value: "handoff", label: "Write a handoff first", icon: "description" }] });
    toast(choice === null ? "Kept the session" : choice === "handoff" ? "Writing a handoff" : "Started fresh");
  }}>Start fresh</bk-button>`,
};

/** `alert` makes it an alert dialog: `role="alertdialog"`, first focus on Cancel (the least destructive action), and a click on the backdrop does not close it. `confirmDialog({ danger: true })` does the same. */
export const Alert: Story = {
  render: () => html`<bk-button variant="solid" tone="danger" @click=${open}>Delete account</bk-button>
    <bk-dialog alert size="sm" heading="Delete account?">
      This removes your account and all its data. This cannot be undone.
      <bk-button slot="footer" data-close value="cancel">Cancel</bk-button>
      <bk-button slot="footer" data-close value="delete" variant="solid" tone="danger">Delete</bk-button>
    </bk-dialog>`,
};

/**
 * `autofocus` on the dialog puts the first focus on the dialog itself, as on the native `<dialog>`. No field takes it, so
 * the keys of the content work at once: here the arrow keys of the viewer.
 */
export const Autofocus: Story = {
  name: "Focus on the dialog",
  render: () => html`<bk-button @click=${open}>Review</bk-button>
    <bk-dialog heading="Review" size="sm" autofocus @keydown=${(e: KeyboardEvent) => {
      if ((e.target as Element).localName !== "bk-dialog" || (e.key !== "ArrowLeft" && e.key !== "ArrowRight")) return;
      toast(e.key === "ArrowLeft" ? "Previous entry" : "Next entry");
    }}>
      <bk-stack>
        <p>The arrow keys change the entry. Tab moves to the fields.</p>
        <bk-select label="Status" value="open"><option value="open">Open</option><option value="done">Done</option></bk-select>
        <bk-input-text label="Note"></bk-input-text>
      </bk-stack>
      <bk-button slot="footer" data-close>Close</bk-button>
    </bk-dialog>`,
};

/** The app chooses the focus in `open`, here the second field. The focus stays there, as on the native `<dialog>`. */
export const FocusOnOpen: Story = {
  name: "Focus that the app sets",
  render: () => html`<bk-button @click=${open}>Edit address</bk-button>
    <bk-dialog heading="Edit address" size="sm" @open=${(e: Event) => (e.target as HTMLElement).querySelector<HTMLElement>("[data-focus]")?.focus()}>
      <bk-stack>
        <bk-input-text label="Street" value="Harbour Lane 4"></bk-input-text>
        <bk-input-text label="City" data-focus></bk-input-text>
      </bk-stack>
      <bk-button slot="footer" data-close>Cancel</bk-button>
      <bk-button slot="footer" data-close value="save" variant="solid" tone="accent">Save</bk-button>
    </bk-dialog>`,
};

/** `closedby="closerequest"`: a click beside the dialog does not lose the answers; Esc and the close button close it. */
export const KeepsAnswers: Story = {
  name: "Stays open on the backdrop",
  render: () => html`<bk-button @click=${open}>Open</bk-button>
    <bk-dialog heading="New project" description="Step 1 of 3" closedby="closerequest" size="sm">
      <bk-input-text label="Name"></bk-input-text>
      <bk-button slot="footer" variant="solid" tone="accent">Next</bk-button>
    </bk-dialog>`,
};

/** Esc and backdrop clicks do nothing: the user must choose a button. */
export const Forced: Story = {
  name: "Not dismissible",
  render: () => html`<bk-button @click=${open}>Open</bk-button>
    <bk-dialog heading="Accept the new terms" dismissible="false" size="sm">
      Esc and backdrop clicks do nothing here; one of the buttons has to be chosen.
      <bk-button slot="footer" data-close value="decline">Decline</bk-button>
      <bk-button slot="footer" data-close value="accept" variant="solid" tone="accent">Accept</bk-button>
    </bk-dialog>`,
};

/**
 * `bare`: no header, footer or padding; the content fills the modal surface and brings its own
 * frame. `heading` still names the dialog. Used by the command palette and the lightbox.
 */
export const Bare: Story = {
  render: () => html`<bk-button @click=${open}>Open bare dialog</bk-button>
    <bk-dialog bare heading="Upgrade" size="sm">
      <div class="demo-promo">
        <strong class="demo-heading">Go Pro</strong>
        <span class="demo-muted">Unlimited projects and version history.</span>
        <bk-button variant="solid" tone="accent" data-close value="upgrade">Upgrade</bk-button>
        <bk-button variant="ghost" data-close value="later">Maybe later</bk-button>
      </div>
    </bk-dialog>`,
};

/** `level` sets the heading level for the outline (default 2), for example 1 for a dialog that acts as its own page. */
export const HeadingLevel: Story = {
  name: "Heading level",
  render: () => html`<bk-button @click=${open}>Open</bk-button>
    <bk-dialog heading="Welcome" level="1" size="sm">The heading is announced as level 1.
      <bk-button slot="footer" data-close variant="solid" tone="accent">Start</bk-button>
    </bk-dialog>`,
};

/**
 * `floating` makes a window above the page that does not block it. Drag the header, or use the move button:
 * arrow keys move it, and a click on the button then a click on the page places it. `resizable` adds the same for the size.
 */
export const Floating: Story = {
  render: () => html`<bk-button icon="edit-note" @click=${open}>Open the notes</bk-button>
    <bk-dialog floating resizable heading="Notes" persist-key="story-notes">
      <p>The page behind stays usable. Esc closes the window.</p>
    </bk-dialog>`,
};

/**
 * The content steps up from the colour of the dialog. A card in the dialog is one step lighter than the dialog in the
 * dark theme, as in `<bk-surface layered>`. The content needs no `layered`.
 */
export const Layers: Story = {
  render: () => html`<bk-button icon="key" @click=${open}>Open the sign-in methods</bk-button>
    <bk-dialog heading="Sign-in methods" description="The ways that you can sign in to your account.">
      <bk-card>
        <bk-item-group label="Sign-in methods" divided>
          <bk-item icon="mail" description="alex@example.com">Email link</bk-item>
          <bk-item icon="key" description="Added in March">Passkey</bk-item>
          <bk-item icon="desktop-windows" description="Last used today">Trusted device</bk-item>
        </bk-item-group>
      </bk-card>
      <bk-button slot="footer" data-close value="done" variant="solid" tone="accent">Done</bk-button>
    </bk-dialog>`,
};

/**
 * Below the width `--bk-sheet-below` (default 40rem) the dialog is a bottom sheet: the full width on the bottom
 * edge, round corners at the top only, and it rises from the bottom. The body scrolls, and the footer stays visible.
 * `sheet="always"` shows it on every width; `sheet="never"` keeps the centred dialog on a phone.
 */
export const AsASheet: Story = {
  name: "As a sheet",
  render: () => html`<bk-button icon="tune" @click=${open}>Open the settings</bk-button>
    <bk-dialog sheet="always" heading="Project settings" description="The changes apply to all artifacts of the project.">
      <bk-stack>
        <bk-input-text label="Name" value="Design review"></bk-input-text>
        <bk-input-text label="Description" value="Mockups and notes for the review in June."></bk-input-text>
        <bk-select label="Access" value="team"><option value="private">Private</option><option value="team">Team</option><option value="public">Public</option></bk-select>
        <bk-input-text label="Owner" value="Alex Rivera"></bk-input-text>
        <bk-input-text label="Contact" type="email" value="alex@example.com"></bk-input-text>
        <bk-input-text label="Expires after (days)" type="number" value="30"></bk-input-text>
      </bk-stack>
      <bk-button slot="footer" data-close value="cancel">Cancel</bk-button>
      <bk-button slot="footer" data-close value="save" variant="solid" tone="accent">Save</bk-button>
    </bk-dialog>`,
};

/** A button with `commandfor` and `command="show-modal"` opens the dialog without script; `command="close"` closes it. */
export const WithoutScript: Story = {
  name: "Without script",
  render: () => html`<bk-button commandfor="dialog-no-script" command="show-modal">Open</bk-button>
    <bk-dialog id="dialog-no-script" heading="Without script">
      <p>Opened by an attribute.</p>
      <bk-button slot="footer" commandfor="dialog-no-script" command="close" value="done">Close</bk-button>
    </bk-dialog>`,
};
