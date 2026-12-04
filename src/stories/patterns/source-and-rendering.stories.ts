import type { Meta, StoryObj } from "@storybook/web-components-vite";
import { html } from "lit";
import "../../components/bk-app-state.js";
import "../../components/bk-code.js";
import "../../components/bk-facts.js";
import "../../components/bk-facts-item.js";
import "../../components/bk-page-header.js";
import "../../components/bk-prose.js";
import "../../components/bk-stack.js";
import "../../components/bk-tabs.js";
import "../../components/bk-tabs-item.js";
import "../../components/bk-tabs-panel.js";

const meta = {
  title: "Patterns/Source And Rendering",
  parameters: {
    docs: {
      description: {
        component: `One Markdown document in two or three views: the rendering, the source and the plain text. Tabs switch the views. The front matter stands above the tabs, as the facts of the document.

The library has no Markdown parser. The app gives \`bk-prose\` its parser in \`parse\` (Markdown in, sanitized HTML out). The parser in this story is demo-only and covers just this document.`,
      },
    },
  },
} satisfies Meta;
export default meta;

const front = `title: Export guide
tags: export, orders, reference`;

const body = `# Export guide

Export the orders of a period as a file. The file opens in any spreadsheet.

## Steps

- Open **Orders** and choose a period.
- Select **Export**.
- Wait for the message that the file is ready.

See the [API reference](https://example.com/api) for the options. Set \`format\` to \`csv\` or \`json\`.

## Columns

\`\`\`text
id     status   total
1001   paid     24.90
1002   open     131.00
1003   paid     8.50
\`\`\`
`;

const source = `---\n${front}\n---\n\n${body}`;

/** Demo only: cuts the front matter, so the app shows it above the tabs and parses only the body. */
function splitFrontMatter(text: string) {
  const m = /^---\n([\s\S]*?)\n---\n+([\s\S]*)$/.exec(text);
  if (!m) return { meta: {} as Record<string, string>, body: text };
  const meta: Record<string, string> = {};
  for (const line of m[1].split("\n")) {
    const i = line.indexOf(":");
    if (i > 0) meta[line.slice(0, i).trim()] = line.slice(i + 1).trim();
  }
  return { meta, body: m[2] };
}

/**
 * Demo only. It covers headings, paragraphs, lists, links, inline code and fenced code of this
 * document. It escapes the text and makes HTML only from the fixed demo text. `bk-prose` does not sanitize:
 * an app with real content sanitizes inside `parse` (marked and DOMPurify).
 */
function demoParse(md: string): string {
  const esc = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
  const inline = (s: string) =>
    esc(s)
      .replace(/`([^`]+)`/g, "<code>$1</code>")
      .replace(/\*\*([^*]+)\*\*/g, "<strong>$1</strong>")
      .replace(/\[([^\]]+)\]\((https?:[^)\s]+)\)/g, '<a href="$2">$1</a>');
  const out: string[] = [];
  let list: string[] = [];
  const flush = () => {
    if (list.length) out.push(`<ul>${list.join("")}</ul>`);
    list = [];
  };
  const lines = md.split("\n");
  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    const fence = /^```(\w*)/.exec(line);
    if (fence) {
      flush();
      const code: string[] = [];
      while (++i < lines.length && !lines[i].startsWith("```")) code.push(lines[i]);
      out.push(`<pre><code class="language-${fence[1] || "text"}">${esc(code.join("\n"))}</code></pre>`);
    } else if (/^#{1,6} /.test(line)) {
      flush();
      const level = line.indexOf(" ");
      out.push(`<h${level}>${inline(line.slice(level + 1))}</h${level}>`);
    } else if (line.startsWith("- ")) list.push(`<li>${inline(line.slice(2))}</li>`);
    else if (line.trim()) {
      flush();
      out.push(`<p>${inline(line)}</p>`);
    } else flush();
  }
  flush();
  return out.join("");
}

const plain = (text: string) => text.replace(/^---\n[\s\S]*?\n---\n+/, "").replace(/[#*`]/g, "").replace(/\[([^\]]+)\]\([^)]+\)/g, "$1");

/** The front matter above the tabs, then the views. The rendering is the first tab. */
export const Document: StoryObj = {
  parameters: { width: "lg" },
  render: () => {
    const { meta, body: text } = splitFrontMatter(source);
    return html`<bk-app-state storage-key="source-and-rendering-demo">
      <bk-stack>
        <bk-page-header heading=${meta.title} level="1">
          <bk-facts slot="meta">
            <bk-facts-item label="Tags">${meta.tags}</bk-facts-item>
            <bk-facts-item label="Format">Markdown</bk-facts-item>
          </bk-facts>
        </bk-page-header>
        <bk-tabs persist-key="source-view">
          <bk-tabs-item value="rendered">Rendered</bk-tabs-item>
          <bk-tabs-item value="source">Source</bk-tabs-item>
          <bk-tabs-item value="plain">Plain text</bk-tabs-item>
          <bk-tabs-panel value="rendered"><bk-prose .parse=${demoParse} .markdown=${text}></bk-prose></bk-tabs-panel>
          <bk-tabs-panel value="source"><bk-code language="markdown" copyable>${source}</bk-code></bk-tabs-panel>
          <bk-tabs-panel value="plain"><bk-code copyable wrap>${plain(source)}</bk-code></bk-tabs-panel>
        </bk-tabs>
      </bk-stack>
    </bk-app-state>`;
  },
};
