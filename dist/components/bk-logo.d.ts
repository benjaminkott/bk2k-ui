import { LitElement, type PropertyValues } from "lit";
/**
 * Up to two initials of a name: the first letters of its words. A name of one word counts its
 * camel-case parts: "example-hosting" → "EH", "HTML5Kit-Reference-Docs" → "HR", "myApp" → "MA",
 * "backoffice" → "B".
 */
export declare function logoInitials(name: string): string;
/**
 * The mark of a project, an organisation or a service: its logo, or else up to two initials on a
 * colour from `name`. The image always shows whole (`object-fit: contain`). The logo never crops it.
 *
 * Use `bk-avatar` for people and `bk-brand` for the name of the app itself.
 *
 * ```html
 * <bk-logo name="backoffice" src="/api/project-icon?path=…"></bk-logo>
 * ```
 *
 * The tile stays empty while the image loads. If the image fails, has no size (a 204 answer) or
 * `src` is empty, the initials show. The logo keeps the result per `src`, so a list that renders again
 * does not flicker. `name` gives the name for assistive tech; set `decorative` when the page writes the name
 * next to it. Fires no events.
 *
 * @tag bk-logo
 * @csspart image - The `<img>`.
 * @csspart initials - The initials tile.
 * @cssprop --bk-logo-size - Width and height (default from `size`: --bk-icon-sm|md|lg).
 * @cssprop --bk-logo-radius - Corner radius of the image and the tile (default --bk-radius-xs).
 * @cssprop --bk-logo-bg - Background of the initials tile (default derived from the name's hue).
 * @cssprop --bk-logo-fg - Colour of the initials (default derived from the name's hue).
 * @cssprop --bk-logo-font-weight - Weight of the initials (default --bk-weight-semibold).
 */
export declare class BkLogo extends LitElement {
    static properties: {
        name: {};
        src: {};
        size: {
            reflect: boolean;
            useDefault: boolean;
        };
        decorative: {
            type: BooleanConstructor;
        };
        state: {
            state: boolean;
        };
    };
    /** The name of the thing; gives the initials, the colour and the accessible name. */
    name: string;
    /** The image URL; the initials show if it is empty or fails to load. */
    src: string;
    /** `sm`, `md` (default) or `lg`. */
    size: "sm" | "md" | "lg";
    /** Hide from assistive tech (the name is shown next to it anyway). */
    decorative: boolean;
    private state;
    /** The role and the name: the host keeps only the attributes of the app. */
    private internals;
    constructor();
    static styles: import("lit").CSSResult[];
    private i18n;
    protected willUpdate(changed: PropertyValues<this>): void;
    private settle;
    render(): import("lit-html").TemplateResult<1>;
}
declare global {
    interface HTMLElementTagNameMap {
        "bk-logo": BkLogo;
    }
}
//# sourceMappingURL=bk-logo.d.ts.map