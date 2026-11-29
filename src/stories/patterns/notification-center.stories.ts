import type { Meta, StoryObj } from "@storybook/web-components-vite";
import { html } from "lit";
import "../../components/bk-bar.js";
import "../../components/bk-button.js";
import "../../components/bk-card.js";
import "../../components/bk-item.js";
import "../../components/bk-item-group.js";
import "../../components/bk-menu.js";
import "../../components/bk-menu-item.js";
import "../../components/bk-popover.js";
import "../../components/bk-stack.js";
import "../../components/bk-text.js";

const meta = {
  title: "Patterns/Notification Center",
  parameters: {
    width: "sm",
    docs: {
      description: {
        component: `A list of notifications that users can come back to, as a toast never lets them.

- **Unread**: \`unread\` on a \`bk-item\` adds a dot and a tint. The dot is not the only signal: the name of the row includes "Unread".
- **Time**: write it with \`Intl.RelativeTimeFormat\` in the locale of the page.
- **Actions**: a row with \`href\` opens its target. A menu in \`end\` holds "Mark as read" and "Remove".
- **Header**: a \`bk-bar\` with the title and "Mark all read".
- **Where**: inline on an activity page, or in a \`bk-popover\` behind a bell button. New items may be announced with \`toast()\` or the announcer.`,
      },
    },
  },
} satisfies Meta;
export default meta;

// The language of the page, not of the browser: the story is in English.
const rtf = new Intl.RelativeTimeFormat("en", { numeric: "auto" });
const ago = (minutes: number) => (minutes < 60 ? rtf.format(-minutes, "minute") : minutes < 1440 ? rtf.format(-Math.round(minutes / 60), "hour") : rtf.format(-Math.round(minutes / 1440), "day"));

const notes = [
  { id: "1", title: "Alex Rivera commented", where: "On Backoffice", minutes: 5, unread: true },
  { id: "2", title: "Approval requested", where: "Billing change", minutes: 42, unread: true },
  { id: "3", title: "Deploy finished", where: "Onboarding", minutes: 1500, unread: false },
];

const list = (label: string) => html`<bk-item-group label=${label}>
  ${notes.map((n) => html`<bk-item ?unread=${n.unread} href="#" description=${`${n.where}, ${ago(n.minutes)}`}>${n.title}
    <bk-menu slot="end"><bk-button slot="trigger" variant="ghost" size="sm" icon="more-vert" label=${`More for ${n.title}`}></bk-button>
      <bk-menu-item value="read" icon="check" @click=${(e: Event) => ((e.currentTarget as HTMLElement).closest("bk-item") as HTMLElement & { unread: boolean }).unread = false}>Mark as read</bk-menu-item>
      <bk-menu-item value="remove" icon="delete" tone="danger" @click=${(e: Event) => (e.currentTarget as HTMLElement).closest("bk-item")?.remove()}>Remove</bk-menu-item>
    </bk-menu>
  </bk-item>`)}
</bk-item-group>`;

const markAll = (e: Event) => (e.currentTarget as HTMLElement).closest("[data-center]")?.querySelectorAll<HTMLElement & { unread: boolean }>("bk-item").forEach((i) => (i.unread = false));

/** The list inline in a card: a header with "Mark all read", unread rows with a dot, and a menu on each row. */
export const Inline: StoryObj = {
  render: () => html`<bk-card data-center>
    <bk-bar slot="header"><bk-text variant="h4" level="2">Notifications</bk-text><bk-button slot="end" variant="ghost" size="sm" @click=${markAll}>Mark all read</bk-button></bk-bar>
    ${list("Notifications")}
  </bk-card>`,
};

/** The same content behind a bell button in a `bk-popover`. */
export const InAPopover: StoryObj = {
  name: "In a popover",
  render: () => html`<bk-popover>
    <bk-button slot="trigger" variant="ghost" icon="notifications" label="Notifications, 2 unread"></bk-button>
    <bk-stack data-center>
      <bk-bar><bk-text variant="h4" level="2">Notifications</bk-text><bk-button slot="end" variant="ghost" size="sm" @click=${markAll}>Mark all read</bk-button></bk-bar>
      ${list("Notifications")}
    </bk-stack>
  </bk-popover>`,
};
