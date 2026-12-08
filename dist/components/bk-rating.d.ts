import { LitElement } from "lit";
import "./bk-icon.js";
import "../icons/set/star.js";
import "#bk/i18n/parts/en/components/bk-rating.js";
import "#bk/i18n/parts/de/components/bk-rating.js";
import "#bk/i18n/parts/load/components/bk-rating.js";
/**
 * A rating to read: a row of stars that shows a value, for example the average of the reviews in a row of proof
 * points. It is a display, not a field: it has no label and no form value, and it cannot receive focus.
 *
 * ```html
 * <span slot="proof"><bk-rating value="4.8" size="sm"></bk-rating>4.8 from 9,400 reviews</span>
 * ```
 *
 * The stars show the exact value: 4.8 fills the fifth star to 80 percent. The element is inline with the
 * text around it. Write the number in the text beside it when the reader needs the number.
 *
 * To let the user choose a rating, use `<bk-input-rating>`.
 *
 * i18n key: `ratedOf` (the accessible name, "Rated {value} out of {max}"); `label` replaces it on one instance.
 *
 * @csspart stars - The row of stars (`role="img"`).
 * @csspart star - One star.
 * @cssprop --bk-rating-size - Size of a star (default from `size`: --bk-icon-sm, --bk-icon-md, --bk-icon-lg).
 * @cssprop --bk-rating-gap - Space between the stars (default --bk-space-0).
 * @cssprop --bk-rating-empty - Colour of an empty star (default --bk-line-mid).
 * @cssprop --bk-rating-fill - Colour of the filled part (default --bk-warning-solid).
 *
 * @tag bk-rating
 * @a11y The stars are one image. Its name says the value in words ("Rated 4.8 out of 5"). The element cannot receive focus.
 */
export declare class BkRating extends LitElement {
    static properties: {
        value: {
            type: NumberConstructor;
        };
        max: {
            type: NumberConstructor;
        };
        icon: {};
        label: {};
        size: {
            reflect: boolean;
            useDefault: boolean;
        };
    };
    /** The value to show, from 0 to `max`. Fractions fill a part of a star. */
    value: number;
    /** Number of stars (default 5). */
    max: number;
    /** Registry icon of the star (default `star`). The element draws `<icon>-filled` when it is registered. */
    icon: string;
    /** The accessible name, instead of the i18n text "Rated {value} out of {max}". */
    label: string | undefined;
    /** `sm`, `md` (default), `lg`. */
    size: "sm" | "md" | "lg";
    private readonly i18n;
    constructor();
    static styles: import("lit").CSSResult[];
    private get cap();
    /** The value inside 0 and `max`. */
    private get shown();
    render(): import("lit-html").TemplateResult<1>;
}
declare global {
    interface HTMLElementTagNameMap {
        "bk-rating": BkRating;
    }
}
//# sourceMappingURL=bk-rating.d.ts.map