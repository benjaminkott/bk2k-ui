import type { Meta, StoryObj } from "@storybook/web-components-vite";
import { html, render } from "lit";
import "../../components/bk-badge.js";
import "../../components/bk-button.js";
import "../../components/bk-card.js";
import "../../components/bk-dialog.js";
import "../../components/bk-input-text.js";
import "../../components/bk-stack.js";
import "../../components/bk-table.js";
import "../../components/bk-tabs.js";
import type { BkDialog } from "../../components/bk-dialog.js";
import type { BkInputText } from "../../components/bk-input-text.js";
import type { BkTabs } from "../../components/bk-tabs.js";

const meta = {
  title: "Patterns/Saved Views",
  parameters: {
    width: "lg",
    docs: {
      description: {
        component: `A list that people filter the same way every day. Tabs are the views, the add button saves the current filters as a new one:

- \`<bk-tabs addable>\` shows the plus button and fires \`add\`.
- The app opens a dialog for the name. When the user confirms, it appends a \`<bk-tabs-item removable>\` and selects it.
- A saved view is \`removable\`. A count in \`end\` can show the number of matches.`,
      },
    },
  },
} satisfies Meta;
export default meta;

const ORDERS = [
  ["#1042", "Alex Rivera", "Unpaid", "EU"],
  ["#1043", "Sam Lee", "Paid", "US"],
  ["#1044", "Jo Park", "Unpaid", "US"],
  ["#1045", "Kim Novak", "Paid", "EU"],
];

/** Press the plus button, name the view, and it joins the tabs. Each view shows its own filter. */
export const SavedViews: StoryObj = {
  name: "Saved views",
  render: () => {
    const root = document.createElement("div");
    const views: { value: string; name: string; filter: string; removable: boolean }[] = [
      { value: "all", name: "All", filter: "", removable: false },
      { value: "unpaid", name: "Unpaid", filter: "Unpaid", removable: true },
    ];
    let current = "all";
    let search = "";
    const draw = () => {
      const view = views.find((v) => v.value === current)!;
      const rows = ORDERS.filter((o) => (!view.filter || o[2] === view.filter) && o.join(" ").toLowerCase().includes(search.toLowerCase()));
      render(html`<bk-stack>
        <bk-tabs value=${current} label="Views" addable add-label="Save view as"
          @change=${(e: Event) => { current = (e.target as BkTabs).value; search = ""; draw(); }}
          @add=${() => (root.querySelector("bk-dialog") as BkDialog).show()}
          @remove=${(e: CustomEvent<{ value: string }>) => { views.splice(views.findIndex((v) => v.value === e.detail.value), 1); if (current === e.detail.value) current = "all"; draw(); }}>
          ${views.map((v) => html`<bk-tabs-item value=${v.value} ?removable=${v.removable}>${v.name}</bk-tabs-item>`)}
        </bk-tabs>
        <bk-input-text type="search" label="Search orders" .value=${search} @input=${(e: Event) => { search = (e.target as BkInputText).value; draw(); }}></bk-input-text>
        <bk-table>
          <table>
            <thead><tr><th>Order</th><th>Customer</th><th>Status</th><th>Region</th></tr></thead>
            <tbody>${rows.map((r) => html`<tr>${r.map((c) => html`<td>${c}</td>`)}</tr>`)}</tbody>
          </table>
        </bk-table>
        <bk-dialog heading="Save view as" size="sm">
          <bk-input-text label="Name" name="name" required></bk-input-text>
          <bk-button slot="footer" variant="ghost" @click=${(e: Event) => ((e.target as HTMLElement).closest("bk-dialog") as BkDialog).close()}>Cancel</bk-button>
          <bk-button slot="footer" variant="solid" tone="accent" @click=${(e: Event) => {
            const dialog = (e.target as HTMLElement).closest("bk-dialog") as BkDialog;
            const field = dialog.querySelector("bk-input-text") as BkInputText;
            const name = field.value.trim();
            if (!name) return;
            const value = `view-${views.length}`;
            views.push({ value, name, filter: search ? "" : "Unpaid", removable: true });
            current = value;
            field.value = "";
            dialog.close();
            draw();
          }}>Save</bk-button>
        </bk-dialog>
      </bk-stack>`, root);
    };
    draw();
    return root;
  },
};
