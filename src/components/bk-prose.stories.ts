import type { Meta, StoryObj } from "@storybook/web-components-vite";
import { html } from "lit";
import "./bk-prose.js";

const sample = `<h2>Flaky page tree test</h2>
<p>The test clicked the node <strong>before the tree was loaded</strong>. It waits for <code>[data-loaded]</code> now.</p>
<p><strong>Fix:</strong></p>
<ul><li>Wait for the tree in <code>pageTree.spec.ts</code>.</li><li>Run it three times in a row.<ul><li>All 48 tests pass.</li></ul></li></ul>
<pre><code class="language-sh">npx playwright test pageTree.spec.ts --repeat-each=3
</code></pre>
<blockquote><p>A quote is a softly filled block.</p></blockquote>
<table><thead><tr><th>Run</th><th>Result</th></tr></thead><tbody><tr><td>1</td><td>48 passed</td></tr><tr><td>2</td><td>48 passed</td></tr></tbody></table>
<hr>
<p>See the <a href="#">test report</a> for details.</p>`;

type Args = { html: string };

const meta = {
  title: "Display/Prose",
  component: "bk-prose",
  parameters: { width: "lg" },
  args: { html: sample },
  argTypes: { html: { control: "text" } },
  render: (a) => html`<bk-prose .html=${a.html}></bk-prose>`,
} satisfies Meta<Args>;
export default meta;
type Story = StoryObj<Args>;

export const Playground: Story = {};

/** The tokens set a quieter look for notes: smaller, muted text. */
export const Quiet: Story = {
  render: (a) => html`<bk-prose style="--bk-prose-fg: var(--bk-text-muted); --bk-prose-font-size: var(--bk-type-small)" .html=${a.html}></bk-prose>`,
};
