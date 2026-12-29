import { LitElement, type PropertyValues } from "lit";
import "#bk/i18n/parts/en/components/bk-logo.js";
import "#bk/i18n/parts/de/components/bk-logo.js";
import "#bk/i18n/parts/load/components/bk-logo.js";
/**
 * Up to two initials of a name: the first letters of its words. For a name of one word, the function uses its
 * camel-case parts: "example-hosting" → "EH", "HTML5Kit-Reference-Docs" → "HR", "myApp" → "MA",
 * "backoffice" → "B".
 */
export declare function logoInitials(name: string): string;
/**
 * The mark of a project, an organisation or a service: its logo, or else up to two initials on a
 * colour from `name`. The logo shows the whole image (`object-fit: contain`) and never crops it.
 *
 * Use `bk-avatar` for people and `bk-brand` for the name of the app itself.
 *
 * ```html
 * <bk-logo name="backoffice" src="/api/project-icon?path=…"></bk-logo>
 * ```
 *
 * `variant="tile"` gives the logo the sizes and the corners of `<bk-icon-tile>`, for example for the app icons of a store or
 * a list whose other rows start with an icon tile.
 *
 * ```html
 * <bk-item description="Invoices"><bk-logo slot="start" variant="tile" decorative name="Tallyway" src="/apps/tallyway.svg"></bk-logo>Tallyway</bk-item>
 * ```
 *
 * The tile stays empty while the image loads. If the image fails, has no size (a 204 answer) or
 * `src` is empty, the initials show. The logo stores the result for each `src`, so a list that renders again
 * does not flicker. `name` sets the name for assistive technology. Set `decorative` when the page shows the name
 * next to the logo. The element fires no events.
 *
 * @tag bk-logo
 * @csspart image - The `<img>`.
 * @csspart initials - The initials tile.
 * @cssprop --bk-logo-size - Width and height (default from `size`: --bk-icon-sm|md|lg; `variant="tile"`: --bk-control-sm|md|lg).
 * @cssprop --bk-logo-radius - Corner radius of the image and the tile (default --bk-radius-xs; `variant="tile"`: --bk-radius-md).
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
        variant: {
            reflect: boolean;
        };
        decorative: {
            type: BooleanConstructor;
        };
        state: {
            state: boolean;
        };
    };
    /** The name of the thing. The element makes the initials, the colour and the accessible name from it. */
    name: string;
    /** The image URL. The initials show if it is empty or fails to load. */
    src: string;
    /** `sm`, `md` (default) or `lg`. */
    size: "sm" | "md" | "lg";
    /** `tile`: the sizes and the corners of `<bk-icon-tile>`. Without it, the logo has the size of an icon. */
    variant: "tile" | undefined;
    /** Hides the logo from assistive technology. Use it when the page shows the name next to the logo. */
    decorative: boolean;
    private state;
    /** Sets the role and the name. The host has only the attributes of the app. */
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