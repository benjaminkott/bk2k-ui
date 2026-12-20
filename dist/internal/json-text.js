import { isContainer, parseJson } from "./json.js";
import { markdownToRichHtml } from "./markdown.js";
import { escapeHtml, sanitizeRichText } from "./rich-text.js";
const isWebAddress = (text) => /^https?:\/\/[^\s<>"]+$/i.test(text) && URL.canParse(text);
function nestedJson(text) {
  if (!/^\s*[[{]/.test(text))
    return void 0;
  try {
    return parseJson(text);
  } catch {
    return void 0;
  }
}
const looksLikeMarkdown = (text) => /^#{1,6} \S/m.test(text) || /^ {0,3}(?:```|~~~)/m.test(text) || /^ {0,3}(?:[-*+]|\d+\.) \S.*\n(?:.*\n)*? {0,3}(?:[-*+]|\d+\.) \S/m.test(text) || /^\|?.+\|.+\n\|?[ :|-]*-[ :|-]*$/m.test(text) || /\*\*\S(?:[^*\n]*\S)?\*\*/.test(text) || /\[[^\]\n]+\]\(https?:\/\/[^)\s]+\)/.test(text);
const readable = /* @__PURE__ */ new WeakMap();
function readableText(node) {
  let form = readable.get(node);
  if (form === void 0) {
    const json = node.type === "string" ? nestedJson(node.text) : void 0;
    form = json ? { json } : node.type === "string" && looksLikeMarkdown(node.text) ? { html: markdownHtml(node.text) } : null;
    readable.set(node, form);
  }
  return form ?? void 0;
}
function rich(markdown) {
  const box = document.createElement("template");
  box.innerHTML = sanitizeRichText(markdownToRichHtml(markdown));
  for (const a of box.content.querySelectorAll("a")) {
    const href = a.getAttribute("href") ?? "";
    if (!isWebAddress(href))
      a.replaceWith(...a.childNodes);
    else
      a.rel = "noopener noreferrer nofollow";
  }
  return box.innerHTML;
}
const cells = (line) => line.trim().replace(/^\||\|$/g, "").split(/(?<!\\)\|/).map((cell) => rich(cell.replace(/\\\|/g, "|").trim()).replace(/^<p>|<\/p>$/g, ""));
const isRule = (line) => !!line && line.includes("|") && /^\s*\|?(?:\s*:?-+:?\s*\|?)+\s*$/.test(line);
function markdownHtml(markdown) {
  const lines = markdown.replace(/\r\n?/g, "\n").split("\n");
  const out = [];
  let text = [];
  const flush = () => {
    if (text.some((line) => line.trim()))
      out.push(rich(text.join("\n")));
    text = [];
  };
  for (let i = 0; i < lines.length; i++) {
    const fence = /^ {0,3}(`{3,}|~{3,})\s*([\w+#.-]*)/.exec(lines[i]);
    if (fence) {
      flush();
      const code = [];
      for (i++; i < lines.length && !(lines[i].trim().startsWith(fence[1]) && !lines[i].trim().replace(/[`~]/g, "")); i++)
        code.push(lines[i]);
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
const MAX_COLUMNS = 12;
function tableColumns(node) {
  if (node.type !== "array" || node.children.length < 2)
    return void 0;
  const count = /* @__PURE__ */ new Map();
  for (const item of node.children) {
    if (item.type !== "object" || !item.children.length)
      return void 0;
    for (const key of new Set(item.children.map((c) => String(c.key))))
      count.set(key, (count.get(key) ?? 0) + 1);
    if (count.size > MAX_COLUMNS)
      return void 0;
  }
  const shared = [...count.values()].filter((n) => n * 2 >= node.children.length).length;
  return shared * 2 >= count.size ? [...count.keys()] : void 0;
}
const isNumberColumn = (node, key) => node.children.every((item) => item.children.every((c) => c.key !== key || c.type === "number" || c.type === "null")) && node.children.some((item) => item.children.some((c) => c.key === key && c.type === "number"));
const entryOf = (node, key) => isContainer(node) ? node.children.findLast((c) => c.key === key) : void 0;
export {
  entryOf,
  isNumberColumn,
  isWebAddress,
  looksLikeMarkdown,
  markdownHtml,
  nestedJson,
  readableText,
  tableColumns
};
//# sourceMappingURL=json-text.js.map
