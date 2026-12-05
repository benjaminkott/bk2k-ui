import { lightDom } from "./server.js";
/**
 * The plain text of a heading: the text of the elements in the `heading` slot, else the `heading`
 * attribute. The slot wins, as in the rendering. The function reads the light DOM, so it works before
 * the first render. On the server it returns the attribute.
 */
export function headingText(host) {
    const dom = lightDom(host);
    if (dom) {
        const text = Array.from(dom.children)
            .filter((el) => el.getAttribute("slot") === "heading")
            .map((el) => el.textContent ?? "")
            .join(" ")
            .replace(/\s+/g, " ")
            .trim();
        if (text)
            return text;
    }
    return host.heading;
}
//# sourceMappingURL=heading-text.js.map