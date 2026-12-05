import { LitElement, type PropertyValues } from "lit";
import "./bk-checkbox.js";
export type { NavigateDetail } from "../internal/link.js";
/**
 * A surface that groups related content. Fill the slots you need; empty ones take no space.
 *
 * With `href` the whole card is a link: a link covers the card, so a click anywhere opens it. Its
 * name is `label`, else the heading, else the card's text. Buttons can still sit on the card: the
 * header `actions`, the `footer`, the media overlays and body elements with `data-card-control` (a
 * scrolling list, a form) lie above the link and work on their own. Tab reaches the link first. For
 * a plain title set `heading` (and `level`); the `header` slot takes rich markup instead.
 * `description` adds a muted line directly under the heading, like the description of a chart or a
 * `bk-panel`. The `header` slot replaces the heading and the description.
 *
 * Media: `media-ratio` fixes the aspect ratio of the media region (the media covers it).
 * `media-position="start"` or `"end"` puts the media beside the content: a teaser in a list of
 * rows. The card is then a size container and takes the width of its container. Below 30rem the
 * card puts the media on top again.
 * `media-start` and `media-end` put badges or buttons in the top corners over the media,
 * `media-bottom-start` and `media-bottom-end` in the bottom corners. `media-bottom` is a strip
 * across the bottom edge of the media, from edge to edge: a bar with a name, a note. An overlay
 * item with `data-reveal` shows only while the card is hovered or holds focus (always on touch
 * screens): a favourite star stays, the delete button next to it shows on hover.
 * A hidden item takes no space, so a visible item sits flush in the corner. It stays in the Tab
 * order: when it gets focus, the card holds focus and shows it.
 *
 * A linked card says that it opens with an arrow in `actions` that has `data-reveal`
 * (`<bk-icon slot="actions" name="arrow-forward" data-reveal>`): it shows on hover or focus and
 * keeps its room, so the heading never wraps anew; a click on it opens the card.
 *
 * `tone` tints the card (soft background, tone border), `selected` marks a chosen card in a grid
 * of cards. There is no coloured bar on one edge: a card shows its meaning with its whole border.
 * `selected` alone is visual only. Give the state to assistive technology too: an `aria-selected` row or option,
 * `aria-current`, or the name.
 *
 * `selectable` adds a checkbox for `selected`: in the top start corner of the media, else at the
 * start of the header row. The user checks it to choose the card, for example to delete several
 * pictures of a gallery. A change fires `change`; read `selected`. The name of the checkbox is
 * "Select" and the name of the card (`select-label` changes it).
 *
 * Rows under a start visual line up with the header: a `<bk-item>` with a visual in the body (in a `<bk-item-group>`)
 * takes the width of the `start` column for its visual and the gap of the header. Its visual centres under the visual of
 * the header, and its text starts where the heading starts. A row with a hover background (`href` outside a `divided`
 * group, a selectable or an unread row) keeps its inline padding and so moves in by that padding.
 *
 * `busy` marks a card that reloads (a filter changed): the content stays, a veil with a spinner covers it and it
 * cannot be used until the new data is there. The veil shows after `--bk-loading-delay` (a fast reload does not
 * flash) and stays at least `--bk-loading-min`. The card sets `aria-busy` at once and announces the text (`busy-label`) once.
 *
 * @slot media - Full-bleed media on top (image, video, preview).
 * @slot media-start - Badges or buttons over the top start corner of the media.
 * @slot media-end - Badges or buttons over the top end corner of the media.
 * @slot media-bottom-start - Badges or buttons over the bottom start corner of the media.
 * @slot media-bottom-end - Badges or buttons over the bottom end corner of the media.
 * @slot media-bottom - A strip across the bottom edge of the media, from edge to edge.
 * @slot start - Leading visual of the header, before the heading: a `<bk-icon>` or `<bk-icon-tile>` that shows what the card is about.
 * @slot eyebrow - A row above the heading: what the card belongs to (a project and its path, a category), a status at its
 *   end with a `<bk-bar>`. Not interactive: with `href` a click there opens the card.
 * @slot header - Rich title content (a heading with a chip, a link). Replaces `heading` and `description`. A heading
 *   element (`h1`–`h6`, `role="heading"`) in it gets the card's heading type.
 * @slot actions - Buttons or chips at the end of the header row.
 * @slot - Body.
 * @slot footer - Bottom row: actions sit at the end; block content (`div`, `p`, `bk-stack`, `bk-bar`,
 *   `bk-composer`) fills the row. Something at the start and actions at the end: `<bk-bar slot="footer">`.
 * @csspart base - The card box.
 * @csspart busy - The veil of a `busy` card.
 * @csspart link - The link that covers a card with `href`.
 * @csspart media - Media wrapper.
 * @csspart media-start - Wrapper of the `media-start` overlay.
 * @csspart media-end - Wrapper of the `media-end` overlay.
 * @csspart media-bottom-start - Wrapper of the `media-bottom-start` overlay.
 * @csspart media-bottom-end - Wrapper of the `media-bottom-end` overlay.
 * @csspart media-bottom - Wrapper of the `media-bottom` strip.
 * @csspart select - The checkbox of a `selectable` card.
 * @csspart eyebrow - The row above the header.
 * @csspart header - Header row (title and actions).
 * @csspart start - Wrapper of the `start` visual in the header row.
 * @csspart actions - Actions wrapper in the header row.
 * @csspart heading - The heading rendered from `heading`.
 * @csspart description - The line rendered from `description`, under the heading.
 * @csspart body - Body wrapper.
 * @csspart footer - Footer wrapper.
 * @cssprop --bk-card-bg - Background (default --bk-layer-raised-bg; `flat`: --bk-layer-sunken-bg).
 * @cssprop --bk-card-fg - Text colour (default --bk-text).
 * @cssprop --bk-card-body-fg - Body text colour (default --bk-card-fg). Set it to --bk-text-muted for description-style cards.
 * @cssprop --bk-card-border - Border colour (default --bk-layer-raised-border).
 * @cssprop --bk-card-border-width - Border width (default 1px).
 * @cssprop --bk-card-radius - Corner radius (default --bk-radius-container, else --bk-radius-lg).
 * @cssprop --bk-card-shadow - Shadow (default --bk-layer-raised-shadow; `elevated`: --bk-layer-overlay-shadow).
 * @cssprop --bk-card-shadow-hover - Shadow of a card with `href` on hover (default --bk-layer-overlay-shadow).
 * @cssprop --bk-card-border-hover - Border colour of a card with `href` on hover (default --bk-line-mid).
 * @cssprop --bk-card-padding - Inner padding of `padding="md"`, the default (default --bk-space-5).
 * @cssprop --bk-card-padding-sm - Inner padding of `padding="sm"` (default --bk-space-3).
 * @cssprop --bk-card-media-ratio - Aspect ratio of the media region (default auto; `media-ratio` sets it per card).
 * @cssprop --bk-card-media-fit - object-fit of the media in a fixed ratio (default cover; contain shows all of it).
 * @cssprop --bk-card-media-bg - Background behind the media (default transparent).
 * @cssprop --bk-card-media-size - Width of the media beside the content, with `media-position` (default 33%).
 * @cssprop --bk-card-overlay-inset - Distance of the media overlays from the media edges (default --bk-space-2).
 * @cssprop --bk-card-overlay-gap - Gap between items in a media overlay (default --bk-space-1).
 * @cssprop --bk-card-select-bg - Background behind the checkbox of a `selectable` card over the media (default --bk-layer-overlay-bg).
 * @cssprop --bk-card-tone-bg - Tint over the background with `tone` (default --bk-{tone}-soft). The card also sets it as `--bk-ground-tint`, so a diagram in the card takes it.
 * @cssprop --bk-card-tone-border - Border colour with `tone` (default 22 % of --bk-{tone}-solid mixed into --bk-line).
 * @cssprop --bk-card-selected-border - Border and ring colour of a `selected` card (default --bk-accent-solid).
 * @cssprop --bk-card-gap - Gap between header, body and footer (default --bk-space-3).
 * @cssprop --bk-card-text-align - Alignment of the text (default start; center for a plan or a person).
 * @cssprop --bk-card-footer-justify - Place of the actions in the footer (default flex-end; center under centred text).
 * @cssprop --bk-card-header-divider - Line under the header, edge to edge (a border value; default none).
 * @cssprop --bk-card-header-min - Room the heading keeps beside the actions; with less, the actions go under it (default 6rem).
 * @cssprop --bk-card-header-padding-end - Space between header content and that line (default 0).
 * @cssprop --bk-card-footer-divider - Line over the footer, edge to edge (a border value; default none).
 * @cssprop --bk-card-footer-padding-start - Space between that line and the footer content (default 0).
 * @cssprop --bk-card-heading-size - Heading size (default --bk-type-lead).
 * @cssprop --bk-card-heading-weight - Heading weight (default --bk-weight-semibold).
 * @cssprop --bk-card-description-color - Colour of the description (default --bk-text-muted).
 * @cssprop --bk-card-description-size - Size of the description (default --bk-type-small).
 * @cssprop --bk-card-icon-color - Colour of an icon in the `start` slot (default --bk-text-muted).
 * @cssprop --bk-busy-bg - Veil of a `busy` card (default --bk-layer-base-bg at 60 %).
 * @cssprop --bk-busy-fg - Spinner colour of the veil (default --bk-text-muted).
 * @fires {Event} change - The user checked or cleared the checkbox of a `selectable` card; read `selected`.
 *
 * @fires {CustomEvent<NavigateDetail>} navigate - A plain click on the link (primary button, no modifier key, no other `target`, no `download`); `detail.href` is the resolved address. Bubbles, composed; cancelable: `preventDefault()` stops the browser, and the router of the app takes over.
 * @tag bk-card
 */
