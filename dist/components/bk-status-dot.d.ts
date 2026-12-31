import { type PropertyValues } from "lit";
import { BkElement } from "../internal/element.js";
import "./bk-icon.js";
import "../icons/set/info.js";
import "../icons/set/warning.js";
export type StatusDotTone = "neutral" | "accent" | "success" | "warning" | "danger" | "attention" | "info";
/**
 * A small status dot, for example online/offline, a running job, something waiting for the user.
 *
 * ```html
 * <bk-status-dot tone="success" label="Online"></bk-status-dot>
 * <bk-status-dot tone="warning" pulse label="Needs your answer"></bk-status-dot>
 * ```
 *
 * `icon` shows a small symbol in the dot, in the colour that has contrast on the tone (`--bk-on-{tone}`). A
 * symbol lets the user tell states apart without colour (an avatar shows a check for online, a clock for away).
 * Make the dot large enough for it: set `--bk-status-dot-size` to at least `--bk-space-3`. `variant="ring"` draws
 * a hollow ring instead of a filled dot (offline, not started).
 *
 * `pulse` shows sonar rings around the dot to draw attention. The dot hides the rings under
 * reduced motion. With `label` the dot is an image with that accessible name. Without `label`, it is
 * decorative: put visible text next to it.
 *
 * @csspart dot - The dot.
 * @cssprop --bk-status-dot-size - Diameter (default --bk-space-2).
 * @cssprop --bk-status-dot-color - Colour, overriding `tone`.
 * @cssprop --bk-status-dot-{tone} - Colour per tone (neutral: --bk-text-faint, accent/success/warning/danger/attention/info: --bk-X-solid).
 * @cssprop --bk-status-dot-ring-width - Width of the pulse rings (default 1.5px).
 * @cssprop --bk-status-dot-outline-width - Thickness of the line of `variant="ring"`, as a part of the radius (default 40%).
 * @cssprop --bk-status-dot-fill - Fill of the inside of `variant="ring"` (default transparent).
 * @cssprop --bk-status-dot-pulse-duration - Length of one pulse (default 1.8s).
 *
 * @tag bk-status-dot
 * @a11y With `label` the dot is an image with that name. Without `label` it is hidden from assistive technology: put visible text next to it. The pulse stops with reduced motion.
 */
export declare class BkStatusDot extends BkElement {
    static properties: {
        tone: {
            reflect: boolean;
            useDefault: boolean;
        };
        pulse: {
            type: BooleanConstructor;
            reflect: boolean;
        };
        label: {};
        icon: {};
        variant: {
            reflect: boolean;
            useDefault: boolean;
        };
    };
    /** `neutral` (default), `accent`, `success`, `warning`, `danger`, `attention`, `info`. */
    tone: StatusDotTone;
    /** Animated rings around the dot. */
    pulse: boolean;
    /** Accessible name; without it the dot is decorative. */
    label: string;
    /** A symbol in the dot (an icon name, for example `check`). */
    icon: string | undefined;
    /** `solid` (default): a filled dot. `ring`: a hollow ring. */
    variant: "solid" | "ring";
    private readonly internals;
    constructor();
    static styles: import("lit").CSSResult[];
    protected willUpdate(changed: PropertyValues): void;
    render(): import("lit-html").TemplateResult<1>;
}
declare global {
    interface HTMLElementTagNameMap {
        "bk-status-dot": BkStatusDot;
    }
}
//# sourceMappingURL=bk-status-dot.d.ts.map