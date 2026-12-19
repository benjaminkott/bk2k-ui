import { lightDom } from "./server.js";
function headingText(host) {
  const dom = lightDom(host);
  if (dom) {
    const text = Array.from(dom.children).filter((el) => el.getAttribute("slot") === "heading").map((el) => el.textContent ?? "").join(" ").replace(/\s+/g, " ").trim();
    if (text)
      return text;
  }
  return host.heading;
}
export {
  headingText
};
//# sourceMappingURL=heading-text.js.map
