import type { Meta, StoryObj } from "@storybook/web-components-vite";
import { html, render } from "lit";
import type { BkInputText } from "../../components/bk-input-text.js";
import type { ItemGroupSelectDetail } from "../../components/bk-item-group.js";
import "../../components/bk-brand.js";
import "../../components/bk-button.js";
import "../../components/bk-chip.js";
import "../../components/bk-input-text.js";
import "../../components/bk-item.js";
import "../../components/bk-item-group.js";
import "../../components/bk-menu.js";
import "../../components/bk-menu-item.js";
import "../../components/bk-panel.js";
import "../../components/bk-shell-app.js";
import "../../components/bk-split.js";
import "../../components/bk-tabs.js";
import "../../components/bk-tabs-item.js";
import "../../components/bk-tabs-panel.js";
import "../../components/bk-text.js";
import "../demo-logos.js";

const meta = {
  title: "Patterns/List And Detail",
  parameters: {
    docs: {
      description: {
        component: `The user goes through records one by one and works on the open record (BUILDING.md, "List and detail").
Wide, the list and the detail show side by side. On a compact width \`bk-split\` shows one pane at a time:

- \`stack-below\` sets the width below which the split is compact.
- The list is a \`bk-item-group selection="single"\`. Its \`select\` opens the record: the app sets \`show="detail"\`.
- A Back button above the detail goes back to the list and fires \`change\` with \`detail.show\`.
- A tap on the selected record fires \`select\` again, so the record opens again after Back.
- The list keeps its width (\`data-keep-size\`): the detail takes a change of the room.`,
      },
    },
  },
} satisfies Meta;
export default meta;

type Status = "success" | "warning" | "neutral";
interface Entry { value: string; name: string; release: string; age: string; status: [Status, string]; files: [string, string][] }
const RECORDS: Entry[] = [
  { value: "r1", name: "Wall bracket", release: "Release 3", age: "3 days ago", status: ["success", "Released"],
    files: [["Bracket.step", "1.2 MB"], ["Bracket.stl", "840 kB"], ["Assembly notes.md", "4 kB"]] },
  { value: "r2", name: "Cable clip", release: "Release 1", age: "1 week ago", status: ["success", "Released"],
    files: [["Clip.step", "310 kB"], ["Clip.stl", "120 kB"]] },
  { value: "r3", name: "Shelf mount", release: "Draft", age: "Today", status: ["warning", "In review"],
    files: [["Mount.step", "2.4 MB"], ["Mount.stl", "1.6 MB"], ["Load test.pdf", "220 kB"], ["Photo.jpg", "3.1 MB"]] },
  { value: "r4", name: "Door knob", release: "Draft", age: "2 weeks ago", status: ["neutral", "Draft"],
    files: [["Knob.step", "640 kB"], ["Knob.stl", "210 kB"]] },
];

/** The recipe of BUILDING.md: the list selects a record, the detail shows it. */
const listAndDetail = () => {
  const root = document.createElement("div");
  let open = RECORDS[0].value;
  let show: "list" | "detail" = "list";
  let query = "";
  const draw = () => {
    const record = RECORDS.find((r) => r.value === open)!;
    const shown = RECORDS.filter((r) => r.name.toLowerCase().includes(query));
    render(html`<bk-shell-app>
      <bk-brand slot="header" href="#"><bk-icon slot="start" name="demo-backoffice-accent"></bk-icon>Backoffice</bk-brand>
      <bk-split stack-below="md" sizes="35 65" .show=${show}
        @change=${(e: CustomEvent<{ show?: "list" | "detail" }>) => { if (e.detail.show) { show = e.detail.show; draw(); } }}>
        <bk-panel heading="Records" description=${`${shown.length} records`} level="1" data-min="md" data-keep-size>
          <bk-input-text slot="toolbar" type="search" aria-label="Search records" placeholder="Search records" clearable
            @input=${(e: Event) => { query = (e.target as BkInputText).value.trim().toLowerCase(); draw(); }}></bk-input-text>
          <bk-item-group label="Records" selection="single" .values=${[open]}
            @select=${(e: CustomEvent<ItemGroupSelectDetail>) => { open = e.detail.values[0]; show = "detail"; draw(); }}>
            ${shown.map((r) => html`<bk-item value=${r.value} description=${`${r.files.length} files`}>
              ${r.name}<bk-chip slot="end" size="sm" tone=${r.status[0]}>${r.status[1]}</bk-chip>
            </bk-item>`)}
          </bk-item-group>
        </bk-panel>
        <bk-panel heading=${record.name} description=${`${record.release} · ${record.age}`} level="2" data-min="lg">
          <bk-button slot="actions" variant="solid" tone="accent">Release</bk-button>
          <bk-menu slot="actions" placement="bottom-end">
            <bk-button slot="trigger" variant="ghost" icon="more-vert" label=${`More for ${record.name}`}></bk-button>
            <bk-menu-item value="duplicate" icon="copy">Duplicate</bk-menu-item>
            <bk-menu-item value="archive" icon="archive">Archive</bk-menu-item>
          </bk-menu>
          <bk-tabs>
            <bk-tabs-item value="files">Files</bk-tabs-item>
            <bk-tabs-item value="history">History</bk-tabs-item>
            <bk-tabs-panel value="files">
              <bk-item-group label="Files" divided>
                ${record.files.map(([name, size]) => html`<bk-item icon="description">${name}<span slot="end">${size}</span></bk-item>`)}
              </bk-item-group>
            </bk-tabs-panel>
            <bk-tabs-panel value="history"><bk-text muted>${record.release}, ${record.age}: Alex Rivera changed the record.</bk-text></bk-tabs-panel>
          </bk-tabs>
        </bk-panel>
      </bk-split>
    </bk-shell-app>`, root);
  };
  draw();
  return root;
};

/** Wide, the list and the detail show side by side. A click on a record opens it in the detail. */
export const Records: StoryObj = {
  parameters: { stage: "full" },
  render: listAndDetail,
};

/**
 * On a phone the split shows one pane. A tap on a record shows its detail; Back shows the list. A tap on the
 * selected record opens it again.
 */
export const Phone: StoryObj = {
  parameters: { stage: "phone" },
  render: listAndDetail,
};
