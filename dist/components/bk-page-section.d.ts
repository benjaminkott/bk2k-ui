import { type PropertyValues } from "lit";
import { BkElement } from "../internal/element.js";
export type PageSectionWidth = "narrow" | "default" | "wide" | "prose" | "full";
export type PageSectionBand = "ink" | "canvas" | "accent" | "accent-2" | "accent-3";
export type PageSectionSize = "sm" | "md" | "lg";
/**
 * A band of a page: it runs edge to edge (background, a line above it) and limits its content to one
 * of the shared widths.
 *
 * A page is a row of sections: a hero, a feature row, a page head on its own background.
 * The footer of `<bk-shell-app>` also has sections (links, legal row).
 *
 * ```html
 * <bk-page-section width="wide" layer="sunken">…hero…</bk-page-section>
 * <bk-page-section>…content in the page width…</bk-page-section>
 * ```
 *
 * `width="prose"` is a reading width: the column is `--bk-measure-prose` wide, measured at the body font size, the same
 * width as the lines of `<bk-prose>`. Use it for a legal page or an article. The head, a notice (`bk-alert`) and the text
 * then share one column and its edges.
 *
 * The widths are global tokens, so sections of the same width align with each other on every
 * page. A section that is wider or narrower uses `width`. In the footer of
 * `<bk-shell-app>` every section has the line and the spacing of the footer.
 *
 * A section can have a head over its content: an eyebrow, a heading and a lead text, with actions
 * at the end of the row. The head has a readable line length and a space to the content.
 *
 * ```html
 * <bk-page-section heading="Everything between a push and production." description="One pipeline for the whole way.">
 *   <bk-text slot="eyebrow" variant="eyebrow" tone="accent">Features</bk-text>
 *   <bk-link slot="actions" href="/features">All features</bk-link>
 *   <bk-grid>…</bk-grid>
 * </bk-page-section>
 * ```
 *
 * `layout="split"` puts the head (eyebrow, heading, description, actions) in a column at the start, about one third of
 * the width, and the content in a column at the end. Use it for a feature list or questions beside a short introduction.
 * When the width of the section is less than `--bk-page-section-split-breakpoint`, the head is above the content, as
 * in the default `layout="stack"`. The heading stays the heading of the section. An `aside` is beside the content
 * in the end column. With `align="center"` the head of a split section stays at the start, and only the content is centred.
 *
 * ```html
 * <bk-page-section layout="split" heading="Why teams switch" description="Three reasons from the people who use it.">
 *   <bk-stack>…three features…</bk-stack>
 * </bk-page-section>
 * ```
 *
 * `size` sets the space above and below the content. `md` (default) is the section space
 * (`--bk-space-section`, the knob `--bk-section-scale` scales it). `sm` is a short band: a legal row
 * of a footer, a row of logos, results under a filter bar. `lg` is a larger band.
 *
 * ```html
 * <bk-page-section size="sm">…a row of logos…</bk-page-section>
 * ```
 *
 * Sections in a row on the same background (the same `layer`, or the same `band` and `variant`)
 * read as one area: the second one has no space above, so the space between them is one section
 * space. A section after a `<bk-page-hero>` without a `--bk-page-hero-bg` and without a background photo joins the hero in the same
 * way. A joined section with a head starts a new topic: it keeps its full space above the head, as a section on
 * another background does. The two bands then read as two bands. `--bk-page-section-joined-space` sets a smaller space. A section with the `hidden`
 * attribute (a view that the app switched off) does not count: the section after it joins the one before it. Only the
 * attribute counts; a section that CSS hides (`display: none`) still joins. A `sticky`
 * section, or a section with a `--bk-page-section-bg`, `--bk-page-section-backdrop`, `--bk-page-section-border` or
 * `--bk-page-section-padding-block` (its own, or one that a container sets, like the footer of
 * `<bk-shell-app>`), is separate: a flush picture keeps the full space on both sides.
 *
 * `band` makes the section a band in a colour of the palette (see applyPalette): the section
 * becomes a scope, and everything in it (text, cards, buttons, fields) uses colours that have enough contrast on
 * the band, in both themes.
 *
 * - `ink`: a dark band in the ink colour (the dark page). `canvas`: a light band (the light page).
 * - `accent`, `accent-2`, `accent-3`: a deep band in that colour (`variant="solid"`, the default),
 *   or a tint of it that follows the theme (`variant="soft"`: pale in light, dark in dark). `ink`
 *   also has `variant="soft"`: a tint of the ink.
 *
 * ```html
 * <bk-page-section band="ink">…a dark band…</bk-page-section>
 * <bk-page-section band="accent-2" variant="soft">…a pale band…</bk-page-section>
 * ```
 *
 * The `breadcrumbs` slot shows the trail of the page at the top of the section. The trail is always
 * in the page width with the same space above it, whatever the width and the padding of the
 * section, so it is in the same place on every page. Use it in the first section of a page.
 *
 * `sticky` keeps the section at the top while the page scrolls under it, right below the header
 * of `<bk-shell-app>`: a band of tabs or a toolbar for the page. It has an opaque background in the
 * colour of the page (`--bk-app-bg`; with `layer`, the layer's), a line below and less space above and below.
 * Directly after a section or a hero on the same background, the sticky band is the toolbar of that content: it
 * moves up to the space between a head and its content (`--bk-page-section-toolbar-space`), not two band spaces.
 *
 * `divider` draws a hairline below the band, over the full width of the band: the line between the head band of a
 * page and its content. `--bk-page-section-divider` sets its colour. A `sticky` band keeps the line while it sticks.
 * `--bk-page-section-border` is a different line: it is above the section.
 *
 * An `aside` is beside the content and stays in view while the content scrolls past: the
 * parts of an article, filters of a long list. The aside is at the start (`aside-position="end"`:
 * at the end, for example a table of contents beside a docs article). When both do not fit side by
 * side, the aside is above the content and does not stick.
 *
 * ```html
 * <bk-page-section width="narrow">
 *   <bk-nav-toc slot="aside" for="text"></bk-nav-toc>
 *   <bk-prose id="text">…</bk-prose>
 * </bk-page-section>
 * ```
 *
 * By default the content has the width of the section, and the aside extends past it. A tool page in a
 * row of bands has the same edges as the other bands when `--bk-page-section-aside-outset: 0px` puts the
 * aside inside the width. The content uses the rest of the width, and the head starts at the same edge as in the
 * other bands.
 *
 * ```css
 * .tool { --bk-page-section-aside-outset: 0px; }
 * ```
 *
 * `align="center"` centres the band: the head (eyebrow, heading, description, actions) and the content. Text is
 * centred, every wrapped row of a `bk-cluster` is centred, and the items of a `bk-stack` are centred. A `bk-stat` centres
 * its value, label and change; a `bk-testimonial` centres its mark, quote and person. A block that
 * is not in a stack (a table, a grid of cards) uses the full width. Use it for a row of category links or buttons
 * below a hero, or an introduction under a centred heading. The default is `start`.
 *
 * ```html
 * <bk-page-section align="center" heading="Find your model">
 *   <bk-cluster><bk-button>Home</bk-button><bk-button>Garden</bk-button></bk-cluster>
 * </bk-page-section>
 * ```
 *
 * @slot - The content, in the section's width.
 * @slot breadcrumbs - The trail of the page (`<bk-breadcrumbs>`), at the top, in the page width.
 * @slot aside - Content beside the content, at the start or at the end (`aside-position`); it sticks while the page scrolls.
 * @slot eyebrow - Small content above the heading (a `<bk-text variant="eyebrow">`, a `<bk-chip>`).
 * @slot heading - Inline content of the heading, instead of the `heading` attribute.
 * @slot description - Rich lead text, instead of the `description` attribute.
 * @slot actions - Links or buttons at the end of the head row.
 * @csspart inner - The box in the section's width.
 * @csspart head - The head: titles and actions.
 * @csspart heading - The heading.
 * @csspart description - The lead text.
 * @csspart actions - Wrapper of the actions.
 * @csspart aside - The column of the aside.
 * @csspart breadcrumbs - The box of the trail.
 * @cssprop --bk-page-section-backdrop - Background layers over the background of the band: a pattern, a gradient or an image (default none). Draw it with the colours `--bk-backdrop-line`, `--bk-backdrop-tint` and `--bk-backdrop-veil` (recipes in USAGE.md, "Backdrops"). Content on the band keeps the colour of the band as its ground.
 * @cssprop --bk-page-section-bg - Background (default transparent; `layer` sets the layer's; `sticky`: opaque, --bk-app-bg or the layer's).
 * @cssprop --bk-page-section-border - Line above the section, a border value (default none; in the app shell footer the footer line).
 * @cssprop --bk-page-section-padding-block - Space above and below the content, for every size (default: the token of the size; `sticky`: --bk-space-2).
 * @cssprop --bk-page-section-padding-block-sm - Space above and below the content of `size="sm"` (default --bk-space-6).
 * @cssprop --bk-page-section-padding-block-md - Space above and below the content of `size="md"` (default --bk-space-section).
 * @cssprop --bk-page-section-padding-block-lg - Space above and below the content of `size="lg"` (default 1.5 × --bk-space-section).
 * @cssprop --bk-page-section-joined-space - Space above the head of a section that joins the section or the hero before it, counted from the content before it (default the space below the band before it plus the space above this section: the full space on both sides; with `size="sm"` 1.5 × --bk-page-section-gap, the space of a group).
 * @cssprop --bk-page-section-toolbar-space - Space between the content of the band before a `sticky` band and the content of the sticky band, when both are on the same background (default --bk-page-section-gap, the space between a head and its content).
 * @cssprop --bk-page-section-sticky-top - Offset from the top of `sticky` (default --bk-shell-app-sticky-top, the header height in the app shell, else 0).
 * @cssprop --bk-page-section-divider - Colour of the line below the band with `divider` (default --bk-line).
 * @cssprop --bk-page-section-sticky-border - Line below `sticky`, a border value (default --bk-layer-sticky-border, hairline).
 * @cssprop --bk-page-section-gap - Space between the head and the content (default 3 × --bk-page-space, else --bk-space-8).
 * @cssprop --bk-page-section-titles-gap - Space between the eyebrow, the heading and the description (default --bk-page-space, else --bk-space-lines).
 * @cssprop --bk-page-section-split-head-width - Width of the head column of `layout="split"` (default one third of the width, less the gap).
 * @cssprop --bk-page-section-split-gap - Space between the head column and the content column of `layout="split"` (default --bk-page-section-gap).
 * @cssprop --bk-page-section-split-breakpoint - Narrowest content width of `layout="split"` with two columns; below it the head goes above the content (default --bk-width-narrow).
 * @cssprop --bk-page-section-measure - Longest line of the head, a length (default none: the heading and the lead text use their own measures).
 * @cssprop --bk-page-section-heading-measure - Longest line of the heading, in ch of the heading size (default --bk-measure-heading, 36ch).
 * @cssprop --bk-page-section-description-measure - Longest line of the lead text, in ch of its size (default --bk-measure-lead, 56ch).
 * @cssprop --bk-page-section-heading-size - Heading size (default --bk-type-h2; `level="1"`: --bk-type-h1).
 * @cssprop --bk-page-section-heading-weight - Heading weight (default --bk-weight-heading).
 * @cssprop --bk-heading-rule - Thickness of a rule under the heading, a knob of the app (default 0: no rule). With `-length`, `-start`, `-mid`, `-end`, `-gap`, `-dash` and `-track`. See "Look of an app" in BUILDING.md.
 * @cssprop --bk-page-section-description-fg - Colour of the lead text (default --bk-text-muted).
 * @cssprop --bk-page-section-aside-width - Width of the aside (default --bk-width-sidebar).
 * @cssprop --bk-page-section-aside-gap - Space between the aside and the content (default --bk-space-section).
 * @cssprop --bk-page-section-aside-outset - How far the aside extends past the width of the section (default the width of the aside plus the gap: the content has the width of the section; 0px: the aside and the content share the width).
 * @cssprop --bk-page-section-aside-top - Space above the aside while it sticks (default --bk-space-6, below the app shell header).
 * @cssprop --bk-page-section-breadcrumbs-top - Space above the trail (default --bk-space-6).
 * @cssprop --bk-page-section-breadcrumbs-gap - Space between the trail and the content (default --bk-space-8).
 * @cssprop --bk-page-section-band-lightness - Lightness (OKLCH L) of a solid accent band (default 0.4; the text in it has enough contrast up to 0.45).
 * @cssprop --bk-page-section-band-soft-lightness - Lightness of a soft band in the light theme (default 0.95).
 * @cssprop --bk-page-section-band-soft-dark-lightness - Lightness of a soft band in the dark theme (default 0.22).
 * @cssprop --bk-page-section-band-soft-chroma - Share of the colour's chroma in a soft band, in both themes (default 0.2).
 * @cssprop --bk-page-section-padding-inline - Space beside the content, inside the width (default --bk-space-6).
 * @cssprop --bk-page-section-width-narrow - Content width of `narrow` (default --bk-width-narrow).
 * @cssprop --bk-page-section-width-default - Content width of `default` (default --bk-width-page).
 * @cssprop --bk-page-section-width-prose - Content width of `prose` (default --bk-measure-prose, in ch of the body font size).
 * @cssprop --bk-page-section-width-wide - Content width of `wide` (default --bk-width-wide).
 *
 * @tag bk-page-section
 * @a11y The heading is a `heading` of `level` (default 2), also with rich markup in the `heading` slot.
 */
