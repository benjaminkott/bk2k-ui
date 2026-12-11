import { Directive, type AttributePart, type PartInfo } from "lit/directive.js";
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
declare class CssomStyleDirective extends Directive {
    private previous;
    constructor(part: PartInfo);
    render(info: Readonly<StyleInfo>): string;
    update(part: AttributePart, [info]: [Readonly<StyleInfo>]): symbol;
}
/** `style=${styleMap({ "--_bk-x-pos": "0.4", inlineSize: "100%" })}`: Lit's `styleMap`, safe under a strict CSP. */
export declare const styleMap: (info: Readonly<StyleInfo>) => import("lit-html/directive.js").DirectiveResult<typeof CssomStyleDirective>;
//# sourceMappingURL=style-map.d.ts.map