import type { Meta, StoryObj } from "@storybook/web-components-vite";
import { html } from "lit";
import { largeAnswer } from "../stories/json-data.js";
import "./bk-json-browser.js";

type Args = { path?: string; depth: number; label?: string };

const meta = {
  title: "Display/JSON Browser",
  component: "bk-json-browser",
  args: { path: "/result/content/0/text", depth: 3, label: "Answer" },
  parameters: { stage: "full" },
  render: (a) => html`<bk-json-browser path=${a.path ?? ""} depth=${a.depth} label=${a.label ?? ""}>${largeAnswer}</bk-json-browser>`,
} satisfies Meta<Args>;
export default meta;
type Story = StoryObj<Args>;

/** The answer of a tool in JSON-RPC, about 110,000 characters. The selected text is Markdown. */
export const Playground: Story = {};

/** An array of similar objects shows as a table. The number of a row opens its object. */
export const List: Story = { args: { path: "/result/structuredContent/results" } };

/** A string can contain JSON itself. The detail shows it as a tree. */
export const JSONInAText: Story = { name: "JSON in a Text", args: { path: "/result/content/1/text" } };

/** An object shows as formatted JSON. */
export const Entry: Story = { args: { path: "/result/structuredContent/results/2" } };

/** An element narrower than the breakpoint `md` shows one pane at a time. "Back" shows the tree. */
export const Mobile: Story = { parameters: { stage: "phone" } };

/** The same element without a selected value: it starts with the tree. */
export const MobileTree: Story = { args: { path: "" }, parameters: { stage: "phone" } };

/** A text that is not JSON shows as it is, with a note. */
export const Invalid: Story = { render: () => html`<bk-json-browser>{"result": {"content": [{"type": "te</bk-json-browser>` };

/** A language other than English: the labels follow `lang`, the document does not change. */
export const Localized: Story = {
  render: (a) => html`<div lang="de"><bk-json-browser path=${a.path ?? ""} depth="3">${largeAnswer}</bk-json-browser></div>`,
};
