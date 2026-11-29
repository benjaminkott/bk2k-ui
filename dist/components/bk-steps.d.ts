import { LitElement, type PropertyValues } from "lit";
import "./bk-steps-item.js";
/**
 * A list of steps with their state: the phases of a boot or a deployment, the steps of a
 * checkout, the tasks of a job. Content without a surface: put it in a `<bk-surface>` or a
 * `<bk-card>` for a frame.
 *
 * ```html
 * <bk-steps label="Boot">
 *   <bk-steps-item state="done" heading="Download packages"></bk-steps-item>
 *   <bk-steps-item state="current" heading="Run composer install"></bk-steps-item>
 *   <bk-steps-item heading="Set up the database"></bk-steps-item>
 * </bk-steps>
 * ```
 *
 * Vertical by default; `orientation="horizontal"` puts the steps in a row with the text under the
 * markers (a wizard): the marker of the last step closes the row. A row of steps with descriptions
 * is a row of columns of the same width, and each text starts under its marker. `density="compact"` makes the vertical list a checklist (smaller markers, rows
 * close together, small titles): a plan in a card. `comfortable` gives the rows more room. The list is an ordered list for assistive tech; each step announces its
 * position, its title and its state, and the current step is `aria-current="step"`.
 *
 * @slot - `<bk-steps-item>` elements.
 * @csspart base - The list.
 *
 * @tag bk-steps
 */
export declare class BkSteps extends LitElement {
    static properties: {
        orientation: {
            reflect: boolean;
        };
        label: {};
        density: {
            reflect: boolean;
        };
    };
    /** `vertical` (default) or `horizontal`. */
    orientation: "vertical" | "horizontal";
    /** Accessible name of the list (alternative: `aria-label`). */
    label: string;
    /** Spacing and size of the steps: `compact`, `default` or `comfortable`. */
    density: "compact" | "default" | "comfortable";
    private internals;
    constructor();
    static styles: import("lit").CSSResult[];
    protected willUpdate(changed: PropertyValues): void;
    protected updated(changed: PropertyValues): void;
    /** Steps read their number and direction from the list: render them again when either changes. */
    private refreshSteps;
    render(): import("lit-html").TemplateResult<1>;
}
declare global {
    interface HTMLElementTagNameMap {
        "bk-steps": BkSteps;
    }
}
//# sourceMappingURL=bk-steps.d.ts.map