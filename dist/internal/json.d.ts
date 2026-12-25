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
export declare const MAX_DEPTH = 200;
/** Reads a JSON document. Throws a `SyntaxError` for a text that is not JSON. */
export declare function parseJson(source: string): JsonNode;
/**
 * The document of a viewer: `value` as data, or `text` when `value` is undefined. Returns the root, or the text to show
 * when there is no JSON.
 */
export declare function readJson(value: unknown, text: string): JsonNode | string;
/** True for an object or an array. */
export declare const isContainer: (node: JsonNode) => boolean;
/** The path of a node as a JSON Pointer (RFC 6901): `/result/content/0`. The root is "". */
export declare function pathOf(node: JsonNode): string;
/** The node at a JSON Pointer, or undefined. As in `JSON.parse`, the last one of keys that repeat counts. */
export declare function nodeAt(root: JsonNode, path: string): JsonNode | undefined;
/** The nodes from the root to `node`, both included. */
export declare function lineage(node: JsonNode): JsonNode[];
/** The value as JavaScript data, as `JSON.parse` returns it. */
export declare const toValue: (node: JsonNode) => unknown;
/** The JSON text of a node. Numbers keep the notation of the source. */
export declare function toJson(node: JsonNode, indent?: number): string;
/** The JSON text of a node as markup for `bk-code.html`, with the class names of highlight.js. */
export declare function toJsonHtml(node: JsonNode, indent?: number): string;
/** What a copy of the node writes to the clipboard: the text of a string without quotes, else the JSON text. */
export declare const copyTextOf: (node: JsonNode) => string;
/** A value in one short line: `{ id: 7, name: "Invoice", … }`. */
export declare function previewOf(node: JsonNode, max?: number, depth?: number): string;
//# sourceMappingURL=json.d.ts.map