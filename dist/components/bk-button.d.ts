import { LitElement, type TemplateResult } from "lit";
import type { AriaForwarding, TriggerAria } from "../internal/anchor.js";
import "./bk-icon.js";
import "./bk-spinner.js";
import "./bk-tooltip.js";
export type ButtonVariant = "solid" | "soft" | "outline" | "ghost" | "quiet";
export type ButtonTone = "neutral" | "accent" | "info" | "success" | "warning" | "danger" | "attention";
export type ButtonSize = "sm" | "md" | "lg";
/**
 * A button, or a link styled as one when `href` is set.
 *
 * Style and meaning are separate: `variant` is the visual weight (`solid`, `soft`, `outline` (default),
 * `ghost`, `quiet`), `tone` the colour of meaning (`neutral` (default), `accent`, `info`, `success`,
 * `warning`, `danger`); every combination works. The main action of a view is
 * `variant="solid" tone="accent"`, a destructive one `tone="danger"` (solid to confirm, ghost in rows).
 *
 * Form-associated: `type="submit"` and `type="reset"` act on the surrounding `<form>` like a native
 * button. Content goes in the default slot; icons go in the `start`/`end` slots or, as a shorthand,
 * the `icon`/`icon-end` attributes.
 *
 * Placement options, so no parent has to restyle the inside:
 * - `block` stretches the button to the width of its container. `block align="start"` is one of a
 *   list of answers: the label starts at the start, and a long label wraps.
 * - `floating` lifts the button over content as a pill on a level-2 surface (jump to latest, a
 *   control over an image or map).
 * - `collapse` shows only the icon when the nearest size container is narrow: give a toolbar or
 *   header `container-type: inline-size` and the button collapses below 640px of it
 *   (`collapse="sm"`: 480px, `collapse="lg"`: 960px). The label stays the accessible name and
 *   becomes the tooltip. It needs an icon, and does nothing without a container ancestor.
 *
 * `aria-current` on the host (a page in a pager, the current step) goes to the inner control and
 * gives the button the `pressed` look.
 *
 * `disabled-reason` turns the button off and says why ("A group holds at most 4 items"). Unlike
 * `disabled`, the button stays focusable (`aria-disabled`), so keyboard and screen reader users
 * find it and hear the reason: it shows as a tooltip on hover and keyboard focus and is the
 * button's accessible description. A button with a `label` shows the label before the reason. The
 * tooltip is built in: don't wrap such a button in another `<bk-tooltip>`. A menu or popover does
 * not open from a trigger that is off.
 *
 * @slot - Label.
 * @slot start - Leading content, usually a `<bk-icon>`.
 * @slot end - Trailing content, e.g. an icon or a `<bk-chip>` count.
 * @csspart control - The native `<button>` or `<a>`.
 * @cssprop --bk-button-radius - Corner radius (default --bk-radius-control, else --bk-radius-md).
 * @cssprop --bk-button-font-weight - Label weight (default --bk-weight-medium).
 * @cssprop --bk-button-letter-spacing - Label letter spacing.
 * @cssprop --bk-button-text-transform - Label text transform.
 * @cssprop --bk-button-border-width - Border width (default 1px).
 * @cssprop --bk-button-gap - Space between icon and label (default --bk-space-1-5; -sm: --bk-space-1, -lg: --bk-space-2).
 * @cssprop --bk-button-gap-sm - Space between icon and label at size sm.
 * @cssprop --bk-button-gap-lg - Space between icon and label at size lg.
 * @cssprop --bk-button-active - Overlay while pressed (default --bk-pressed).
 * @cssprop --bk-button-height-{sm|md|lg} - Height per size (default --bk-control-*).
 * @cssprop --bk-button-padding-{sm|md|lg} - Inline padding per size.
 * @cssprop --bk-button-font-size-{sm|md|lg} - Font size per size.
 * @cssprop --bk-button-{tone}-solid - Fill of `solid` per tone (default --bk-{tone}-solid).
 * @cssprop --bk-button-{tone}-on - Text colour on that fill (default --bk-on-{tone}).
 * @cssprop --bk-button-{tone}-hover - Fill of `solid` on hover (default --bk-{tone}-hover).
 * @cssprop --bk-button-{tone}-soft - Background of `soft` (default --bk-{tone}-soft).
 * @cssprop --bk-button-{tone}-text - Text colour of `soft`, `outline`, `ghost` and `quiet` (default --bk-{tone}-text; neutral --bk-text).
 * @cssprop --bk-button-{tone}-border - Frame of `outline` (default --bk-{tone}-solid; neutral --bk-line-mid).
 * @cssprop --bk-button-{tone}-tint - Hover overlay of `ghost` (default --bk-{tone}-soft; neutral --bk-hover).
 * @cssprop --bk-button-ghost-bg - Background of `ghost` at rest (default transparent; controls over media give it a scrim).
 * @cssprop --bk-button-outline-bg - Background of `outline` (default --bk-surface).
 * @cssprop --bk-button-outline-shadow - Shadow of `outline` (default --bk-shadow-control).
 * @cssprop --bk-button-accent-fill - Background of the solid accent button, any background value (default the accent fill: flat, or a gradient to --bk-accent-2 with the gradient knob).
 * @cssprop --bk-button-accent-fill-hover - The same on hover.
 * @cssprop --bk-button-gradient - The gradient knob for buttons only (default --bk-gradient).
 * @cssprop --bk-button-solid-shadow - Shadow of `solid` (default a glow in the fill colour, scaled by --bk-glow-strength, 0 = none).
 * @cssprop --bk-button-hover - Hover overlay of `outline`, `soft` and `quiet` (default --bk-hover).
 * @cssprop --bk-button-quiet-fg - Text colour of neutral `quiet` at rest (default --bk-text-muted).
 * @cssprop --bk-button-pressed-bg - Background while `pressed` (default --bk-accent-soft).
 * @cssprop --bk-button-pressed-fg - Text colour while `pressed` (default --bk-accent-text).
 * @cssprop --bk-button-pressed-border - Border colour while `pressed` (default transparent).
 * @cssprop --bk-button-floating-bg - Background of `floating` (default --bk-layer-overlay-bg).
 * @cssprop --bk-button-floating-fg - Text colour of `floating` (default: the tone's text colour).
 * @cssprop --bk-button-floating-border - Border colour of `floating` (default --bk-layer-overlay-border).
 * @cssprop --bk-button-floating-shadow - Shadow of `floating` (default --bk-layer-overlay-shadow).
 * @cssprop --bk-button-focus-offset - Offset of the keyboard focus ring (default --bk-focus-offset; use --bk-focus-offset-inset inside clipping containers).
 * @cssprop --bk-button-justify - Where the content of a `block` button sits (default from `align`: `center`, or `start`).
 * @cssprop --bk-button-text-wrap - `wrap` lets the label of a `block` button wrap, and the button grows with it (default `nowrap`; `wrap` with `align="start"`).
 * @cssprop --bk-button-padding-block - Block padding of a `block` button whose label wraps (default --bk-space-1-5).
 * @cssprop --bk-button-floating-radius - Corner radius of `floating` (default --bk-radius-full).
 * @fires click - Native click; not fired while disabled or loading.
 *
 * @tag bk-button
 */
