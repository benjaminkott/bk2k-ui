import { type JsonNode } from "./json.js";
/** True for a text that is one web address. */
export declare const isWebAddress: (text: string) => boolean;
/** The document in a string that is the JSON text of an object or an array, or undefined. */
export declare function nestedJson(text: string): JsonNode | undefined;
/** True for a text with the signs of Markdown: a heading, a list, a code fence, a table, strong text or a link. */
export declare const looksLikeMarkdown: (text: string) => boolean;
/** The readable form of a string: the document in it, or the HTML of its Markdown. Undefined for a plain text. */
export interface ReadableText {
    json?: JsonNode;
    html?: string;
}
/** The readable form of a node, built once. */
export declare function readableText(node: JsonNode): ReadableText | undefined;
/** Markdown as HTML for `bk-prose`: the rich text, code blocks and tables. */
export declare function markdownHtml(markdown: string): string;
/** The columns of an array of similar objects, or undefined: the objects share most of their keys. */
export declare function tableColumns(node: JsonNode): string[] | undefined;
/** True for an array of objects whose values are all of one type in a column, and numbers. */
export declare const isNumberColumn: (node: JsonNode, key: string) => boolean;
/** The value of a key in an object: the last one, as in `JSON.parse`. */
export declare const entryOf: (node: JsonNode, key: string) => JsonNode | undefined;
//# sourceMappingURL=json-text.d.ts.map