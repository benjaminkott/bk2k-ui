import type { Meta, StoryObj } from "@storybook/web-components-vite";
import { html } from "lit";
import { toast } from "./bk-toast-group.js";
import type { BkPagination } from "./bk-pagination.js";
import "./bk-bar.js";
import "./bk-card.js";
import "./bk-pagination.js";
import "./bk-select.js";
import "./bk-stack.js";
import "./bk-table.js";

type Args = { page: number; total: number; pageSize: number; siblings: number; size: string; showSummary: boolean };

const meta = {
  title: "Navigation/Pagination",
  component: "bk-pagination",
  args: { page: 6, total: 312, pageSize: 20, siblings: 1, size: "md", showSummary: true },
  argTypes: {
    size: { control: "inline-radio", options: ["sm", "md", "lg"] },
    page: { control: { type: "number", min: 1 } },
    pageSize: { control: { type: "number", min: 1 } },
    siblings: { control: { type: "number", min: 0, max: 3 } },
    href: { control: false },
    pages: { control: false },
  },
  render: (a) => html`<bk-pagination .page=${a.page} total=${a.total} page-size=${a.pageSize} siblings=${a.siblings}
    size=${a.size} ?show-summary=${a.showSummary}
    @change=${(e: Event) => toast(`Page ${(e.target as BkPagination).page}`)}></bk-pagination>`,
} satisfies Meta<Args & { href?: string; pages?: number }>;
export default meta;
type Story = StoryObj<Args>;

/** Pagination; change the page and the page count with the controls. */
export const Playground: Story = {};

/** Several on one page: give each a `label`, so the landmarks have distinct names. */
export const Sizes: Story = {
  render: () => html`<bk-stack>
    ${["sm", "md", "lg"].map((size) => html`<bk-pagination label=${`Pagination ${size}`} size=${size} page="4" total="312" page-size="20" show-summary></bk-pagination>`)}
  </bk-stack>`,
};

/** A few pages: all of them, no ellipsis. */
export const FewPages: Story = {
  name: "Few pages",
  render: () => html`<bk-pagination page="2" pages="5"></bk-pagination>`,
};

/** `siblings` sets how many pages show on each side of the current one. The count of buttons stays the same from page to page. */
export const Siblings: Story = {
  render: () => html`<bk-stack>
    <bk-pagination label="First page, no siblings" page="1" pages="40" siblings="0"></bk-pagination>
    <bk-pagination label="No siblings" page="20" pages="40" siblings="0"></bk-pagination>
    <bk-pagination label="One sibling" page="20" pages="40"></bk-pagination>
    <bk-pagination label="Two siblings" page="20" pages="40" siblings="2"></bk-pagination>
    <bk-pagination label="Last page" page="40" pages="40"></bk-pagination>
  </bk-stack>`,
};

/** With `href` every page is a real link (here `#page={page}`). Cancel `select` to route in the app. */
export const Links: Story = {
  render: () => html`<bk-pagination page="3" pages="12" href="#page={page}"
    @select=${(e: CustomEvent<{ page: number }>) => { e.preventDefault(); toast(`Route to page ${e.detail.page}`); }}></bk-pagination>`,
};

/** A narrow place (here 15rem): while the row has no room for the page buttons, the compact form shows. It goes back by itself. */
export const Narrow: Story = {
  parameters: { width: "xs" },
  render: () => html`<bk-stack>
    <bk-pagination label="Narrow" page="5" pages="12"></bk-pagination>
    <bk-pagination label="Narrow, with a summary" page="3" total="312" page-size="20" show-summary></bk-pagination>
  </bk-stack>`,
};

/** Items per page: a `bk-select` beside the pagination in a `bk-bar`; its `change` sets `page-size` and goes back to page 1. */
export const PageSize: Story = {
  name: "Page size",
  parameters: { width: "xl" },
  render: () => html`<bk-bar>
    <bk-select label="Rows per page" size="sm" value="20" @change=${(e: Event) => {
      const pagination = (e.target as HTMLElement).closest("bk-bar")!.querySelector<BkPagination>("bk-pagination")!;
      pagination.pageSize = Number((e.target as HTMLSelectElement).value);
      pagination.page = 1;
    }}>
      <option value="10">10</option><option value="20">20</option><option value="50">50</option><option value="100">100</option>
    </bk-select>
    <bk-pagination slot="end" size="sm" page="1" total="312" page-size="20" show-summary></bk-pagination>
  </bk-bar>`,
};

/** Under a table in a card: the footer region puts it at the end. */
export const WithATable: Story = {
  name: "With a table",
  parameters: { width: "xl" },
  render: () => html`<bk-card heading="Deployments">
    <bk-table>
      <table>
        <thead><tr><th scope="col">Service</th><th scope="col">Region</th><th scope="col" data-type="number">Duration</th></tr></thead>
        <tbody>${["api", "web", "worker", "search", "billing"].map((s, i) => html`<tr>
          <th scope="row">${s}</th><td>${["us-east-1", "eu-central-1"][i % 2]}</td><td data-type="number">${42 + i * 7} s</td>
        </tr>`)}</tbody>
      </table>
    </bk-table>
    <bk-pagination slot="footer" size="sm" page="1" total="48" page-size="5" show-summary></bk-pagination>
  </bk-card>`,
};

/** A page button at rest, under the pointer, pressed and with keyboard focus; then the current page and the previous button on the first page, which do not react. */
export const States: Story = {
  render: () => html`<bk-stack>
    <bk-pagination page="2" pages="5" label="At rest"></bk-pagination>
    <bk-pagination page="2" pages="5" label="Hover" data-state="hover" data-state-part=".item:not(.previous):not(.next):not([aria-current])"></bk-pagination>
    <bk-pagination page="2" pages="5" label="Pressed" data-state="active" data-state-part=".item:not(.previous):not(.next):not([aria-current])"></bk-pagination>
    <bk-pagination page="2" pages="5" label="Focus" data-state="focus" data-state-part=".item:not(.previous):not(.next):not([aria-current])"></bk-pagination>
    <bk-pagination page="2" pages="5" label="Current page, hover" data-state="hover" data-state-part=".item[aria-current]" data-state-still></bk-pagination>
    <bk-pagination page="1" pages="5" label="First page: previous, hover" data-state="hover" data-state-part=".item.previous" data-state-still></bk-pagination>
  </bk-stack>`,
};

/** Numbers and texts follow the language: `lang="de"`. */
export const Localized: Story = {
  render: () => html`<div lang="de"><bk-pagination page="3" total="12480" page-size="1000" show-summary></bk-pagination></div>`,
};
