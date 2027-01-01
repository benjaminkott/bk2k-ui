import { type PropertyValues } from "lit";
import { BkElement } from "../internal/element.js";
/**
 * An indeterminate loading indicator. Its size is 1em by default, so it matches the surrounding text.
 * With a `label` it has the role of a status; without one it is decorative.
 *
 * `variant="pulse"` draws a pulse line instead of a ring: a faint trace with a bright beat that
 * runs along it, like a heart monitor. Use it for something that is active (a running job,
 * a live connection), not for a load. With reduced motion the trace shows in full and does not move.
 *
 * @cssprop --bk-spinner-size - Diameter (default 1em).
 * @cssprop --bk-spinner-color - Arc colour (default currentColor).
 * @cssprop --bk-spinner-track - Track colour (default a faint currentColor; pulse: a faint pulse colour).
 * @cssprop --bk-spinner-pulse-color - Colour of `variant="pulse"`, so an app can give its busy mark one colour everywhere (default --bk-spinner-color).
 * @cssprop --bk-spinner-width - Stroke width in SVG units of a 24 box (default 2.5).
 * @cssprop --bk-spinner-duration - One revolution, or one beat of `pulse` (default 0.8s; pulse 1.3s).
 * @csspart svg - The spinning SVG.
 *
 * @tag bk-spinner
 * @a11y With `label` the spinner is a `status` with that name. Without `label` it is decoration: say the state in text next to it.
 */
export declare class BkSpinner extends BkElement {
    static properties: {
        label: {};
        size: {
            reflect: boolean;
        };
        variant: {
            reflect: boolean;
            useDefault: boolean;
        };
    };
    /** Accessible status text, for example "Loading projects". */
    label: string;
    /** Preset: `sm` (--bk-icon-sm), `md` (--bk-icon-md), `lg` (twice --bk-icon-sm). Omit to follow the font size. */
    size: "sm" | "md" | "lg" | undefined;
    /** `ring` (default) or `pulse`: a pulse line with a running beat. */
    variant: "ring" | "pulse";
    /** The role and the name: the host keeps only the attributes of the app. */
    private internals;
    constructor();
    static styles: import("lit").CSSResult[];
    protected willUpdate(changed: PropertyValues): void;
    render(): import("lit-html").TemplateResult<1>;
}
declare global {
    interface HTMLElementTagNameMap {
        "bk-spinner": BkSpinner;
    }
}
//# sourceMappingURL=bk-spinner.d.ts.map