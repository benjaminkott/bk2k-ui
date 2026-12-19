import type { Meta, StoryObj } from "@storybook/web-components-vite";
import { html, render } from "lit";
import { ifDefined } from "lit/directives/if-defined.js";
import type { ItemGroupSelectDetail } from "../../components/bk-item-group.js";
import "../../components/bk-attachment.js";
import "../../components/bk-avatar.js";
import "../../components/bk-brand.js";
import "../../components/bk-button.js";
import "../../components/bk-chip.js";
import "../../components/bk-cluster.js";
import "../../components/bk-empty-state.js";
import "../../components/bk-input-text.js";
import "../../components/bk-item.js";
import "../../components/bk-item-group.js";
import "../../components/bk-menu.js";
import "../../components/bk-menu-item.js";
import "../../components/bk-nav.js";
import "../../components/bk-nav-item.js";
import "../../components/bk-panel.js";
import "../../components/bk-shell-app.js";
import "../../components/bk-split.js";
import "../../components/bk-stack.js";
import "../../components/bk-text.js";
import "../demo-logos.js";

const meta = {
  title: "Patterns/Inbox",
  parameters: {
    docs: {
      description: {
        component: `Three panes: the folders, the messages of a folder and the open message (BUILDING.md, "Inbox").

- The folders are the \`bk-nav\` in the sidebar of \`bk-shell-app\`. \`count\` shows the unread messages. On a phone the shell moves the folders to its drawer.
- The messages are a \`bk-item-group selection="single"\` in the first pane of a \`bk-split\`. \`unread\` marks a new message.
- The open message is the second pane, a \`bk-panel\` with the subject, the sender and the actions. The first pane keeps its width (\`data-keep-size\`).
- On a phone the split shows one pane. The app sets \`show="detail"\` in the \`select\` of the list. Back shows the list.
- Opening a message marks it as read, so the counts of the folders change.`,
      },
    },
  },
} satisfies Meta;
export default meta;

interface Mail { id: string; folder: string; from: string; subject: string; preview: string; time: string; body: string[]; files: string[]; unread: boolean }
const FOLDERS: [string, string, string][] = [["inbox", "inbox", "Inbox"], ["starred", "star", "Starred"], ["sent", "send", "Sent"], ["archive", "archive", "Archive"], ["trash", "delete", "Trash"]];

const mails = (): Mail[] => [
  { id: "m1", folder: "inbox", from: "Sam Ortega", subject: "Quarterly planning", preview: "Here is the draft for the planning meeting on Thursday.", time: "9:14", unread: true,
    body: ["Hi Alex,", "Here is the draft for the planning meeting on Thursday. I added the open questions at the end. Can you check the numbers for the second quarter?", "Thanks, Sam"], files: ["Planning draft.pdf"] },
  { id: "m2", folder: "inbox", from: "Mia Chen", subject: "Photos from the offsite", preview: "I put all pictures in the shared folder.", time: "Yesterday", unread: true,
    body: ["Hello everyone,", "I put all pictures in the shared folder. Tell me if one of them should not be there.", "Mia"], files: [] },
  { id: "m3", folder: "inbox", from: "Jo Winter", subject: "Invoice 2026-0142", preview: "The invoice is due on December 15.", time: "Mon", unread: false,
    body: ["Hi Alex,", "The invoice is due on December 15. The PDF is attached.", "Jo"], files: ["Invoice 2026-0142.pdf"] },
  { id: "m4", folder: "inbox", from: "Harbor Cafe", subject: "Your order is on its way", preview: "The parcel arrives tomorrow before noon.", time: "Dec 2", unread: false,
    body: ["Your order shipped today.", "The parcel arrives tomorrow before noon."], files: [] },
  { id: "m5", folder: "sent", from: "Alex Rivera", subject: "Re: Quarterly planning", preview: "I check the numbers tonight.", time: "Dec 1", unread: false,
    body: ["Hi Sam,", "I check the numbers tonight."], files: [] },
  { id: "m6", folder: "archive", from: "Fieldwork GmbH", subject: "Contract renewal", preview: "We confirm the renewal for another year.", time: "Nov 20", unread: false,
    body: ["We confirm the renewal for another year."], files: ["Contract.pdf"] },
];

