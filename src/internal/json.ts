import { escapeHtml } from "./rich-text.js";

// JSON for a viewer: `bk-json` and `bk-json-browser`.
//
// `JSON.parse` loses three things that a reader of the source needs: the notation of a number (`1.0`, `1e3` and the
// digits of a large integer), keys that repeat, and the place of keys that look like numbers. This parser keeps them.
// It accepts exactly the documents that `JSON.parse` accepts, but for a limit on the depth.

export type JsonType = "object" | "array" | "string" | "number" | "boolean" | "null";

/** One value of a JSON document, with its place in the document. */
export interface JsonNode {
  readonly type: JsonType;
  /** The key in the object, or the index in the array. Undefined for the root. */
  readonly key: string | number | undefined;
  readonly parent: JsonNode | undefined;
  /** The values of an object or an array, in the order of the source. Empty for other values. */
  readonly children: readonly JsonNode[];
  /** The text of a string. For a number, `true`, `false` and `null`: the text of the source. Empty for an object and an array. */
  readonly text: string;
}

/** Deeper documents are not JSON for the viewer: no reader opens them, and each level is an element in an element. */
export const MAX_DEPTH = 200;

const NUMBER = /-?(?:0|[1-9]\d*)(?:\.\d+)?(?:[eE][+-]?\d+)?/y;
const LITERALS: readonly (readonly [string, JsonType])[] = [["true", "boolean"], ["false", "boolean"], ["null", "null"]];
const NONE: readonly JsonNode[] = [];

/** Reads a JSON document. Throws a `SyntaxError` for a text that is not JSON. */
export function parseJson(source: string): JsonNode {
  let at = 0;

  const fail = (): never => {
    throw new SyntaxError(`Unexpected ${at < source.length ? `character at position ${at}` : "end of the JSON text"}`);
  };
  const space = () => {
    for (; at < source.length; at++) {
      const c = source.charCodeAt(at);
      if (c !== 32 && c !== 10 && c !== 13 && c !== 9) return;
    }
  };
  const string = (): string => {
    if (source[at] !== '"') fail();
    const start = at++;
    let escaped = false;
    for (; at < source.length; at++) {
      const c = source.charCodeAt(at);
      if (c === 34) {
        at++;
        // JSON.parse reads the escapes, and throws for a wrong one.
        return escaped ? (JSON.parse(source.slice(start, at)) as string) : source.slice(start + 1, at - 1);
      }
      if (c === 92) {
        escaped = true;
        at++;
      } else if (c < 32) fail();
    }
    return fail();
  };
  const value = (key: string | number | undefined, parent: JsonNode | undefined, depth: number): JsonNode => {
    if (depth > MAX_DEPTH) throw new SyntaxError("The JSON text is too deep");
    const c = source[at];
    if (c === "{" || c === "[") {
      const object = c === "{";
      const end = object ? "}" : "]";
      const children: JsonNode[] = [];
      const node: JsonNode = { type: object ? "object" : "array", key, parent, children, text: "" };
      at++;
      space();
      if (source[at] === end) {
        at++;
        return node;
      }
      for (;;) {
        space();
        let name: string | number = children.length;
        if (object) {
          name = string();
          space();
          if (source[at++] !== ":") { at--; fail(); }
          space();
        }
        children.push(value(name, node, depth + 1));
        space();
        const next = source[at];
        if (next !== "," && next !== end) fail();
        at++;
        if (next === end) return node;
      }
    }
    if (c === '"') return { type: "string", key, parent, children: NONE, text: string() };
    for (const [text, type] of LITERALS) {
      if (!source.startsWith(text, at)) continue;
      at += text.length;
      return { type, key, parent, children: NONE, text };
    }
    NUMBER.lastIndex = at;
    const number = NUMBER.exec(source)?.[0];
    if (!number) return fail();
    at += number.length;
    return { type: "number", key, parent, children: NONE, text: number };
  };

  space();
  const root = value(undefined, undefined, 0);
  space();
  if (at < source.length) fail();
  return root;
}

/**
 * The document of a viewer: `value` as data, or `text` when `value` is undefined. Returns the root, or the text to show
 * when there is no JSON.
 */