export declare class BkCard extends LitElement {
    static properties: {
        padding: {
            reflect: boolean;
            useDefault: boolean;
        };
        variant: {
            reflect: boolean;
            useDefault: boolean;
        };
        href: {};
        label: {};
        heading: {};
        description: {};
        level: {
            type: NumberConstructor;
        };
        tone: {
            reflect: boolean;
        };
        selected: {
            type: BooleanConstructor;
            reflect: boolean;
        };
        selectable: {
            type: BooleanConstructor;
            reflect: boolean;
        };
        selectLabel: {
            attribute: string;
        };
        mediaRatio: {
            attribute: string;
            reflect: boolean;
        };
        mediaPosition: {
            attribute: string;
            reflect: boolean;
            useDefault: boolean;
        };
        busy: {
            type: BooleanConstructor;
            reflect: boolean;
        };
        busyLabel: {
            attribute: string;
        };
        startSize: {
            state: boolean;
        };
    };
    /** Inner padding: `none`, `sm`, `md` (default). `none` frees the body only: the header, the eyebrow and the footer keep the padding, and the first and last column of a `<bk-table>` line up with them. */
    padding: "none" | "sm" | "md";
    /** `outlined` (default), `elevated` (shadow, no border), `flat` (subtle fill, no border). */
    variant: "outlined" | "elevated" | "flat";
    /** Turns the whole card into a link. */
    href: string | undefined;
    /** Name of the link of a card with `href` (default: the heading, else the card's text). */
    label: string | undefined;
    /** Plain-text heading shown in the header region (the `header` slot overrides it). */
    heading: string;
    /** Plain-text line under the heading, in the muted colour (the `header` slot overrides it). */
    description: string;
    /** Heading level of `heading` (default 3). */
    level: 1 | 2 | 3 | 4 | 5 | 6;
    /** Tints the card: soft background and tone border. Unset (default): no tint. */
    tone: "neutral" | "accent" | "info" | "success" | "warning" | "danger" | "attention" | undefined;
    /** Marks the card as chosen: accent border and ring. */
    selected: boolean;
    /** Shows a checkbox for `selected`. */
    selectable: boolean;
    /** Name of the checkbox of a `selectable` card (default: i18n `selectItem` with the name of the card). */
    selectLabel: string | undefined;
    /** Aspect ratio of the media region, a CSS aspect-ratio (`4/3`, `16/9`, `1`). */
    mediaRatio: string | undefined;
    /** Place of the media: `top` (default), or `start`/`end` beside the content where the card has room. */
    mediaPosition: "top" | "start" | "end";
    /** The content reloads: a veil with a spinner covers it and it is inert. The veil waits for `--bk-loading-delay`. */
    busy: boolean;
    /** Text announced when the veil shows (default: i18n `loading`). */
    busyLabel: string | undefined;
    /** The width of the `start` visual in the header, in px; the rows of the body take it for their visual. */
    private startSize;
    private slots;
    private i18n;
    private busyState;
    private links;
    private sizes;
    private observed;
    constructor();
    static styles: import("lit").CSSResult[];
    /** Rows line up with the header only under a start visual that is the first item of the header, with a padded body. */
    private get alignsRows();
    protected updated(changed: PropertyValues): void;
    connectedCallback(): void;
    disconnectedCallback(): void;
    private onSelect;
    render(): import("lit-html").TemplateResult<1>;
}
declare global {
    interface HTMLElementTagNameMap {
        "bk-card": BkCard;
    }
}
//# sourceMappingURL=bk-card.d.ts.map