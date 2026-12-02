import { LitElement, type PropertyValues } from "lit";
export type StatusDotTone = "neutral" | "accent" | "success" | "warning" | "danger" | "attention" | "info";
/**
 * A small status dot, for example online/offline, a running job, something waiting for the user.
 *
 * ```html
 * <bk-status-dot tone="success" label="Online"></bk-status-dot>
 * <bk-status-dot tone="warning" pulse label="Needs your answer"></bk-status-dot>
 * ```
 *
 * `pulse` sends sonar rings out from the dot to draw attention; the dot leaves them out under
 * reduced motion. With `label` the dot is an image with that accessible name; without, it is
 * decorative (pair it with visible text).
 *
 * @csspart dot - The dot.
 * @cssprop --bk-status-dot-size - Diameter (default --bk-space-2).
 * @cssprop --bk-status-dot-color - Colour, overriding `tone`.
 * @cssprop --bk-status-dot-{tone} - Colour per tone (neutral: --bk-text-faint, accent/success/warning/danger/attention/info: --bk-X-solid).
 * @cssprop --bk-status-dot-ring-width - Width of the pulse rings (default 1.5px).
 * @cssprop --bk-status-dot-pulse-duration - Length of one pulse (default 1.8s).
 *
 * @tag bk-status-dot
 * @a11y With `label` the dot is an image with that name. Without `label` it is hidden from assistive technology: put visible text next to it. The pulse stops with reduced motion.
 */
export declare class BkStatusDot extends LitElement {
    static properties: {
        tone: {
            reflect: boolean;
        };
        pulse: {
            type: BooleanConstructor;
            reflect: boolean;
        };
        label: {};
    };
    /** `neutral` (default), `accent`, `success`, `warning`, `danger`, `attention`, `info`. */
    tone: StatusDotTone;
    /** Animated rings around the dot. */
    pulse: boolean;
    /** Accessible name; without it the dot is decorative. */
    label: string;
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