export declare class BkPageSection extends BkElement {
    static properties: {
        width: {
            reflect: boolean;
            useDefault: boolean;
        };
        layer: {
            reflect: boolean;
        };
        band: {
            reflect: boolean;
        };
        variant: {
            reflect: boolean;
            useDefault: boolean;
        };
        sticky: {
            type: BooleanConstructor;
            reflect: boolean;
        };
        divider: {
            type: BooleanConstructor;
            reflect: boolean;
        };
        size: {
            reflect: boolean;
            useDefault: boolean;
        };
        align: {
            reflect: boolean;
            useDefault: boolean;
        };
        layout: {
            reflect: boolean;
            useDefault: boolean;
        };
        asidePosition: {
            attribute: string;
            reflect: boolean;
            useDefault: boolean;
        };
        heading: {};
        level: {
            type: NumberConstructor;
            reflect: boolean;
            useDefault: boolean;
        };
        description: {};
        joined: {
            state: boolean;
        };
    };
    /** Width of the content: `narrow` (reading), `default` (the page), `wide`, `full` (edge to edge). */
    width: PageSectionWidth;
    /** Background from an elevation layer; unset: transparent, the page shows through. */
    layer: "base" | "sunken" | "raised" | undefined;
    /** A band in a colour of the palette; the section becomes a scope (see the description). */
    band: PageSectionBand | undefined;
    /** With `band`: `solid` (default, deep) or `soft` (a pale tint). */
    variant: "solid" | "soft";
    /** Stays at the top (below the app shell header) while the page scrolls. */
    sticky: boolean;
    /** A hairline below the band, over the full width of the band. A `sticky` band keeps it while it sticks. */
    divider: boolean;
    /** Space above and below the content: `sm` (a short band), `md` (default, the section space), `lg`. */
    size: PageSectionSize;
    /** Alignment of the head and the content: `start` (default) or `center`. */
    align: "start" | "center";
    /** Place of the head: `stack` (default, above the content) or `split` (a column at the start, the content beside it). */
    layout: "stack" | "split";
    /** Side of the aside: `start` (default) or `end`. Where both do not fit, the aside goes above the content. */
    asidePosition: "start" | "end";
    /** Plain-text heading of the head (the `heading` slot takes rich inline content instead). */
    heading: string;
    /** Heading level (default 2). */
    level: 1 | 2 | 3 | 4 | 5 | 6;
    /** Lead text under the heading. */
    description: string;
    private slots;
    /** The plain text of the heading: the text of the `heading` slot (also with markup), else the `heading` attribute. Read-only. */
    get headingText(): string;
    constructor();
    static styles: import("lit").CSSResult[];
    /** The section is a scope while it is a band, so the section derives the colours of the band in it. */
    private internals;
    /**
     * The band before it on the same background (`sm`, `md`, `lg` of a section, or `hero`), or null:
     * no space above (see `.joined`).
     */
    private joined;
    private measurements;
    /** The next section when this one connected: it compares its background with this one's again. */
    private nextSection;
    /**
     * What the background of the section depends on, or null when it is separate (sticky, an own
     * background or line). Sections with the same key in a row read as one area.
     */
    private get surfaceKey();
    /** The key of the background without the sticky band: a sticky band without a layer of its own has the page colour. */
    private get areaKey();
    private static key;
    /** The key of a `bk-page-hero`: the page background, or null with a background of its own. */
    private static heroKey;
    /** The next band that shows: a hidden one (a view that the app switched off) does not join. */
    private static sectionAfter;
    static get observedAttributes(): string[];
    attributeChangedCallback(name: string, old: string | null, value: string | null): void;
    connectedCallback(): void;
    disconnectedCallback(): void;
    protected updated(changed: PropertyValues): void;
    protected settling(): Promise<void>;
    /** The kind of the band before it when it has the same background (see `joined`), else null. */
    private joinsPrevious;
    /** The kind of the band before a sticky band when it is on the same background (the sticky band is its toolbar), else null. */
    private toolbarOf;
    protected willUpdate(changed: PropertyValues<this>): void;
    render(): import("lit-html").TemplateResult<1>;
}
declare global {
    interface HTMLElementTagNameMap {
        "bk-page-section": BkPageSection;
    }
}
//# sourceMappingURL=bk-page-section.d.ts.map