export function readJson(value: unknown, text: string): JsonNode | string {
  if (value !== undefined) {
    try {
      // A function and a symbol have no JSON text.
      text = JSON.stringify(value) ?? String(value);
    } catch (error) {
      // A cycle or a BigInt: the message of the browser tells the reason.
      return String(error);
    }
  }
  try {
    return parseJson(text);
  } catch {
    return text;
  }
}

/** True for an object or an array. */
export const isContainer = (node: JsonNode) => node.type === "object" || node.type === "array";

/** The path of a node as a JSON Pointer (RFC 6901): `/result/content/0`. The root is "". */
export function pathOf(node: JsonNode): string {
  let path = "";
  for (let n: JsonNode | undefined = node; n?.parent; n = n.parent) path = `/${String(n.key).replace(/~/g, "~0").replace(/\//g, "~1")}${path}`;
  return path;
}

/** The node at a JSON Pointer, or undefined. As in `JSON.parse`, the last one of keys that repeat counts. */
export function nodeAt(root: JsonNode, path: string): JsonNode | undefined {
  if (path === "") return root;
  if (path[0] !== "/") return undefined;
  let node: JsonNode | undefined = root;
  for (const part of path.slice(1).split("/")) {
    if (!node) return undefined;
    const key = part.replace(/~1/g, "/").replace(/~0/g, "~");
    if (node.type === "array") node = /^(?:0|[1-9]\d*)$/.test(key) ? node.children[Number(key)] : undefined;
    else node = node.children.findLast((child) => child.key === key);
  }
  return node;
}

/** The nodes from the root to `node`, both included. */
export function lineage(node: JsonNode): JsonNode[] {
  const out: JsonNode[] = [];
  for (let n: JsonNode | undefined = node; n; n = n.parent) out.unshift(n);
  return out;
}

/** The value as JavaScript data, as `JSON.parse` returns it. */
export const toValue = (node: JsonNode): unknown => JSON.parse(toJson(node, 0));

type Write = (text: string, cls?: "attr" | "string" | "number" | "literal") => void;

function write(node: JsonNode, indent: number, pad: string, out: Write) {
  if (!isContainer(node)) {
    if (node.type === "string") out(JSON.stringify(node.text), "string");
    else out(node.text, node.type === "number" ? "number" : "literal");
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

/** The JSON text of a node. Numbers keep the notation of the source. */
export function toJson(node: JsonNode, indent = 2): string {
  const out: string[] = [];
  write(node, indent, "", (text) => out.push(text));
  return out.join("");
}

/** The JSON text of a node as markup for `bk-code.html`, with the class names of highlight.js. */
export function toJsonHtml(node: JsonNode, indent = 2): string {
  const out: string[] = [];
  write(node, indent, "", (text, cls) => out.push(cls ? `<span class="hljs-${cls}">${escapeHtml(text)}</span>` : escapeHtml(text)));
  return out.join("");
}

/** What a copy of the node writes to the clipboard: the text of a string without quotes, else the JSON text. */
export const copyTextOf = (node: JsonNode) => (node.type === "string" ? node.text : toJson(node));

/** The start of a string on one line, with the escapes of JSON and without the quotes. */
const snippet = (text: string, max: number) => {
  const cut = text.length > max;
  // A cut in the middle of a surrogate pair leaves half a character.
  const part = cut ? text.slice(0, max).replace(/[\ud800-\udbff]$/, "") : text;
  return `${JSON.stringify(part).slice(1, -1)}${cut ? "…" : ""}`;
};

/** A value in one short line: `{ id: 7, name: "Invoice", … }`. */
export function previewOf(node: JsonNode, max = 200, depth = 0): string {
  if (node.type === "string") return `"${snippet(node.text, depth ? 24 : max)}"`;
  if (!isContainer(node)) return node.text;
  const object = node.type === "object";
  if (!node.children.length) return object ? "{}" : "[]";
  if (depth) return object ? "{…}" : "[…]";
  const shown = node.children.slice(0, 4).map((child) => `${object ? `${snippet(String(child.key), 24)}: ` : ""}${previewOf(child, max, 1)}`);
  if (node.children.length > shown.length) shown.push("…");
  return object ? `{ ${shown.join(", ")} }` : `[${shown.join(", ")}]`;
}
