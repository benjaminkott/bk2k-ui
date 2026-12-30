import { LitElement, type PropertyValues } from "lit";
import "./bk-icon.js";
import "../icons/set/chevron-right.js";
import "#bk/i18n/parts/en/components/bk-breadcrumbs.js";
import "#bk/i18n/parts/de/components/bk-breadcrumbs.js";
import "#bk/i18n/parts/load/components/bk-breadcrumbs.js";
/**
 * A breadcrumb trail: plain links, and a last item for the current page.
 *
 * ```html
 * <bk-breadcrumbs><a href="/">Home</a><a href="/projects">Projects</a><span>Q3 report</span></bk-breadcrumbs>
 * ```
 *
 * The crumbs are links of the app. The element resolves their `href` with the link resolver (`setLinkResolver()` in
 * `@bk2k/ui/links.js`) and stores the raw value in `data-bk-href`, so the app writes a raw path. A plain
 * click (or Enter) on a crumb fires `navigate` on its `<a>`, with the same rule as the other elements with `href`.
 *
 * A trail that moves inside the page (a folder browser) uses `<button type="button">` elements instead of
 * links. They look and behave the same.
 *
 * With `nowrap`, the trail stays on one row. The crumbs before the current one shrink first and end with an ellipsis.
 * The current crumb keeps its full text up to `--bk-breadcrumbs-current-max` of the row. The separators keep their size.
 *
 * The element renders an ordered list inside a navigation landmark, with separators between the items.
 * It sets `aria-current="page"` on the last item, unless you set it on another item.
 *
 * i18n keys: breadcrumb (landmark name; `label` overrides).
 *
 * @tag bk-breadcrumbs
 * @slot - Links or items, one for each crumb.
 * @fires navigate - The user makes a plain click on a crumb link (`detail.href`). Bubbles, composed, cancelable: `preventDefault()` stops the browser.
 * @csspart list - The `<ol>`.
 * @csspart separator - Each separator.
 * @cssprop --bk-breadcrumbs-gap - Space around separators (default --bk-space-1).
 * @cssprop --bk-breadcrumbs-fg - Link colour (default --bk-text-muted).
 * @cssprop --bk-breadcrumbs-fg-hover - Link hover colour (default --bk-text).
 * @cssprop --bk-breadcrumbs-current-fg - Current item colour (default --bk-text).
 * @cssprop --bk-breadcrumbs-separator-color - Separator colour (default --bk-text-faint).
 * @cssprop --bk-breadcrumbs-current-max - With `nowrap`, the largest width of the current crumb, a part of the row (default 60%).
 * @cssprop --bk-breadcrumbs-font-size - Text size (default --bk-text-sm).
 * @a11y WAI-ARIA APG breadcrumb: a `<nav>` landmark with a name (`label`, else "Breadcrumb") that contains an ordered list. The last crumb has `aria-current="page"`. The separators are decoration.
 */
export declare class BkBreadcrumbs extends LitElement {
    static shadowRootOptions: ShadowRootInit;
    static properties: {
        label: {};
        separator: {};
        nowrap: {
            type: BooleanConstructor;
            reflect: boolean;
            useDefault: boolean;
        };
        items: {
            state: boolean;
        };
    };
    /** Landmark name (default: i18n `breadcrumb`). */
    label: string;
    /** Separator icon name (default `chevron-right`). */
    separator: string;
    /** Keeps the trail on one row: the crumbs before the current one shrink to an ellipsis. */
    nowrap: boolean;
    private items;
    private i18n;
    private observer;
    /** When an app writes a new `href` on a crumb, the element resolves the crumb again. */
    private hrefs;
    /** The crumb that the element marked `aria-current="page"` (not one that the page marked itself). */
    private marked?;
    constructor();
    /** A click on a crumb link fires `navigate` on the link. */
    private onClick;
    connectedCallback(): void;
    disconnectedCallback(): void;
    /** Writes the resolved `href` into the crumb links. */
    private resolveCrumbs;
    private readItems;
    static styles: import("lit").CSSResult[];
    protected updated(changed: PropertyValues): void;
    render(): import("lit-html").TemplateResult<1>;
}
declare global {
    interface HTMLElementTagNameMap {
        "bk-breadcrumbs": BkBreadcrumbs;
    }
}
//# sourceMappingURL=bk-breadcrumbs.d.ts.map