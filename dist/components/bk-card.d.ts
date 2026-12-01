import { LitElement } from "lit";
/**
 * A surface that groups related content. Fill the slots you need; empty ones take no space.
 *
 * With `href` the whole card is a link: a link covers the card, so a click anywhere opens it. Its
 * name is `label`, else the heading, else the card's text. Buttons can still sit on the card: the
 * header `actions`, the `footer`, the media overlays and body elements with `data-card-control` (a
 * scrolling list, a form) lie above the link and work on their own. Tab reaches the link first. For
 * a plain title set `heading` (and `level`); the `header` slot takes rich markup instead.
 *
 * Media: `media-ratio` fixes the aspect ratio of the media region (the media covers it).
 * `media-start` and `media-end` put badges or buttons in the top corners over the media,
 * `media-bottom-start` and `media-bottom-end` in the bottom corners. With `reveal` all overlay
 * items show only while the card is hovered or holds focus (always on touch screens). One item
 * opts in with `data-reveal` (the card has no `reveal`) or out with `data-reveal="false"` (the
 * card has `reveal`): a favourite star stays, the delete button next to it shows on hover.
 * A hidden item takes no space, so a visible item sits flush in the corner. It stays in the Tab
 * order: when it gets focus, the card holds focus and shows it.
 *
 * A linked card says that it opens with an arrow in `actions` that has `data-reveal`
 * (`<bk-icon slot="actions" name="arrow-forward" data-reveal>`): it shows on hover or focus and
 * keeps its room, so the heading never wraps anew; a click on it opens the card.
 *
 * `tone` tints the card (soft background, tone border), `selected` marks a chosen card in a grid
 * of cards. There is no coloured bar on one edge: a card shows its meaning with its whole border.
 * `selected` is visual only: give the
 * state to assistive technology too (an `aria-selected` row or option, `aria-current`, or the name).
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
 * @slot start - Leading visual of the header, before the heading: a `<bk-icon>` or `<bk-icon-tile>` that shows what the card is about.
 * @slot eyebrow - A row above the heading: what the card belongs to (a project and its path, a category), a status at its
 *   end with a `<bk-bar>`. Not interactive: with `href` a click there opens the card.
 * @slot header - Rich title content (a heading with a chip, a link). Replaces `heading`. A heading
 *   element (`h1`–`h6`, `role="heading"`) in it gets the card's heading type.
 * @slot actions - Buttons or chips at the end of the header row.
 * @slot - Body.
 * @slot footer - Bottom row: actions sit at the end; block content (`div`, `p`, `bk-stack`,
 *   `bk-bar`) fills the row. Something at the start and actions at the end: `<bk-bar slot="footer">`.
 * @csspart base - The card box.
 * @csspart busy - The veil of a `busy` card.
 * @csspart link - The link that covers a card with `href`.
 * @csspart media - Media wrapper.
 * @csspart media-start - Wrapper of the `media-start` overlay.
 * @csspart media-end - Wrapper of the `media-end` overlay.
 * @csspart media-bottom-start - Wrapper of the `media-bottom-start` overlay.
 * @csspart media-bottom-end - Wrapper of the `media-bottom-end` overlay.
 * @csspart eyebrow - The row above the header.
 * @csspart header - Header row (title and actions).
 * @csspart actions - Actions wrapper in the header row.
 * @csspart heading - The heading rendered from `heading`.
 * @csspart body - Body wrapper.
 * @csspart footer - Footer wrapper.
 * @cssprop --bk-card-bg - Background (default --bk-layer-raised-bg; `flat`: --bk-layer-sunken-bg).
 * @cssprop --bk-card-fg - Text colour (default --bk-text).
 * @cssprop --bk-card-body-fg - Body text colour (default --bk-card-fg). Set it to --bk-text-muted for description-style cards.
 * @cssprop --bk-card-border - Border colour (default --bk-layer-raised-border).
 * @cssprop --bk-card-border-width - Border width (default 1px).
 * @cssprop --bk-card-radius - Corner radius (default --bk-radius-container, else --bk-radius-lg).
 * @cssprop --bk-card-shadow - Shadow (default --bk-layer-raised-shadow; `elevated`: --bk-layer-overlay-shadow).
 * @cssprop --bk-card-shadow-hover - Shadow of interactive cards on hover (default --bk-layer-overlay-shadow).
 * @cssprop --bk-card-border-hover - Border colour of interactive cards on hover (default --bk-line-mid).
 * @cssprop --bk-card-padding - Inner padding of `padding="md"`, the default (default --bk-space-5).
 * @cssprop --bk-card-padding-sm - Inner padding of `padding="sm"` (default --bk-space-3).
 * @cssprop --bk-card-padding-lg - Inner padding of `padding="lg"` (default --bk-space-8).
 * @cssprop --bk-card-media-ratio - Aspect ratio of the media region (default auto; `media-ratio` sets it per card).
 * @cssprop --bk-card-media-fit - object-fit of the media in a fixed ratio (default cover; contain shows all of it).
 * @cssprop --bk-card-media-bg - Background behind the media (default transparent).
 * @cssprop --bk-card-overlay-inset - Distance of the media overlays from the media edges (default --bk-space-2).
 * @cssprop --bk-card-overlay-gap - Gap between items in a media overlay (default --bk-space-1).
 * @cssprop --bk-card-tone-bg - Tint over the background with `tone` (default --bk-{tone}-soft).
 * @cssprop --bk-card-tone-border - Border colour with `tone` (default 22 % of --bk-{tone}-solid mixed into --bk-line).
 * @cssprop --bk-card-selected-border - Border and ring colour of a `selected` card (default --bk-accent-solid).
 * @cssprop --bk-card-gap - Gap between header, body and footer (default --bk-space-3).
 * @cssprop --bk-card-header-divider - Line under the header, edge to edge (a border value; default none).
 * @cssprop --bk-card-header-min - Room the heading keeps beside the actions; with less, the actions go under it (default 6rem).
 * @cssprop --bk-card-header-padding-end - Space between header content and that line (default 0).
 * @cssprop --bk-card-footer-divider - Line over the footer, edge to edge (a border value; default none).
 * @cssprop --bk-card-footer-padding-start - Space between that line and the footer content (default 0).
 * @cssprop --bk-card-heading-size - Heading size (default --bk-type-lead).
 * @cssprop --bk-card-icon-color - Colour of an icon in the `start` slot (default --bk-text-muted).
 * @cssprop --bk-card-heading-weight - Heading weight (default --bk-weight-semibold).
 * @cssprop --bk-busy-bg - Veil of a `busy` card (default --bk-layer-base-bg at 60 %).
 * @cssprop --bk-busy-fg - Spinner colour of the veil (default --bk-text-muted).
 *
 * @tag bk-card
 */