export declare class BkButton extends LitElement implements AriaForwarding {
    static formAssociated: boolean;
    static shadowRootOptions: ShadowRootInit;
    static properties: {
        variant: {
            reflect: boolean;
        };
        tone: {
            reflect: boolean;
        };
        size: {
            reflect: boolean;
        };
        type: {
            reflect: boolean;
        };
        href: {};
        target: {};
        rel: {};
        download: {};
        name: {};
        value: {};
        icon: {};
        iconEnd: {
            attribute: string;
        };
        label: {};
        disabled: {
            type: BooleanConstructor;
            reflect: boolean;
        };
        disabledReason: {
            attribute: string;
            reflect: boolean;
        };
        loading: {
            type: BooleanConstructor;
            reflect: boolean;
        };
        block: {
            type: BooleanConstructor;
            reflect: boolean;
        };
        align: {
            reflect: boolean;
        };
        pressed: {
            type: BooleanConstructor;
            reflect: boolean;
        };
        floating: {
            type: BooleanConstructor;
            reflect: boolean;
        };
        collapse: {
            reflect: boolean;
        };
        current: {
            attribute: string;
        };
    };
    /** Visual weight: `solid`, `soft`, `outline` (default), `ghost`, `quiet` (muted, framed on hover; rows of actions). */
    variant: ButtonVariant;
    /** Meaning: `neutral` (default), `accent` (the main action), `info`, `success`, `warning`, `danger`, `attention`. */
    tone: ButtonTone;
    /** Height: `sm`, `md` (default), `lg`. */
    size: ButtonSize;
    /** `button` (default), `submit` or `reset`. */
    type: "button" | "submit" | "reset";
    /** Renders an `<a>` instead of a `<button>`. */
    href: string | undefined;
    target: string | undefined;
    rel: string | undefined;
    download: string | undefined;
    /** Submitted as name=value when this button submits the form. */
    name: string | undefined;
    value: string | undefined;
    /** Leading icon name (shorthand for a `<bk-icon>` in the start slot). */
    icon: string | undefined;
    /** Trailing icon name. */
    iconEnd: string | undefined;
    /** Accessible name and tooltip; needed when the button shows only an icon. */
    label: string | undefined;
    disabled: boolean;
    /** Turns the button off and says why: a tooltip and the accessible description. The button stays focusable. */
    disabledReason: string | undefined;
    /** Shows a spinner and blocks clicks, keeping the button's width. */
    loading: boolean;
    /** Stretches to the container's full width. */
    block: boolean;
    /** Where the content of a `block` button sits: `center` (default), or `start` for a list of answers. With `start` a long label wraps and the button grows with it. */
    align: "center" | "start" | undefined;
    /**
     * Toggle state; sets aria-pressed and the pressed style. Unset (the default) the button is no toggle;
     * any value, `false` too, makes it one, so an unpressed toggle announces `aria-pressed="false"`.
     */
    pressed: boolean | undefined;
    /** Pill on a floating surface with a level-2 shadow, for controls laid over content. */
    floating: boolean;
    /** Icon only below a container width: `""`/`md` 640px, `sm` 480px, `lg` 960px (see class docs). */
    collapse: "" | "sm" | "md" | "lg" | null | undefined;
    /**
     * The current item of a set (`aria-current` attribute: `page`, `step`, `true`, ...): the inner
     * control gets `aria-current` and the button the `pressed` look. Use it for a page number in a
     * pager or the current step; a toggle uses `pressed`.
     */
    current: string | undefined;
    protected readonly internals: ElementInternals;
    private slots;
    constructor();
    get form(): HTMLFormElement | null;
    /** Whether the button takes no action: `disabled`, `disabled-reason` or `loading`. */
    get inactive(): boolean;
    /** Trigger ARIA set by popovers, menus and tooltips; rendered onto the inner control. */
    private forwarded;
    /** Used by `<bk-popover>`, `<bk-menu>` and `<bk-tooltip>` (see setTriggerAria). */
    forwardAria(aria: TriggerAria): void;
    static styles: import("lit").CSSResult[];
    /** Whether `collapse` is set (the text may be hidden by a container query). */
    private get collapsible();
    connectedCallback(): void;
    /** Whether the button shows nothing but an icon (square shape). Subclasses override. */
    protected get iconOnly(): boolean;
    protected renderContent(): TemplateResult<1>;
    render(): TemplateResult;
    /** Wraps the control in the tooltip that says why the button is off. */
    private withReason;
}
declare global {
    interface HTMLElementTagNameMap {
        "bk-button": BkButton;
    }
}
//# sourceMappingURL=bk-button.d.ts.map