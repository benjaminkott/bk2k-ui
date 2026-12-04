import type { Meta, StoryObj } from "@storybook/web-components-vite";
import { html, render } from "lit";
import "../../components/bk-item.js";
import "../../components/bk-item-group.js";
import "../../components/bk-pane.js";
import "../../components/bk-split.js";
import "../../components/bk-surface.js";
import "../../components/bk-text.js";

const meta = {
  title: "Patterns/List And Detail",
  parameters: {
    width: "lg",
    docs: {
      description: {
        component: `A list and a detail pane. Wide, both show side by side. On a compact width \`bk-split\` shows one pane at a time:

- \`stack-below\` sets the width below which the split is compact.
- \`show="list"\` or \`show="detail"\` names the pane that shows there.
- The app sets \`show="detail"\` when the user opens an entry. A Back button above the detail goes back to the list and fires \`change\` with \`detail.show\`.
- Focus moves to the pane that shows now.`,
      },
    },
  },
} satisfies Meta;
export default meta;

const PEOPLE = [
  ["Alex Rivera", "Re: Quarterly planning", "Can we move the review to Thursday?"],
  ["Sam Lee", "Invoice 1043", "The invoice is attached. Please confirm the amount."],
  ["Jo Park", "Welcome aboard", "Here is everything you need for your first week."],
];

/** In a compact container (420px) the list is one screen and the message another. */
export const Inbox: StoryObj = {
  parameters: { width: "md" },
  render: () => {
    const root = document.createElement("div");
    let open = 0;
    let show: "list" | "detail" = "list";
    const draw = () => render(html`<bk-surface padding="1"><bk-split stack-below="560" sizes="35 65" show=${show}
        @change=${(e: CustomEvent<{ show?: "list" | "detail" }>) => { if (e.detail.show) { show = e.detail.show; draw(); } }}>
        <nav aria-label="Messages" data-min="200" data-keep-size>
          <bk-item-group>
            ${PEOPLE.map(([from, subject], i) => html`<bk-item href="#" description=${subject} ?unread=${i === open}
              @click=${(e: Event) => { e.preventDefault(); open = i; show = "detail"; draw(); }}>${from}</bk-item>`)}
          </bk-item-group>
        </nav>
        <bk-pane data-min="240" style="--bk-pane-padding: var(--bk-space-3)"><article>
          <h2>${PEOPLE[open][1]}</h2>
          <bk-text muted>From ${PEOPLE[open][0]}</bk-text>
          <bk-text>${PEOPLE[open][2]}</bk-text>
        </article></bk-pane>
      </bk-split></bk-surface>`, root);
    draw();
    return root;
  },
};
