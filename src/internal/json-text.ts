import { isContainer, parseJson, type JsonNode } from "./json.js";
import { markdownToRichHtml } from "./markdown.js";
import { escapeHtml, sanitizeRichText } from "./rich-text.js";

// What a value of a JSON document is, for the detail of `bk-json-browser`. The values are untrusted: every HTML that
// leaves this module contains only elements of its own, the text is escaped, and a link is `http` or `https`.

/** True for a text that is one web address. */
export const isWebAddress = (text: string) => /^https?:\/\/[^\s<>"]+$/i.test(text) && URL.canParse(text);

/** The document in a string that is the JSON text of an object or an array, or undefined. */
export function nestedJson(text: string): JsonNode | undefined {
  if (!/^\s*[[{]/.test(text)) return undefined;
  try {
    return parseJson(text);
  } catch {
    return undefined;
  }
}

/** True for a text with the signs of Markdown: a heading, a list, a code fence, a table, strong text or a link. */
export const looksLikeMarkdown = (text: string) =>
  /^#{1,6} \S/m.test(text) || /^ {0,3}(?:```|~~~)/m.test(text) || /^ {0,3}(?:[-*+]|\d+\.) \S.*\n(?:.*\n)*? {0,3}(?:[-*+]|\d+\.) \S/m.test(text) ||
  /^\|?.+\|.+\n\|?[ :|-]*-[ :|-]*$/m.test(text) || /\*\*\S(?:[^*\n]*\S)?\*\*/.test(text) || /\[[^\]\n]+\]\(https?:\/\/[^)\s]+\)/.test(text);

/** The readable form of a string: the document in it, or the HTML of its Markdown. Undefined for a plain text. */
export interface ReadableText {
  json?: JsonNode;
  html?: string;
}
const readable = new WeakMap<JsonNode, ReadableText | null>();

/** The readable form of a node, built once. */
export function readableText(node: JsonNode): ReadableText | undefined {
  let form = readable.get(node);
  if (form === undefined) {
    const json = node.type === "string" ? nestedJson(node.text) : undefined;
    form = json ? { json } : node.type === "string" && looksLikeMarkdown(node.text) ? { html: markdownHtml(node.text) } : null;
    readable.set(node, form);
  }
  return form ?? undefined;
}

/** The rich text of Markdown without other links than web addresses. */
function rich(markdown: string): string {
  const box = document.createElement("template");
  box.innerHTML = sanitizeRichText(markdownToRichHtml(markdown));
  for (const a of box.content.querySelectorAll("a")) {
    const href = a.getAttribute("href") ?? "";
    if (!isWebAddress(href)) a.replaceWith(...a.childNodes);
    else a.rel = "noopener noreferrer nofollow";
  }
  return box.innerHTML;
}

const cells = (line: string) => line.trim().replace(/^\||\|$/g, "").split(/(?<!\\)\|/).map((cell) => rich(cell.replace(/\\\|/g, "|").trim()).replace(/^<p>|<\/p>$/g, ""));
const isRule = (line: string | undefined) => !!line && line.includes("|") && /^\s*\|?(?:\s*:?-+:?\s*\|?)+\s*$/.test(line);

/** Markdown as HTML for `bk-prose`: the rich text, code blocks and tables. */
export function markdownHtml(markdown: string): string {
  const lines = markdown.replace(/\r\n?/g, "\n").split("\n");
  const out: string[] = [];
  let text: string[] = [];
  const flush = () => {
    if (text.some((line) => line.trim())) out.push(rich(text.join("\n")));
    text = [];
  };
  for (let i = 0; i < lines.length; i++) {
    const fence = /^ {0,3}(`{3,}|~{3,})\s*([\w+#.-]*)/.exec(lines[i]);
    if (fence) {
      flush();
      const code: string[] = [];
      for (i++; i < lines.length && !(lines[i].trim().startsWith(fence[1]) && !lines[i].trim().replace(/[`~]/g, "")); i++) code.push(lines[i]);
      out.push(`<pre><code${fence[2] ? ` class="language-${escapeHtml(fence[2])}"` : ""}>${escapeHtml(code.join("\n"))}</code></pre>`);
      continue;
    }
    if (lines[i].includes("|") && isRule(lines[i + 1])) {
      flush();
      const head = cells(lines[i]);
      let rows = "";
      for (i += 2; i < lines.length && lines[i].includes("|"); i++) {
        const row = cells(lines[i]);
        rows += `<tr>${head.map((_, n) => `<td>${row[n] ?? ""}</td>`).join("")}</tr>`;
      }
      i--;
      out.push(`<table><thead><tr>${head.map((cell) => `<th>${cell}</th>`).join("")}</tr></thead><tbody>${rows}</tbody></table>`);
      continue;
    }
    text.push(lines[i]);
  }
  flush();
  return out.join("");
}

/** The most columns of a table. */
const MAX_COLUMNS = 12;

/** The columns of an array of similar objects, or undefined: the objects share most of their keys. */
export function tableColumns(node: JsonNode): string[] | undefined {
  if (node.type !== "array" || node.children.length < 2) return undefined;
  const count = new Map<string, number>();
  for (const item of node.children) {
    if (item.type !== "object" || !item.children.length) return undefined;
    for (const key of new Set(item.children.map((c) => String(c.key)))) count.set(key, (count.get(key) ?? 0) + 1);
    if (count.size > MAX_COLUMNS) return undefined;
  }
  const shared = [...count.values()].filter((n) => n * 2 >= node.children.length).length;
  return shared * 2 >= count.size ? [...count.keys()] : undefined;
}

/** True for an array of objects whose values are all of one type in a column, and numbers. */
export const isNumberColumn = (node: JsonNode, key: string) =>
  node.children.every((item) => item.children.every((c) => c.key !== key || c.type === "number" || c.type === "null")) &&
  node.children.some((item) => item.children.some((c) => c.key === key && c.type === "number"));

/** The value of a key in an object: the last one, as in `JSON.parse`. */
export const entryOf = (node: JsonNode, key: string) => (isContainer(node) ? node.children.findLast((c) => c.key === key) : undefined);
