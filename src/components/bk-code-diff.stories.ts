import type { Meta, StoryObj } from "@storybook/web-components-vite";
import { html } from "lit";
import { lineDiff, type BkCodeDiff, type CodeDiffFile, type CodeDiffLoadDetail } from "./bk-code-diff.js";
import "./bk-code-diff.js";
import "./bk-stack.js";
import "./bk-text.js";

type Args = { collapsed: boolean };

const before = `import { LitElement, html } from "lit";

export class Greeting extends LitElement {
  static properties = { name: {} };
  declare name: string;

  constructor() {
    super();
    this.name = "world";
  }

  render() {
    return html\`<p>Hello, \${this.name}!</p>\`;
  }
}`;
const after = before
  .replace('this.name = "world";', 'this.name = "world";\n    this.excited = false;')
  .replace("static properties = { name: {} };", "static properties = { name: {}, excited: { type: Boolean } };")
  .replace("return html`<p>Hello, ${this.name}!</p>`;", 'return html`<p>Hello, ${this.name}${this.excited ? "!!" : "!"}</p>`;');

const files: CodeDiffFile[] = [
  { path: "src/components/greeting/x-greeting.ts", kind: "update", lines: lineDiff(before, after) },
  { path: "docs/greeting.md", kind: "add", lines: ["# Greeting", "", "Says hello to `name`."].map((text) => ({ type: "add" as const, text })) },
  { path: "src/legacy/hello.js", kind: "delete", lines: ["export const hello = (n) => `Hello ${n}`;"].map((text) => ({ type: "del" as const, text })) },
];

const meta = {
  title: "Display/Code Diff",
  component: "bk-code-diff",
  args: { collapsed: false },
  parameters: { width: "lg" },
  render: (a) => html`<bk-code-diff ?collapsed=${a.collapsed} .files=${files}></bk-code-diff>`,
} satisfies Meta<Args>;
export default meta;
type Story = StoryObj<Args>;

/** Three files: a change (built with `lineDiff(before, after)`: changed lines with three around them, the rest folded into gaps), a new file and a deleted one. */
export const Playground: Story = {};

/** Wrapped source lines keep their inset in a narrow container. */
export const LongLines: Story = {
  name: "Long lines",
  parameters: { width: "xs" },
  render: () => html`<bk-code-diff .files=${[{ path: "notes.txt", lines: lineDiff(
    "Label each pot with its name and bring the plants to the spring exchange.",
    "Label each pot with its name and the date, then bring the plants to the spring exchange.",
  ) }]}></bk-code-diff>`,
};

/** `collapsed`: only the headings; each opens on its own. */
export const Collapsed: Story = { args: { collapsed: true } };

/** A file whose lines did not change (a rename, a mode change). */
export const NoLineChanges: Story = {
  name: "No line changes",
  render: () => html`<bk-code-diff .files=${[{ path: "scripts/build.sh", kind: "update", lines: [] }]}></bk-code-diff>`,
};

/**
 * Lines on demand: the files have no `lines`, so they start closed. `loadfile` fires when one opens; the app sets `files`
 * again with the lines, or with an `error` (the second file) and a button that asks again. `note` is a remark below the lines.
 */
export const LinesOnDemand: Story = {
  name: "Lines on demand",
  render: () => html`<bk-code-diff .files=${[
    { path: "src/components/greeting/x-greeting.ts" },
    { path: "docs/out-of-reach.md", kind: "add" },
    { path: "src/hello.ts", kind: "rename", lines: [], added: 0, removed: 0 },
  ] satisfies CodeDiffFile[]} @loadfile=${(e: CustomEvent<CodeDiffLoadDetail>) => {
    const diff = e.currentTarget as BkCodeDiff;
    const answer = (change: Partial<CodeDiffFile>) => { diff.files = diff.files.map((f, i) => (i === e.detail.index ? { ...f, ...change } : f)); };
    answer({ error: undefined });
    setTimeout(() => answer(e.detail.index === 0
      ? { lines: lineDiff(before, after), note: "The change is longer than what shows here." }
      : { error: "The server did not answer." }), 600);
  }}></bk-code-diff>`,
};

/** A file without lines (an image): content in `file-<index>` shows in place of them. */
export const OtherContent: Story = {
  name: "Other content",
  render: () => html`<bk-code-diff .files=${[{ path: "public/logo.svg", kind: "update" }, files[1]]}>
    <bk-text slot="file-0" muted>Two versions of an image go here.</bk-text>
  </bk-code-diff>`,
};

/** The heading of a file at rest, under the pointer, pressed and with keyboard focus. */
export const States: Story = {
  render: () => html`<bk-stack>
    <bk-code-diff collapsed .files=${files.slice(0, 1)}></bk-code-diff>
    <bk-code-diff collapsed .files=${files.slice(0, 1)} data-state="hover"></bk-code-diff>
    <bk-code-diff collapsed .files=${files.slice(0, 1)} data-state="active"></bk-code-diff>
    <bk-code-diff collapsed .files=${files.slice(0, 1)} data-state="focus"></bk-code-diff>
  </bk-stack>`,
};