export declare class BkCard extends LitElement {
    static properties: {
        padding: {
            reflect: boolean;
        };
        variant: {
            reflect: boolean;
        };
        href: {};
        label: {};
        interactive: {
            type: BooleanConstructor;
            reflect: boolean;
        };
        heading: {};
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
        mediaRatio: {
            attribute: string;
            reflect: boolean;
        };
        reveal: {
            type: BooleanConstructor;
            reflect: boolean;
        };
        busy: {
            type: BooleanConstructor;
            reflect: boolean;
        };
        busyLabel: {
            attribute: string;
        };
    };
    /** Inner padding: `none`, `sm`, `md` (default), `lg`. */
    padding: "none" | "sm" | "md" | "lg";
    /** `outlined` (default), `elevated` (shadow, no border), `flat` (subtle fill, no border). */
    variant: "outlined" | "elevated" | "flat";
    /** Turns the whole card into a link. */
    href: string | undefined;
    /** Name of the link of a card with `href` (default: the heading, else the card's text). */
    label: string | undefined;
    /** Hover/press feedback for cards that react to clicks without href. */
    interactive: boolean;
    /** Plain-text heading shown in the header region (the `header` slot overrides it). */
    heading: string;
    /** Heading level of `heading` (default 3). */
    level: 1 | 2 | 3 | 4 | 5 | 6;
    /** Tints the card: soft background and tone border. Unset (default): no tint. */
    tone: "neutral" | "accent" | "info" | "success" | "warning" | "danger" | "attention" | undefined;
    /** Marks the card as chosen: accent border and ring. */
    selected: boolean;
    /** Aspect ratio of the media region, a CSS aspect-ratio (`4/3`, `16/9`, `1`). */
    mediaRatio: string | undefined;
    /** All media overlay items show only on hover or focus (an item with `data-reveal="false"` stays). Default: always visible. */
    reveal: boolean;
    /** The content reloads: a veil with a spinner covers it and it is inert. The veil waits for `--bk-loading-delay`. */
    busy: boolean;
    /** Text announced when the veil shows (default: i18n `loading`). */
    busyLabel: string | undefined;
    private slots;
    private busyState;
    constructor();
    static styles: import("lit").CSSResult[];
    render(): import("lit-html").TemplateResult<1>;
}
declare global {
    interface HTMLElementTagNameMap {
        "bk-card": BkCard;
    }
}
//# sourceMappingURL=bk-card.d.ts.map