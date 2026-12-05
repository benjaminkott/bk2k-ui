import { noChange } from "lit";
import { Directive, directive, PartType } from "lit/directive.js";
class CssomStyleDirective extends Directive {
  previous = /* @__PURE__ */ new Set();
  constructor(part) {
    super(part);
    if (part.type !== PartType.ATTRIBUTE || part.name !== "style" || (part.strings?.length ?? 0) > 2) {
      throw new Error("The `styleMap` directive must be the only part of a `style` attribute.");
    }
  }
  render(info) {
    return Object.entries(info).reduce((all, [name, value]) => value == null ? all : `${all}${name.includes("-") ? name : name.replace(/(?:^(webkit|moz|ms|o)|)(?=[A-Z])/g, "-$&").toLowerCase()}:${value};`, "");
  }
  update(part, [info]) {
    const style = part.element.style;
    for (const name of this.previous) {
      if (info[name] != null)
        continue;
      this.previous.delete(name);
      if (name.includes("-"))
        style.removeProperty(name);
      else
        style[name] = "";
    }
    for (const [name, value] of Object.entries(info)) {
      if (value == null)
        continue;
      this.previous.add(name);
      const important = typeof value === "string" && value.endsWith(" !important");
      if (name.includes("-") || important)
        style.setProperty(name, important ? value.slice(0, -11) : String(value), important ? "important" : "");
      else
        style[name] = String(value);
    }
    return noChange;
  }
}
const styleMap = directive(CssomStyleDirective);
export {
  styleMap
};
//# sourceMappingURL=style-map.js.map
