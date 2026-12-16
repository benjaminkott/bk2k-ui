import type { Meta, StoryObj } from "@storybook/web-components-vite";
import { html } from "lit";
import { answer, largeAnswer } from "../stories/json-data.js";
import "./bk-json.js";
import "./bk-code.js";
import "./bk-message.js";
import "./bk-stack.js";
import "./bk-message-tool.js";

type Args = { variant: string; depth: number; path?: string; copyable: boolean; label?: string };

const order = `{
  "id": 4711,
  "status": "paid",
  "total": 129.50,
  "express": false,
  "coupon": null,
  "customer": { "name": "Alex Rivera", "email": "alex@example.com", "tags": ["returning", "newsletter"] },
  "lines": [
    { "sku": "LAMP-02", "name": "Desk lamp", "quantity": 2, "price": 39.00 },
    { "sku": "CABLE-11", "name": "Cable, 2 m", "quantity": 1, "price": 51.50 }
  ],
  "note": "Leave the parcel at the reception.\\nThe entrance is on the side of the building.\\n\\nCall before you come."
}`;

const meta = {
  title: "Display/JSON",
  component: "bk-json",
  args: { variant: "block", depth: 2, path: "/customer/email", copyable: true },
  argTypes: { variant: { control: "inline-radio", options: ["block", "plain"] }, label: { control: false } },
  parameters: { width: "2xl" },
  render: (a) => html`<bk-json variant=${a.variant} depth=${a.depth} path=${a.path ?? ""} ?copyable=${a.copyable}>${order}</bk-json>`,
} satisfies Meta<Args>;
export default meta;
type Story = StoryObj<Args>;

export const Playground: Story = {};

/** `block` is on the sunken layer, as `bk-code`. `plain` has no background, no border and no padding. */
export const Variants: Story = {
  render: () => html`<bk-stack>
    <bk-json>${order}</bk-json>
    <bk-json variant="plain">${order}</bk-json>
  </bk-stack>`,
};

/** `depth` is the number of levels that show at first. */
export const Depth: Story = {
  render: () => html`<bk-stack>
    <bk-json depth="1">${order}</bk-json>
    <bk-json depth="3">${order}</bk-json>
  </bk-stack>`,
};

/** The element keeps the notation of the source: the digits of a large integer, `1.0`, and a key that repeats. */
export const Notation: Story = {
  render: () => html`<bk-json>{"integer": 12345678901234567890, "decimal": 1.0, "exponent": 1e3, "repeated": "first", "repeated": "second", "empty": {}, "none": []}</bk-json>`,
};

/** A text that is not JSON shows as it is, with a note. */
export const Invalid: Story = {
  render: () => html`<bk-json copyable>{"id": 4711, "status": "pai</bk-json>`,
};

/** An open text shows its Markdown formatted, and JSON in a text as a tree. "Show as text" of the selected row shows the plain text. */
export const Texts: Story = {
  render: () => html`<bk-json depth="4" path="/result/content/0/text">${answer}</bk-json>`,
};

/** A value is text, never markup. The tree shows the HTML of an untrusted value as it is. */
export const Untrusted: Story = {
  render: () => html`<bk-json .value=${{ "<b>key</b>": "<img src=x onerror=alert(1)>", link: "javascript:alert(1)" }}></bk-json>`,
};

/** An answer of about 110,000 characters, in JSON-RPC. The tree shows a part of a long array, and "Show more" adds rows. */
export const LargeDocument: Story = {
  render: () => html`<bk-json style="--bk-json-max-height: 30rem" depth="4" copyable>${largeAnswer}</bk-json>`,
};

/** Select a row to see its buttons. */
export const States: Story = {
  render: () => html`<bk-json path="/status">${order}</bk-json>`,
};

/** The input and the result of a tool call. */
export const InAMessage: Story = {
  render: () => html`<bk-message from="assistant" name="Assistant">
    <bk-message-tool name="search_docs" state="done" open>
      <bk-json slot="input">{"query": "release", "limit": 3}</bk-json>
      <bk-json slot="output" depth="3">${answer}</bk-json>
    </bk-message-tool>
  </bk-message>`,
};
