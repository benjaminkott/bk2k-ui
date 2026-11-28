import type { Meta, StoryObj } from "@storybook/web-components-vite";
import { html } from "lit";
import type { BkActionBar } from "./bk-action-bar.js";
import type { BkTable, TableSelectDetail } from "./bk-table.js";
import "./bk-action-bar.js";
import "./bk-button.js";
import "./bk-stack.js";
import "./bk-table.js";

type Args = { count: number };

const actions = html`
  <bk-button size="sm" icon="download">Download</bk-button>
  <bk-button size="sm" icon="archive">Archive</bk-button>
  <bk-button size="sm" tone="danger" icon="delete">Delete</bk-button>`;

const meta = {
  title: "Actions/Action Bar",
  component: "bk-action-bar",
  args: { count: 3 },
  argTypes: { count: { control: { type: "number", min: 0 } } },
  render: (a) => html`<bk-action-bar count=${a.count}>${actions}</bk-action-bar>`,
} satisfies Meta<Args>;
export default meta;
type Story = StoryObj<Args>;

/** The bar shows "{count} selected", your actions and a clear button; at 0 it fades out. */
export const Playground: Story = {};

const files = [
  ["quarterly-report.pdf", "2.4 MB"],
  ["team-photo.jpg", "5.1 MB"],
  ["budget-2026.xlsx", "310 KB"],
  ["release-notes.md", "12 KB"],
] as const;

/** A table with `selection` drives the bar: the app sets `count` in `select` and clears the selection in `close`. */
export const InATable: Story = {
  name: "In a table",
  parameters: { width: "xl" },
  render: () => {
    const bar = (el: Element) => el.closest("bk-stack")!.querySelector<BkActionBar>("bk-action-bar")!;
    return html`<bk-stack>
      <bk-table selection="multiple" hover-rows
        @select=${(e: CustomEvent<TableSelectDetail>) => { bar(e.currentTarget as Element).count = e.detail.keys.length; }}>
        <table><caption>Files</caption>
          <thead><tr><th scope="col">Name</th><th scope="col" data-type="number">Size</th></tr></thead>
          <tbody>${files.map(([name, size]) => html`<tr data-key=${name}><th scope="row">${name}</th><td data-type="number">${size}</td></tr>`)}</tbody>
        </table>
      </bk-table>
      <bk-action-bar @close=${(e: Event) => {
        const b = e.currentTarget as BkActionBar;
        b.closest("bk-stack")!.querySelector<BkTable>("bk-table")!.selectedKeys = [];
        b.count = 0;
      }}>${actions}</bk-action-bar>
    </bk-stack>`;
  },
};

/** The text and the clear button follow the language of the page. */
export const Localized: Story = {
  render: () => html`<bk-action-bar count="1200" lang="de">${actions}</bk-action-bar>`,
};
