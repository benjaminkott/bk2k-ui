function ownText(host, separator = "") {
  return Array.from(host.childNodes).filter((n) => n.nodeType === Node.TEXT_NODE || n.nodeType === Node.ELEMENT_NODE && !n.hasAttribute("slot")).map((n) => n.textContent ?? "").join(separator);
}
export {
  ownText
};
//# sourceMappingURL=own-text.js.map
