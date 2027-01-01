import { escapeHtml } from "./rich-text.js";
const MAX_DEPTH = 200;
const NUMBER = /-?(?:0|[1-9]\d*)(?:\.\d+)?(?:[eE][+-]?\d+)?/y;
const LITERALS = [["true", "boolean"], ["false", "boolean"], ["null", "null"]];
const NONE = [];
function parseJson(source) {
  let at = 0;
  const fail = () => {
    throw new SyntaxError(`Unexpected ${at < source.length ? `character at position ${at}` : "end of the JSON text"}`);
  };
  const space = () => {
    for (; at < source.length; at++) {
      const c = source.charCodeAt(at);
      if (c !== 32 && c !== 10 && c !== 13 && c !== 9)
        return;
    }
  };
  const string = () => {
    if (source[at] !== '"')
      fail();
    const start = at++;
    let escaped = false;
    for (; at < source.length; at++) {
      const c = source.charCodeAt(at);
      if (c === 34) {
        at++;
        return escaped ? JSON.parse(source.slice(start, at)) : source.slice(start + 1, at - 1);
      }
      if (c === 92) {
        escaped = true;
        at++;
      } else if (c < 32)
        fail();
    }
    return fail();
  };
  const value = (key, parent, depth) => {
    if (depth > MAX_DEPTH)
      throw new SyntaxError("The JSON text is too deep");
    const c = source[at];
    if (c === "{" || c === "[") {
      const object = c === "{";
      const end = object ? "}" : "]";
      const children = [];
      const node = { type: object ? "object" : "array", key, parent, children, text: "" };
      at++;
      space();
      if (source[at] === end) {
        at++;
        return node;
      }
      for (; ; ) {
        space();
        let name = children.length;
        if (object) {
          name = string();
          space();
          if (source[at++] !== ":") {
            at--;
            fail();
          }
          space();
        }
        children.push(value(name, node, depth + 1));
        space();
        const next = source[at];
        if (next !== "," && next !== end)
          fail();
        at++;
        if (next === end)
          return node;
      }
    }
    if (c === '"')
      return { type: "string", key, parent, children: NONE, text: string() };
    for (const [text, type] of LITERALS) {
      if (!source.startsWith(text, at))
        continue;
      at += text.length;
      return { type, key, parent, children: NONE, text };
    }
    NUMBER.lastIndex = at;
    const number = NUMBER.exec(source)?.[0];
    if (!number)
      return fail();
    at += number.length;
    return { type: "number", key, parent, children: NONE, text: number };
  };
  space();
  const root = value(void 0, void 0, 0);
  space();
  if (at < source.length)
    fail();
  return root;
}
function readJson(value, text) {
  if (value !== void 0) {
    try {
      text = JSON.stringify(value) ?? String(value);
    } catch (error) {
      return String(error);
    }
  }
  try {
    return parseJson(text);
  } catch {
    return text;
  }
}
const isContainer = (node) => node.type === "object" || node.type === "array";
function pathOf(node) {
  let path = "";
  for (let n = node; n?.parent; n = n.parent)
    path = `/${String(n.key).replace(/~/g, "~0").replace(/\//g, "~1")}${path}`;
  return path;
}
function nodeAt(root, path) {
  if (path === "")
    return root;
  if (path[0] !== "/")
    return void 0;
  let node = root;
  for (const part of path.slice(1).split("/")) {
    if (!node)
      return void 0;
    const key = part.replace(/~1/g, "/").replace(/~0/g, "~");
    if (node.type === "array")
      node = /^(?:0|[1-9]\d*)$/.test(key) ? node.children[Number(key)] : void 0;
    else
      node = node.children.findLast((child) => child.key === key);
  }
  return node;
}
function lineage(node) {
  const out = [];
  for (let n = node; n; n = n.parent)
    out.unshift(n);
  return out;
}
const toValue = (node) => JSON.parse(toJson(node, 0));
function write(node, indent, pad, out) {
  if (!isContainer(node)) {
    if (node.type === "string")
      out(JSON.stringify(node.text), "string");
    else
      out(node.text, node.type === "number" ? "number" : "literal");
    return;
  }
  const object = node.type === "object";
  if (!node.children.length) {
    out(object ? "{}" : "[]");
    return;
  }
  const inner = pad + " ".repeat(indent);
  const line = indent ? "\n" : "";
  out(object ? "{" : "[");
  node.children.forEach((child, i) => {
    out(`${i ? "," : ""}${line}${indent ? inner : ""}`);
    if (object) {
      out(JSON.stringify(child.key), "attr");
      out(indent ? ": " : ":");
    }
    write(child, indent, inner, out);
  });
  out(`${line}${indent ? pad : ""}${object ? "}" : "]"}`);
}
function toJson(node, indent = 2) {
  const out = [];
  write(node, indent, "", (text) => out.push(text));
  return out.join("");
}
function toJsonHtml(node, indent = 2) {
  const out = [];
  write(node, indent, "", (text, cls) => out.push(cls ? `<span class="hljs-${cls}">${escapeHtml(text)}</span>` : escapeHtml(text)));
  return out.join("");
}
const copyTextOf = (node) => node.type === "string" ? node.text : toJson(node);
const snippet = (text, max) => {
  const cut = text.length > max;
  const part = cut ? text.slice(0, max).replace(/[\ud800-\udbff]$/, "") : text;
  return `${JSON.stringify(part).slice(1, -1)}${cut ? "\u2026" : ""}`;
};
function previewOf(node, max = 200, depth = 0) {
  if (node.type === "string")
    return `"${snippet(node.text, depth ? 24 : max)}"`;
  if (!isContainer(node))
    return node.text;
  const object = node.type === "object";
  if (!node.children.length)
    return object ? "{}" : "[]";
  if (depth)
    return object ? "{\u2026}" : "[\u2026]";
  const shown = node.children.slice(0, 4).map((child) => `${object ? `${snippet(String(child.key), 24)}: ` : ""}${previewOf(child, max, 1)}`);
  if (node.children.length > shown.length)
    shown.push("\u2026");
  return object ? `{ ${shown.join(", ")} }` : `[${shown.join(", ")}]`;
}
export {
  MAX_DEPTH,
  copyTextOf,
  isContainer,
  lineage,
  nodeAt,
  parseJson,
  pathOf,
  previewOf,
  readJson,
  toJson,
  toJsonHtml,
  toValue
};
//# sourceMappingURL=json.js.map
