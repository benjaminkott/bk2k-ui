import { LitElement } from "lit";
import "#bk/i18n/parts/en/components/bk-shell-sites.js";
import "#bk/i18n/parts/de/components/bk-shell-sites.js";
import "#bk/i18n/parts/load/components/bk-shell-sites.js";
/**
 * A dark row of links to the other sites of an organisation, above the header of the app. Put it in
 * the `banner` slot of `<bk-shell-app>`.
 *
 * ```html
 * <bk-shell-sites slot="banner">
 *   <a href="/" aria-current="page">Commons</a>
 *   <a href="https://community.example.com">Community</a>
 *   <a slot="end" href="https://docs.example.com">Documentation</a>
 * </bk-shell-sites>
 * ```
 *
 * The links are plain `<a>` elements. Mark the site that the user is on with `aria-current="page"`.
 * Links in the `end` slot are at the end of the row: tools and the account. The row has the width
 * and the padding of the header of the app (the page width in a page without a sidebar, `--bk-app-header-width`, `--bk-app-region-padding`), so the
 * text of its links aligns with the brand in the header.
 *
 * The row is always one line. When the links do not fit (a phone), the row scrolls sideways, and
 * the links fade out at its edges. The row is a scope in the dark colours of the palette (the ink), in both themes.
 *
 * i18n keys: sites (landmark name; `label` overrides).
 *
 * @tag bk-shell-sites
 * @slot - Links to the sites, at the start of the row.
 * @slot end - Links at the end of the row: tools, the account.
 * @csspart base - The navigation landmark.
 * @csspart row - The row that contains the links and scrolls.
 * @cssprop --bk-shell-sites-bg - Background (default --bk-bg of the dark scope: the ink).
 * @cssprop --bk-shell-sites-fg - Link colour (default --bk-text-muted).
 * @cssprop --bk-shell-sites-fg-hover - Link colour on hover (default --bk-text).
 * @cssprop --bk-shell-sites-current-fg - Colour of the link with `aria-current` (default --bk-accent-text).
 * @cssprop --bk-shell-sites-height - Height of the row (default --bk-control-sm; at least --bk-target-min).
 * @cssprop --bk-shell-sites-font-size - Text size (default --bk-text-sm).
 * @cssprop --bk-shell-sites-gap - Space between the links (default --bk-space-1).
 * @cssprop --bk-shell-sites-padding-block - Space above and below the links (default --bk-space-1-5).
 * @cssprop --bk-shell-sites-padding-inline - Space beside the text of the first and the last link (default: the padding of the app header).
 * @cssprop --bk-shell-sites-link-padding - Space beside the text of a link (default --bk-space-2).
 * @a11y A `<nav>` landmark with a name (`label`, else "Sites"). The links are native links in the Tab order. The current site has `aria-current="page"`; the component also marks it with weight and colour, not with colour only.
 */
export declare class BkShellSites extends LitElement {
    static properties: {
        label: {};
    };
    /** Landmark name (default: i18n `sites`). */
    label: string;
    private i18n;
    /** The state `bk-scope`: the scope block of the tokens derives the dark colours inside the row (see :host). */
    private internals;
    constructor();
    static styles: import("lit").CSSResult[];
    render(): import("lit-html").TemplateResult<1>;
}
declare global {
    interface HTMLElementTagNameMap {
        "bk-shell-sites": BkShellSites;
    }
}
//# sourceMappingURL=bk-shell-sites.d.ts.map