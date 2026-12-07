/**
 * The text of the default slot of an element: its text nodes and the text of its children without a `slot`.
 * Comments do not count: a template library (Lit) puts marker comments into the light DOM, and their data
 * is not text that a user sees. The text of a child element never contains comments (`textContent` of an
 * element reads only its text nodes).
 */
export declare function ownText(host: Node, separator?: string): string;
//# sourceMappingURL=own-text.d.ts.map