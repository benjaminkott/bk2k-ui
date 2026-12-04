import { noChange } from "lit";
import { Directive, directive, PartType, type AttributePart, type PartInfo } from "lit/directive.js";
import type { StyleInfo } from "lit/directives/style-map.js";

export type { StyleInfo };

/**
 * Sets the properties of a `style` attribute through the CSSOM, also on the first render.
 *
 * A strict CSP (`style-src 'self'` without 'unsafe-inline') blocks every inline style attribute. Lit's `styleMap` writes
 * the attribute as a string on the first render, so the CSP drops the first values. This directive takes the same
 * `StyleInfo` (camel case or dashed names, custom properties, `!important`) and always calls the CSSOM, which the CSP
 * allows. On the server it renders the attribute: the browser renders over it.
 */
class CssomStyleDirective extends Directive {
  private previous = new Set<string>();

  constructor(part: PartInfo) {
    super(part);
    if (part.type !== PartType.ATTRIBUTE || part.name !== "style" || (part.strings?.length ?? 0) > 2) {
      throw new Error("The `styleMap` directive must be the only part of a `style` attribute.");
    }
  }

  render(info: Readonly<StyleInfo>) {
    return Object.entries(info).reduce((all, [name, value]) => value == null ? all
      : `${all}${name.includes("-") ? name : name.replace(/(?:^(webkit|moz|ms|o)|)(?=[A-Z])/g, "-$&").toLowerCase()}:${value};`, "");
  }

  override update(part: AttributePart, [info]: [Readonly<StyleInfo>]) {
    const style = (part.element as HTMLElement).style as CSSStyleDeclaration & Record<string, string>;
    for (const name of this.previous) {
      if (info[name] != null) continue;
      this.previous.delete(name);
      if (name.includes("-")) style.removeProperty(name);
      else style[name] = "";
    }
    for (const [name, value] of Object.entries(info)) {
      if (value == null) continue;
      this.previous.add(name);
      const important = typeof value === "string" && value.endsWith(" !important");
      if (name.includes("-") || important) style.setProperty(name, important ? value.slice(0, -11) : String(value), important ? "important" : "");
      else style[name] = String(value);
    }
    return noChange;
  }
}

/** `style=${styleMap({ "--_bk-x-pos": "0.4", inlineSize: "100%" })}`: Lit's `styleMap`, safe under a strict CSP. */
export const styleMap = directive(CssomStyleDirective);
