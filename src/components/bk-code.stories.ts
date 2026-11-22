import type { Meta, StoryObj } from "@storybook/web-components-vite";
import { html } from "lit";
import "./bk-code.js";
import "./bk-stack.js";

type Args = { variant: string; language: string; label: string; tone: string; wrap: boolean; copyable: boolean; verbatim: boolean };

const sample = `import { toast } from "@bk2k/ui";

export async function save(form: HTMLFormElement) {
  const response = await fetch(form.action, { method: "post", body: new FormData(form) });
  toast(response.ok ? "Saved" : "Could not save the changes, the server answered with an error", { tone: response.ok ? "success" : "danger" });
}`;

const meta = {
  title: "Display/Code",
  component: "bk-code",
  args: { variant: "block", language: "TypeScript", label: "", tone: "neutral", wrap: false, copyable: true },
  argTypes: { variant: { control: "inline-radio", options: ["block", "terminal"] }, tone: { control: "inline-radio", options: ["neutral", "danger"] }, verbatim: { control: false } },
  parameters: { width: "lg" },
  render: (a) => html`<bk-code variant=${a.variant} language=${a.language} label=${a.label} tone=${a.tone} ?wrap=${a.wrap} ?copyable=${a.copyable}>${sample}</bk-code>`,
} satisfies Meta<Args>;
export default meta;
type Story = StoryObj<Args>;

export const Playground: Story = {};

/** A one-line command: without `language` the copy button sits in the corner. */
export const Command: Story = {
  render: () => html`<bk-code copyable>npm install @bk2k/ui</bk-code>`,
};

/** `variant="terminal"` is dark in both themes, like a real terminal. */
export const Terminal: Story = {
  render: () => html`<bk-code variant="terminal" copyable>
    $ make check
    tsc --noEmit
    vitest run
     ✓ src/components/bk-code.test.ts (4 tests)
     ✓ src/components/bk-tree.test.ts (9 tests)
    Test Files  2 passed (2)
  </bk-code>`,
};

/** `label` is a caption in the header ("Command", "Result"); `tone="danger"` marks output that failed. */
export const LabelAndTone: Story = {
  name: "Label and tone",
  render: () => html`<bk-stack>
    <bk-code label="Command" wrap>$ npm test</bk-code>
    <bk-code label="Result" tone="danger" wrap>FAIL src/api.test.ts › saves the form
Expected 200, received 500</bk-code>
  </bk-stack>`,
};

/** `verbatim` shows output as it is: the blank first line and the shared indentation stay. */
export const Verbatim: Story = {
  render: () => html`<bk-stack>
    <bk-code label="Default">${"\n    indented\n      more"}</bk-code>
    <bk-code label="Verbatim" verbatim>${"\n    indented\n      more"}</bk-code>
  </bk-stack>`,
};

/** `wrap` breaks long lines instead of scrolling sideways. */
export const Wrap: Story = {
  render: () => html`<bk-stack>
    <bk-code language="TypeScript">${sample}</bk-code>
    <bk-code language="TypeScript" wrap>${sample}</bk-code>
  </bk-stack>`,
};

/** `--bk-code-max-height` caps the height; the block scrolls. */
export const MaxHeight: Story = {
  name: "Max height",
  render: () => html`<bk-code language="Log" style="--bk-code-max-height: 10rem">${Array.from({ length: 30 }, (_, i) => `[12:00:${String(i).padStart(2, "0")}] request ${i + 1} served in ${20 + ((i * 7) % 40)} ms`).join("\n")}</bk-code>`,
};

/** `live`: growing output keeps its end in view, like `tail -f`, until the reader scrolls up. */
export const Live: Story = {
  render: () => html`<bk-code variant="terminal" live wrap style="--bk-code-max-height: 10rem">${Array.from({ length: 30 }, (_, i) => `[12:00:${String(i).padStart(2, "0")}] rebuilt in ${80 + ((i * 13) % 90)} ms`).join("\n")}</bk-code>`,
};
