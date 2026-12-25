import type { Meta, StoryObj } from "@storybook/web-components-vite";
import { html } from "lit";
import { markdownBlocks, type BkProse } from "./bk-prose.js";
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

/*
 * A small stand-in for the app's Markdown parser (paragraphs, headings, lists, tables, fences of any length, bold,
 * inline code): the library has none. An app uses its own parser and sanitizes the result.
 */
const escape = (t: string) => t.replace(/&/g, "&amp;").replace(/</g, "&lt;");
const inline = (t: string) => escape(t).replace(/\*\*(.+?)\*\*/g, "<strong>$1</strong>").replace(/`([^`]+)`/g, "<code>$1</code>");
const demoParse = (md: string): string => markdownBlocks(md).map((block) => {
  const lines = block.split("\n");
  let out = "";
  for (let i = 0; i < lines.length;) {
    const line = lines[i];
    const fence = /^(`{3,})\s*([\w+-]*)\s*$/.exec(line);
    if (fence) {
      const body: string[] = [];
      for (i++; i < lines.length && !(lines[i].startsWith(fence[1]) && !lines[i].slice(fence[1].length).replace(/`/g, "").trim()); i++) body.push(lines[i]);
      i++;
      out += `<pre><code${fence[2] ? ` class="language-${fence[2]}"` : ""}>${escape(body.join("\n"))}\n</code></pre>`;
    } else if (/^#{1,6} /.test(line)) {
      const [, hashes, text] = /^(#+) (.*)$/.exec(line)!;
      out += `<h${hashes.length}>${inline(text)}</h${hashes.length}>`;
      i++;
    } else if (line.startsWith("|")) {
      const rows: string[][] = [];
      for (; i < lines.length && lines[i].startsWith("|"); i++) {
        if (!/^\|[\s|:-]+\|$/.test(lines[i])) rows.push(lines[i].replace(/^\||\|$/g, "").split("|").map((c) => c.trim()));
      }
      const [head, ...body] = rows;
      out += `<table><thead><tr>${head.map((c) => `<th>${inline(c)}</th>`).join("")}</tr></thead><tbody>${body.map((r) => `<tr>${r.map((c) => `<td>${inline(c)}</td>`).join("")}</tr>`).join("")}</tbody></table>`;
    } else if (/^- /.test(line)) {
      const items: string[] = [];
      for (; i < lines.length && /^- /.test(lines[i]); i++) items.push(`<li>${inline(lines[i].slice(2))}</li>`);
      out += `<ul>${items.join("")}</ul>`;
    } else {
      const text: string[] = [];
      for (; i < lines.length && !/^(`{3,}|#{1,6} |\||- )/.test(lines[i]); i++) text.push(lines[i]);
      out += `<p>${inline(text.join("\n"))}</p>`;
    }
  }
  return out;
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

const readme = [
  "Here is the README for the export service. It has a table and two code blocks of its own:",
  "",
  "````markdown",
  "# Export service",
  "",
  "The service writes the **reports of a workspace** to files. It runs in the background, so the user can go on working.",
  "",
  "## Options",
  "",
  "| Option | Default | Description |",
  "|---|---|---|",
  "| `format` | `csv` | The file format: `csv`, `xlsx` or `json`. |",
  "| `range` | `30d` | The period of the report, from the current day back. |",
  "| `includeArchived` | `false` | Also exports the reports that a user archived. The export takes longer when the workspace has many archived reports. |",
  "",
  "## Start an export",
  "",
  "```ts",
  "const job = await exports.start({ workspace: \"backoffice\", format: \"xlsx\", range: \"90d\", includeArchived: true, notify: [\"alex.rivera@example.com\"] });",
  "",
  "console.log(job.id);",
  "```",
  "",
  "## Check the state",
  "",
  "```sh",
  "curl https://example.com/api/exports/$JOB_ID",
  "```",
  "",
  "- The job keeps its files for seven days.",
  "- A failed job sends one notice to each address in `notify`.",
  "````",
  "",
  "Copy the source, or select **Preview** to read it formatted.",
].join("\n");

/**
 * A Markdown code block (`markdown`, `md`, `mdown`) gets a Source/Preview switch when the component has `parse`.
 * Preview shows the text, parsed with the same parser, in the frame of the code block. The copy button copies the
 * Markdown source in both views. A Markdown block in the preview shows only as code.
 */
export const MarkdownPreview: Story = {
  name: "Markdown preview",
  argTypes: { html: { control: false } },
  render: () => html`<bk-prose .parse=${demoParse} .markdown=${readme}></bk-prose>`,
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

/**
 * Code in a table cell does not break inside a word: a key without a space stays on one line, and its column keeps its
 * width. A table that is wider than the text scrolls sideways.
 */
export const Tables: Story = {
  argTypes: { html: { control: false } },
  render: () => html`<bk-prose .html=${`<table><thead><tr><th>Key</th><th>Description</th></tr></thead><tbody>
<tr><td><code>--bk-prose-heading-space-before</code></td><td>The space above a heading. A larger value separates the sections of a long document more.</td></tr>
<tr><td><code>pages[].steps[].highlight</code></td><td>The parts that the step shows in colour. Run <code>make check ARGS=--all</code> after you change a list of parts.</td></tr>
<tr><td><code>title</code></td><td>The name of the step.</td></tr></tbody></table>`}></bk-prose>`,
};

/** Large headings, as in a manual: the space above and below a heading grows with its size. A table after a code block keeps a distance to it. */
export const LargeHeadings: Story = {
  name: "Large headings",
  argTypes: { html: { control: false } },
  render: () => html`<bk-prose style="--bk-prose-h2-size: var(--bk-text-3xl); --bk-prose-h3-size: var(--bk-text-xl)" .html=${`<h2>Chapters</h2>
<p>A chapter groups the steps that belong together.</p>
<pre><code class="language-json">{ "title": "Base", "text": "Build the base first." }</code></pre>
<table><thead><tr><th>Key</th><th>Meaning</th></tr></thead><tbody>
<tr><td><code>title</code></td><td>The name of the chapter.</td></tr>
<tr><td><code>text</code></td><td>The text of its first page.</td></tr></tbody></table>
<ul><li>The first step starts the first chapter.</li><li>A chapter has fewer than 25 steps.</li></ul>
<h2>The end</h2><p>After the last step, the reader sees the whole product.</p>
<h3>A closing picture</h3><p>The picture is optional.</p>`}></bk-prose>`,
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
