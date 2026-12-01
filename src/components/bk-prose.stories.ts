import type { Meta, StoryObj } from "@storybook/web-components-vite";
import { html } from "lit";
import type { BkProse } from "./bk-prose.js";
import "./bk-prose.js";
import "./bk-button.js";
import "./bk-message.js";
import "./bk-stack.js";
import "./bk-cluster.js";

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

type Args = { html: string; markdown?: string; streaming?: boolean };

const meta = {
  title: "Display/Prose",
  component: "bk-prose",
  parameters: { width: "lg" },
  args: { html: sample },
  argTypes: { html: { control: "text" }, markdown: { control: false }, streaming: { control: false } },
  render: (a) => html`<bk-prose .html=${a.html}></bk-prose>`,
} satisfies Meta<Args>;
export default meta;
type Story = StoryObj<Args>;

export const Playground: Story = {};

/**
 * A comment: `<mark>` is the text it is about, marked as with a highlighter. An element with `data-mention`
 * is a person named in the text, as a `<span>` or as a link to the person.
 */
export const MarksAndMentions: Story = {
  name: "Marks and mentions",
  argTypes: { html: { control: false } },
  render: () => html`<bk-prose .html=${`<blockquote><p>Every project has <mark>one owner and up to five editors</mark>, who can share it with others.</p></blockquote>
<p><a data-mention href="#">@Mina Okafor</a> the limit of five is gone since the last release. <span data-mention>@Jonas Lindqvist</span> can you check the wording?</p>`}></bk-prose>`,
};

/** A link with `data-citation="1"` becomes a citation marker: it links to the source and previews it on hover and focus. */
export const Citations: Story = {
  argTypes: { html: { control: false } },
  render: () => html`<bk-prose .html=${`<p>Pagination gives way in steps since 2.4 <a data-citation="1" href="https://example.com/notes" title="Release notes 2.4">1</a>, and the old option names are gone <a data-citation="2" href="https://example.com/guide" title="Migration guide">2</a>.</p>`}></bk-prose>`,
};

/* A small stand-in for the app's Markdown parser (paragraphs, lists, fences, bold): the library has none. */
const escape = (t: string) => t.replace(/&/g, "&amp;").replace(/</g, "&lt;");
const demoParse = (md: string) => md.split(/\n{2,}/).map((block) => {
  const fence = /^```(\w*)\n([\s\S]*?)(?:\n```)?$/.exec(block);
  if (fence) return `<pre><code class="language-${fence[1]}">${escape(fence[2])}</code></pre>`;
  const inline = (t: string) => escape(t).replace(/\*\*(.+?)\*\*/g, "<strong>$1</strong>").replace(/`([^`]+)`/g, "<code>$1</code>");
  if (/^- /.test(block)) return `<ul>${block.split("\n").map((l) => `<li>${inline(l.replace(/^- /, ""))}</li>`).join("")}</ul>`;
  return `<p>${inline(block)}</p>`;
}).join("");
const reply = "The test clicked the node **before the tree was loaded**. It waits for `[data-loaded]` now.\n\nThe fix:\n\n- Wait for the tree.\n- Run it three times in a row.\n\n```sh\nnpx playwright test pageTree.spec.ts --repeat-each=3\n```\n\nAll 48 tests pass.";

/**
 * `streaming` with `append(chunk)`: the reply comes in chunks. Only the last block parses again, the blocks before
 * it keep their nodes; an open code fence shows as code; a caret marks the end. The message is busy meanwhile, so a
 * screen reader reads the reply once, complete. Press the button to stream a reply.
 */
export const Streaming: Story = {
  argTypes: { html: { control: false } },
  render: () => {
    const start = async (e: Event) => {
      const root = (e.currentTarget as HTMLElement).closest("bk-stack")!;
      const message = root.querySelector("bk-message")!;
      const prose = root.querySelector<BkProse>("bk-prose")!;
      prose.parse = demoParse;
      prose.markdown = "";
      prose.streaming = true;
      message.status = "streaming";
      for (let i = 0; i < reply.length; i += 6) {
        prose.append(reply.slice(i, i + 6));
        await new Promise((r) => setTimeout(r, 40));
      }
      prose.streaming = false;
      message.status = undefined;
    };
    return html`<bk-stack>
      <bk-message author="Assistant"><bk-prose .parse=${demoParse} .markdown=${reply}></bk-prose></bk-message>
      <bk-cluster><bk-button @click=${start}>Stream the reply</bk-button></bk-cluster>
    </bk-stack>`;
  },
};

/**
 * A quote with its source: a `<figure>` with the `<blockquote>` and a `<figcaption>`; `<cite>` names the
 * person or the work. A quote without a source stays a plain `<blockquote>`.
 */
export const Quotes: Story = {
  argTypes: { html: { control: false } },
  render: () => html`<bk-prose .html=${`<p>The team moved the export to a background job in the last release.</p>
<figure><blockquote><p>The export runs in the background now. Nobody waits for the progress bar any more, and the support tickets about timeouts are gone.</p></blockquote>
<figcaption><cite>Alex Rivera</cite>, Product lead</figcaption></figure>
<blockquote><p>A quote without a source is a plain block.</p></blockquote>`}></bk-prose>`,
};

/** The tokens set a quieter look for notes: smaller, muted text. */
export const Quiet: Story = {
  render: (a) => html`<bk-prose style="--bk-prose-fg: var(--bk-text-muted); --bk-prose-font-size: var(--bk-type-small)" .html=${a.html}></bk-prose>`,
};

/** A link in the text at rest and with keyboard focus. */
export const States: Story = {
  render: () => html`<bk-stack>
    <bk-prose .html=${`<p>Read the <a href="#notes">release notes</a> before you update.</p>`}></bk-prose>
    <bk-prose data-state="focus" .html=${`<p>Read the <a href="#guide">migration guide</a> before you update.</p>`}></bk-prose>
  </bk-stack>`,
};
