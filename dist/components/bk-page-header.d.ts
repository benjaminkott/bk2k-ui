import { type PropertyValues } from "lit";
import { BkElement } from "../internal/element.js";
/**
 * Top of a page or view: optional breadcrumbs and eyebrow, the page heading, a description,
 * badges and meta next to or under it, and actions on the right. Empty slots take no space.
 * In narrow containers the actions wrap under the heading.
 *
 * **Large title that collapses (`snap`).** With `snap` the header watches itself. When it scrolls out of view
 * (an `IntersectionObserver`, no scroll listener), it sets `collapsed` and fires `toggle` (a `ToggleEvent`; `newState` is
 * `closed` when collapsed and `open` when in view again; it does not bubble). A `<bk-shell-app>` receives the event and shows the
 * heading in its own header with a fade, so the reader sees the context. The header itself is never sticky and
 * nothing in it moves: the page height does not change. With reduced motion the title appears without the fade.
 *
 * ```html
 * <bk-page-header heading="Orders" description="42 open" snap></bk-page-header>
 * ```
 *
 * @tag bk-page-header
 * @fires {ToggleEvent} toggle - With `snap`: the header leaves the view (`newState` "closed") or returns ("open"). A `ToggleEvent`; does not bubble.
 * @slot breadcrumbs - Navigation above the heading; put a `<bk-breadcrumbs>` here (it has its own nav landmark). The region is a row: a control before the trail (a toggle of the navigation) keeps its width, and the trail fills the rest.
 * @slot start - Leading visual beside heading and description: an icon tile, an avatar.
 * @slot heading - Rich heading instead of the `heading` attribute.
 * @slot badges - Chips next to the heading.
 * @slot - Description text (alternative to `description`).
 * @slot meta - Secondary info row (owner, dates, counts).
 * @slot actions - Buttons on the right.
 * @csspart base - The wrapper.
 * @csspart heading - The heading.
 * @csspart description - The description.
 * @csspart actions - The actions container.
 * @cssprop --bk-page-header-start-gap - Space between the `start` visual and the titles (default --bk-space-3).
 * @cssprop --bk-page-header-gap - Space between the breadcrumbs and the rest (default --bk-space-2).
 * @cssprop --bk-page-header-title-gap - Space between eyebrow, heading, description and meta (default --bk-space-1).
 * @cssprop --bk-page-header-title-gap-page - The same at level 1 only, the start of a page (default --bk-page-header-title-gap).
 * @cssprop --bk-page-header-eyebrow-size - Text size of the eyebrow (default --bk-type-eyebrow).
 * @cssprop --bk-page-header-eyebrow-color - Text colour of the eyebrow (default --bk-text-muted; --bk-accent-text gives it the accent).
 * @cssprop --bk-page-header-description-size - Text size of the description (default --bk-type-body).
 * @cssprop --bk-page-header-description-size-page - The same at level 1 only (default --bk-page-header-description-size).
 * @cssprop --bk-page-header-description-color - Text colour of the description (default --bk-text-muted).
 * @cssprop --bk-page-header-heading-size - Heading size (default by `level`: --bk-type-page, --bk-type-h3 from level 2).
 * @cssprop --bk-page-header-heading-size-page - Heading size at level 1 only (default --bk-page-header-heading-size).
 * @cssprop --bk-page-header-measure - Maximum line length of the description (default --bk-measure-subtitle).
 * @cssprop --bk-page-header-min-measure - Shortest line of the description beside the actions; with less room the actions move below the titles (default 40ch).
 * @cssprop --bk-page-header-heading-weight - Heading weight (default --bk-weight-semibold).
 * @cssprop --bk-page-header-heading-weight-page - Heading weight at level 1 only (default --bk-page-header-heading-weight).
 * @cssprop --bk-page-header-padding - Padding around everything (default 0).
 * @cssprop --bk-page-header-padding-page - The same at level 1 only (default --bk-page-header-padding).
 * @cssprop --bk-page-header-border - Bottom border (default none; `divider` sets 1px --bk-line).
 * @cssprop --bk-page-header-divider-gap - Space above the divider line (default --bk-space-5).
 * @a11y The heading is a `heading` of `level` (default 1). A native heading in the `heading` slot replaces it. A `<bk-breadcrumbs>` in the `breadcrumbs` slot has its own `navigation` landmark.
 */
export declare class BkPageHeader extends BkElement {
    static properties: {
        heading: {};
        description: {};
        eyebrow: {};
        level: {
            type: NumberConstructor;
            reflect: boolean;
            useDefault: boolean;
        };
        divider: {
            type: BooleanConstructor;
            reflect: boolean;
        };
        snap: {
            type: BooleanConstructor;
            reflect: boolean;
        };
        collapsed: {
            type: BooleanConstructor;
            reflect: boolean;
        };
    };
    /** Page heading (the `heading` slot takes rich markup instead). */
    heading: string;
    /** Text under the heading (the default slot takes rich markup instead). */
    description: string;
    /** Small uppercase line above the heading (section or object type). */
    eyebrow: string;
    /** Heading level (default 1). */
    level: 1 | 2 | 3 | 4 | 5 | 6;
    /** Draws a line under the header. */
    divider: boolean;
    /** The heading collapses into the shell header when the page header scrolls out of view. */
    snap: boolean;
    /** Reflected while `snap` is set and the header is out of view above the viewport. Read-only. */
    collapsed: boolean;
    private slots;
    private watcher?;
    constructor();
    /** The plain text of the heading: the text of the `heading` slot (also with markup), else the `heading` attribute. Read-only. */
    get headingText(): string;
    private watch;
    connectedCallback(): void;
    disconnectedCallback(): void;
    protected updated(changed: PropertyValues): void;
    static styles: import("lit").CSSResult[];
    render(): import("lit-html").TemplateResult<1>;
}
declare global {
    interface HTMLElementTagNameMap {
        "bk-page-header": BkPageHeader;
    }
}
//# sourceMappingURL=bk-page-header.d.ts.map