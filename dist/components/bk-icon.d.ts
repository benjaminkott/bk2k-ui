import { LitElement, nothing, type PropertyValues, type TemplateResult } from "lit";
export type IconTone = "neutral" | "accent" | "info" | "success" | "warning" | "danger" | "attention";
/**
 * An SVG icon from the icon registry. It is 1em by default, so it follows the surrounding font
 * size, and it draws in `currentColor`.
 *
 * `tone` gives it the text colour of a meaning (a check in `success`, an error in `danger`);
 * `muted` makes it quiet like secondary text. Without them it takes the colour of the text around it.
 *
 * An icon of the core set loads when a page first names it: the app needs no import for it. A bundler puts each
 * icon in a chunk of its own, so a page loads only the icons that it shows. To draw an icon in the first paint (and
 * on the server), import it (`import "@bk2k/ui/icons/home.js"`) or the whole set (`@bk2k/ui/icons/core.js`).
 *
 * Decorative by default (hidden from assistive tech); give it a `label` when it carries meaning on
 * its own.
 *
 * @cssprop --bk-icon-size - Width and height (default 1em).
 * @cssprop --bk-icon-spin-duration - One revolution of `spin` (default three times `--bk-duration-slow`).
 * @cssprop --bk-icon-color - Colour (default from `tone` and `muted`, else the colour of the text around it).
 * @csspart svg - The rendered svg element.
 *
 * @tag bk-icon
 * @a11y Decoration by default: hidden from assistive technology. With `label` the icon is an image with that name.
 */
export declare class BkIcon extends LitElement {
    static properties: {
        name: {
            reflect: boolean;
            useDefault: boolean;
        };
        label: {};
        size: {
            reflect: boolean;
        };
        spin: {
            type: BooleanConstructor;
            reflect: boolean;
            useDefault: boolean;
        };
        tone: {
            reflect: boolean;
        };
        muted: {
            type: BooleanConstructor;
            reflect: boolean;
        };
    };
    /** Registered icon name, for example `close`, `search`, `chevron-down`. */
    name: string;
    /** Accessible name. Without it the icon is decorative. */
    label: string;
    /** Preset size: `xs` (12px), `sm` (16px), `md` (20px), `lg` (24px) or `xl` (32px). Omit to follow the font size. */
    size: "xs" | "sm" | "md" | "lg" | "xl" | undefined;
    /** Rotates the icon, for a busy state (`progress-activity`, `sync`). With reduced motion it stands still. */
    spin: boolean;
    /** Meaning: the icon takes the text colour of the tone. Omit to keep the colour of the text around it. */
    tone: IconTone | undefined;
    /** Quiet like secondary text (`--bk-text-muted`). `tone` wins over it. */
    muted: boolean;
    private off?;
    /** The role and the name: the host keeps only the attributes of the app. */
    private internals;
    constructor();
    static styles: import("lit").CSSResult[];
    protected willUpdate(changed: PropertyValues): void;
    connectedCallback(): void;
    disconnectedCallback(): void;
    render(): typeof nothing | TemplateResult;
}
/** The icons of the core set that a page loaded late, when an element named them (the tests read it). */
export declare const lateIcons: Set<string>;
declare global {
    interface HTMLElementTagNameMap {
        "bk-icon": BkIcon;
    }
}
//# sourceMappingURL=bk-icon.d.ts.map