import { LitElement, type PropertyValues } from "lit";
import "./bk-icon.js";
import "../icons/set/chevron-right.js";
/**
 * A breadcrumb trail: plain links, and a last item for the current page.
 *
 * ```html
 * <bk-breadcrumbs><a href="/">Home</a><a href="/projects">Projects</a><span>Q3 report</span></bk-breadcrumbs>
 * ```
 *
 * A trail that moves inside the page (a folder browser) takes `<button type="button">`s instead of
 * links: they look and behave the same.
 *
 * Renders an ordered list inside a navigation landmark, separators between items, and marks the
 * last item `aria-current="page"` unless you set it elsewhere.
 *
 * i18n keys: breadcrumb (landmark name; `label` overrides).
 *
 * @tag bk-breadcrumbs
 * @slot - Links / items, one per crumb.
 * @csspart list - The `<ol>`.
 * @csspart separator - Each separator.
 * @cssprop --bk-breadcrumbs-gap - Space around separators (default --bk-space-1).
 * @cssprop --bk-breadcrumbs-fg - Link colour (default --bk-text-muted).
 * @cssprop --bk-breadcrumbs-fg-hover - Link hover colour (default --bk-text).
 * @cssprop --bk-breadcrumbs-current-fg - Current item colour (default --bk-text).
 * @cssprop --bk-breadcrumbs-separator-color - Separator colour (default --bk-text-faint).
 * @cssprop --bk-breadcrumbs-font-size - Text size (default --bk-text-sm).
 * @a11y WAI-ARIA APG breadcrumb: a `<nav>` landmark with a name (`label`, else "Breadcrumb") that holds an ordered list. The last crumb has `aria-current="page"`. The separators are decoration.
 */
export declare class BkBreadcrumbs extends LitElement {
    static shadowRootOptions: ShadowRootInit;
    static properties: {
        label: {};
        separator: {};
        items: {
            state: boolean;
        };
    };
    /** Landmark name (default: i18n `breadcrumb`). */
    label: string;
    /** Separator icon name (default `chevron-right`). */
    separator: string;
    private items;
    private i18n;
    private observer;
    /** The crumb we marked `aria-current="page"` (not one the page marked itself). */
    private marked?;
    constructor();
    connectedCallback(): void;
    disconnectedCallback(): void;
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