const inbox = () => {
  const root = document.createElement("div");
  const data = mails();
  let folder = "inbox";
  let open: string | null = null;
  let show: "list" | "detail" = "list";
  let query = "";
  const unread = (id: string) => data.filter((m) => m.folder === id && m.unread).length;
  const draw = () => {
    const shown = data.filter((m) => m.folder === folder && `${m.from} ${m.subject}`.toLowerCase().includes(query));
    const mail = data.find((m) => m.id === open && m.folder === folder);
    render(html`<bk-shell-app>
      <bk-brand slot="header" href="#"><bk-icon slot="start" name="demo-postbox-accent"></bk-icon>Postbox</bk-brand>
      <bk-nav slot="sidebar" label="Folders">
        ${FOLDERS.map(([id, icon, name]) => html`<bk-nav-item href="#" icon=${icon} count=${ifDefined(unread(id) || undefined)} ?current=${folder === id}
          @navigate=${(e: Event) => { e.preventDefault(); folder = id; open = null; show = "list"; draw(); }}>${name}</bk-nav-item>`)}
      </bk-nav>
      <bk-split stack-below="md" sizes="38 62" .show=${show}
        @change=${(e: CustomEvent<{ show?: "list" | "detail" }>) => { if (e.detail.show) { show = e.detail.show; draw(); } }}>
        <bk-panel heading=${FOLDERS.find(([id]) => id === folder)![2]} description=${`${shown.length} messages`} level="1" data-min="lg" data-keep-size>
          <bk-input-text slot="toolbar" type="search" aria-label="Search messages" placeholder="Search messages" clearable
            @input=${(e: Event) => { query = (e.target as HTMLInputElement).value.trim().toLowerCase(); draw(); }}></bk-input-text>
          ${shown.length ? html`<bk-item-group label="Messages" selection="single" divided .values=${open ? [open] : []}
            @select=${(e: CustomEvent<ItemGroupSelectDetail>) => { open = e.detail.values[0]; data.find((m) => m.id === open)!.unread = false; show = "detail"; draw(); }}>
            ${shown.map((m) => html`<bk-item value=${m.id} ?unread=${m.unread} description=${m.preview}>
              <bk-avatar slot="start" size="sm" name=${m.from}></bk-avatar>
              <span><bk-text ?strong=${m.unread} variant="inherit">${m.from}</bk-text>: ${m.subject}</span>
              <bk-text slot="end" variant="small" muted tabular>${m.time}</bk-text>
            </bk-item>`)}
          </bk-item-group>` : html`<bk-empty-state icon="inbox" heading="No messages" size="sm">This folder is empty.</bk-empty-state>`}
        </bk-panel>
        ${mail ? html`<bk-panel heading=${mail.subject} description=${`${mail.from} · ${mail.time}`} level="2" data-min="lg">
          <bk-button slot="actions" variant="solid" tone="accent" icon="send">Reply</bk-button>
          <bk-button slot="actions" variant="ghost" icon="archive" label="Archive"></bk-button>
          <bk-menu slot="actions" placement="bottom-end">
            <bk-button slot="trigger" variant="ghost" icon="more-vert" label="More for this message"></bk-button>
            <bk-menu-item value="star" icon="star">Star</bk-menu-item>
            <bk-menu-item value="unread" icon="mail">Mark as unread</bk-menu-item>
            <bk-menu-item value="delete" icon="delete" tone="danger">Delete</bk-menu-item>
          </bk-menu>
          <bk-stack>
            ${mail.body.map((p) => html`<bk-text>${p}</bk-text>`)}
            ${mail.files.length ? html`<bk-cluster>${mail.files.map((f) => html`<bk-attachment name=${f}></bk-attachment>`)}</bk-cluster>` : ""}
          </bk-stack>
        </bk-panel>` : html`<bk-panel heading="Message" level="2" data-min="lg">
          <bk-empty-state icon="mail" heading="Select a message">Choose a message in the list to read it.</bk-empty-state>
        </bk-panel>`}
      </bk-split>
    </bk-shell-app>`, root);
  };
  draw();
  return root;
};

/** Wide: the folders, the messages and the open message side by side. A click on a message opens it and marks it as read. */
export const Messages: StoryObj = {
  parameters: { stage: "full" },
  render: inbox,
};

/** On a phone the folders are in the drawer of the shell, and the split shows the list or the message. */
export const Phone: StoryObj = {
  parameters: { stage: "phone" },
  render: inbox,
};
