import type { Meta, StoryObj } from "@storybook/web-components-vite";
import { html, render } from "lit";
import { ifDefined } from "lit/directives/if-defined.js";
import { repeat } from "lit/directives/repeat.js";
import type { SortableReorderDetail } from "../../components/bk-sortable.js";
import "../../components/bk-avatar.js";
import "../../components/bk-bar.js";
import "../../components/bk-brand.js";
import "../../components/bk-button.js";
import "../../components/bk-card.js";
import "../../components/bk-chip.js";
import "../../components/bk-cluster.js";
import "../../components/bk-nav.js";
import "../../components/bk-nav-item.js";
import "../../components/bk-page-header.js";
import "../../components/bk-scroll.js";
import "../../components/bk-shell-app.js";
import "../../components/bk-sortable.js";
import "../../components/bk-stack.js";
import "../../components/bk-surface.js";
import "../../components/bk-text.js";
import "../../components/bk-visually-hidden.js";
import "../demo-logos.js";

const meta = {
  title: "Patterns/Board",
  parameters: {
    docs: {
      description: {
        component: `The user moves work through stages (BUILDING.md, "Board"). Each stage is a column of cards.

- Each column is a \`bk-sortable\` with the same \`group\`. A card moves inside a column and between columns, with the pointer or the keyboard (\`data-sortable-handle\` on a button in the card).
- The \`reorder\` event has \`fromList\` and \`toList\`. The app changes its data and renders again; \`repeat\` keeps each card.
- The header of a column shows the count and the work-in-progress limit. Over the limit the chip has \`tone="warning"\`, and the text says it.
- A card shows the title, the chips, the person (\`bk-avatar\`) and the due date.
- The columns stay at their width and the row scrolls sideways (\`bk-scroll axis="inline"\`), also on a phone.`,
      },
    },
  },
} satisfies Meta;
export default meta;

interface Card { id: string; title: string; tags: [string, "neutral" | "info" | "accent" | "danger"][]; owner: string; due: string; late?: boolean }
interface Column { id: string; title: string; limit: number; cards: Card[] }

const columns = (): Column[] => [
  { id: "backlog", title: "Backlog", limit: 8, cards: [
    { id: "c1", title: "Write the onboarding emails", tags: [["Content", "info"]], owner: "Sam Ortega", due: "Dec 18" },
    { id: "c2", title: "Compare three suppliers", tags: [["Research", "neutral"]], owner: "Alex Rivera", due: "Dec 20" },
  ] },
  { id: "doing", title: "In progress", limit: 3, cards: [
    { id: "c3", title: "Redesign the price table", tags: [["Design", "accent"], ["Web", "neutral"]], owner: "Jo Winter", due: "Dec 9" },
    { id: "c4", title: "Fix the export of invoices", tags: [["Bug", "danger"]], owner: "Alex Rivera", due: "Dec 5", late: true },
    { id: "c5", title: "Plan the spring release", tags: [["Planning", "info"]], owner: "Sam Ortega", due: "Dec 12" },
    { id: "c6", title: "Update the help centre", tags: [["Content", "info"]], owner: "Mia Chen", due: "Dec 14" },
  ] },
  { id: "review", title: "In review", limit: 3, cards: [
    { id: "c7", title: "Check the new sign-in flow", tags: [["Web", "neutral"]], owner: "Mia Chen", due: "Dec 8" },
  ] },
  { id: "done", title: "Done", limit: 99, cards: [
    { id: "c8", title: "Archive the old pages", tags: [["Web", "neutral"]], owner: "Jo Winter", due: "Dec 1" },
  ] },
];

const card = (c: Card) => html`<bk-card padding="sm" variant="elevated" data-sortable-label=${c.title}>
  <bk-stack>
    <bk-bar>
      <bk-text strong>${c.title}</bk-text>
      <bk-button slot="end" data-sortable-handle icon="drag-indicator" size="sm" variant="ghost" label=${`Move ${c.title}`}></bk-button>
    </bk-bar>
    <bk-cluster>${c.tags.map(([name, tone]) => html`<bk-chip size="sm" tone=${tone}>${name}</bk-chip>`)}</bk-cluster>
    <bk-bar>
      <bk-cluster>
        <bk-avatar size="xs" name=${c.owner}></bk-avatar>
        <bk-text variant="small" muted>${c.owner}</bk-text>
      </bk-cluster>
      <bk-chip slot="end" size="sm" icon="schedule" tone=${c.late ? "danger" : "neutral"} variant=${c.late ? "soft" : "text"}>${c.late ? `Late, ${c.due}` : c.due}</bk-chip>
    </bk-bar>
  </bk-stack>
</bk-card>`;

const board = () => {
  const root = document.createElement("div");
  const data = columns();
  const onReorder = (e: CustomEvent<SortableReorderDetail>) => {
    const { from, to, fromList, toList } = e.detail;
    const source = data.find((c) => c.id === fromList.dataset.column)!;
    const target = data.find((c) => c.id === toList.dataset.column)!;
    const [moved] = source.cards.splice(from, 1);
    target.cards.splice(to, 0, moved);
    draw();
  };
  const column = (c: Column) => {
    const over = c.cards.length > c.limit;
    const count = c.limit < 99 ? `${c.cards.length} of ${c.limit}` : `${c.cards.length}`;
    return html`<bk-surface layer="sunken" padding="sm" class="demo-fw-sm">
      <bk-stack>
        <bk-bar>
          <bk-text variant="h3" level="2">${c.title}</bk-text>
          <bk-chip slot="end" size="sm" tone=${over ? "warning" : "neutral"} icon=${ifDefined(over ? "warning" : undefined)}>${count}<bk-visually-hidden>${over ? ", over the limit" : ""}</bk-visually-hidden></bk-chip>
        </bk-bar>
        <bk-sortable group="board" label=${c.title} data-column=${c.id} style="--bk-sortable-min-block-size: var(--bk-control-lg)" @reorder=${onReorder}>
          ${repeat(c.cards, (x) => x.id, card)}
        </bk-sortable>
      </bk-stack>
    </bk-surface>`;
  };
  const draw = () => render(html`<bk-stack>
    <bk-page-header heading="Website relaunch" description="Move a card to the next stage when the work is done. A column over its limit shows a warning.">
      <bk-button slot="actions" variant="solid" tone="accent" icon="add">New card</bk-button>
    </bk-page-header>
    <bk-scroll axis="inline" label="Board columns">
      <bk-cluster nowrap align="start">${data.map(column)}</bk-cluster>
    </bk-scroll>
  </bk-stack>`, root);
  draw();
  return root;
};

const inShell = () => {
  const root = document.createElement("div");
  render(html`<bk-shell-app>
    <bk-brand slot="header" href="#"><bk-icon slot="start" name="demo-taskwave-accent"></bk-icon>Taskwave</bk-brand>
    <bk-nav slot="sidebar" label="Sections">
      <bk-nav-item href="#" icon="space-dashboard" current>Board</bk-nav-item>
      <bk-nav-item href="#" icon="calendar">Calendar</bk-nav-item>
      <bk-nav-item href="#" icon="group">Team</bk-nav-item>
    </bk-nav>
    ${board()}
  </bk-shell-app>`, root);
  return root;
};

/** Four columns. Drag a card to another column, or pick it up with Space and move it with the arrow keys. "In progress" is over its limit. */
export const Columns: StoryObj = {
  parameters: { stage: "full" },
  render: inShell,
};

/** On a phone the columns keep their width and the row scrolls sideways. */
export const Phone: StoryObj = {
  parameters: { stage: "phone" },
  render: inShell,
};
