/**
 * The text of the default slot of an element: its text nodes and the text of its children without a `slot`.
 * Comments do not count: a template library (Lit) puts marker comments into the light DOM, and their data
 * is not text that a user sees. The text of a child element never contains comments (`textContent` of an
 * element reads only its text nodes).
 */
export function ownText(host: Node, separator = ""): string {
  return Array.from(host.childNodes)
    .filter((n) => n.nodeType === Node.TEXT_NODE || (n.nodeType === Node.ELEMENT_NODE && !(n as Element).hasAttribute("slot")))
    .map((n) => n.textContent ?? "")
    .join(separator);
}
