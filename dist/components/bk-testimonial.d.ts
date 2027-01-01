import { BkElement } from "../internal/element.js";
import "./bk-icon.js";
import "../icons/set/format-quote.js";
import "../icons/set/person.js";
/**
 * A quote of a person: a customer in a feature section, a review on a product page, a pull quote
 * in a page band. It shows the quote, the name and the byline (the role and the company) with
 * the semantics of a quote: a `<figure>` with a `<blockquote>` and a `<figcaption>`.
 *
 * ```html
 * <bk-testimonial name="Alex Rivera" byline="Staff engineer, Mossgate">
 *   The preview for every pull request ended our staging queue.
 *   <bk-avatar slot="avatar" name="Alex Rivera" decorative></bk-avatar>
 * </bk-testimonial>
 * ```
 *
 * - The default slot is the quote, as text or as paragraphs. Do not write quotation marks: the
 *   element shows a quote mark.
 * - `name` and `byline` are below the quote. The `avatar` slot contains a `<bk-avatar>` or a
 *   picture. The `logo` slot contains the logo of the company at the end of that row.
 * - `size`: `sm` for a dense grid, `md` (default) for a card, `lg` for a pull quote in a page band. With `lg` the
 *   quote uses the heading register: the size of `--bk-type-h2`, the font, weight, tracking and colour of headings.
 * - The ink of the quote mark starts at the edge of the content, so the mark, the quote and the person have one edge
 *   in a band.
 * - `cite` is the address of the source (a review, an interview); the element sets it on the `<blockquote>`.
 *
 * In a centred band (`<bk-page-section align="center">`) the testimonial centres the quote mark, the quote and the
 * row of the person (the avatar, the name and the logo). Beside an avatar or a logo, the name and the byline start at
 * the same edge.
 *
 * It is content, not a container, and has no surface of its own. For a card look, put it in a `<bk-card>`.
 *
 * @slot - The quote.
 * @slot avatar - A picture of the person, for example a `<bk-avatar decorative>`.
 * @slot logo - The logo of the company, at the end of the row with the name.
 * @csspart base - The `<figure>`.
 * @csspart mark - The quote mark.
 * @csspart quote - The `<blockquote>`.
 * @csspart person - The `<figcaption>` with avatar, name, byline and logo.
 * @csspart name - The name.
 * @csspart byline - The byline.
 * @cssprop --bk-testimonial-gap - Space between the mark, the quote and the person (default --bk-space-flow).
 * @cssprop --bk-testimonial-mark-color - Colour of the quote mark (default --bk-text-faint).
 * @cssprop --bk-testimonial-mark-size - Size of the quote mark (default --bk-icon-lg; md 1.5 times, lg 2 times that size).
 * @cssprop --bk-testimonial-quote-color - Colour of the quote (default --bk-text; lg --bk-text-heading).
 * @cssprop --bk-testimonial-quote-font-size - Size of the quote (default --bk-type-body; md --bk-type-lead; lg --bk-type-h2).
 * @cssprop --bk-testimonial-quote-font-weight - Weight of the quote (default --bk-weight-regular; lg --bk-weight-heading, else --bk-weight-semibold).
 * @cssprop --bk-testimonial-quote-measure - Greatest width of the quote (default --bk-measure-prose; lg --bk-measure-lead).
 * @cssprop --bk-testimonial-name-font-weight - Weight of the name (default --bk-weight-semibold).
 * @cssprop --bk-testimonial-byline-color - Colour of the byline (default --bk-text-muted).
 * @cssprop --bk-testimonial-person-gap - Space between the avatar, the name and the logo (default --bk-space-inline).
 * @cssprop --bk-testimonial-logo-height - Height of the logo (default --bk-icon-lg).
 *
 * @a11y A `<figure>` with a `<blockquote>` and a `<figcaption>`: assistive technology reads the quote and then who said it. The quote mark is decoration.
 * @tag bk-testimonial
 */
export declare class BkTestimonial extends BkElement {
    static properties: {
        name: {
            reflect: boolean;
            useDefault: boolean;
        };
        byline: {};
        cite: {};
        size: {
            reflect: boolean;
            useDefault: boolean;
        };
    };
    /** The name of the person. */
    name: string;
    /** The role and the company of the person ("Staff engineer, Mossgate"). */
    byline: string;
    /** Address of the source of the quote; the element sets it as the `cite` of the `<blockquote>`. */
    cite: string | undefined;
    /** `sm` for a dense grid, `md` (default) for a card, `lg` for a pull quote. */
    size: "sm" | "md" | "lg";
    private slots;
    constructor();
    static styles: import("lit").CSSResult[];
    render(): import("lit-html").TemplateResult<1>;
}
declare global {
    interface HTMLElementTagNameMap {
        "bk-testimonial": BkTestimonial;
    }
}
//# sourceMappingURL=bk-testimonial.d.ts.map