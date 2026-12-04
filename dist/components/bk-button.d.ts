import { LitElement, type PropertyValues, type TemplateResult } from "lit";
import { type AriaForwarding, type TriggerAria } from "../internal/anchor.js";
import "./bk-icon.js";
import "./bk-spinner.js";
import "./bk-tooltip.js";
export type { NavigateDetail } from "../internal/link.js";
import "../icons/set/label.js";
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
 * **Choose files**: `type="file"` opens the file dialog of the system, like a native
 * `<input type="file">` without its unstyled box: an attach button in a toolbar or a composer.
 * `accept` and `multiple` work as on the input. After a choice `files` holds the chosen files and
 * the button fires `change`; a closed dialog fires `cancel`. The button does not submit the files
 * with a form: the app sends them. The next choice of the same file fires `change` again.
 *
 * **Icon only**: a button with an icon and no text is a square, for example
 * `<bk-button icon="x" label="Close" variant="ghost">`. `label` is then its accessible name and
 * tooltip, and it is required. The usual look in toolbars and card actions is `ghost`; next to
 * labelled buttons give it their variant, usually `outline`.
 *
 * **Avatar**: a `<bk-avatar>` alone in the default slot fills the button, and a round avatar makes
 * the button round. This is the trigger of an account menu. The avatar names the button: leave
 * `label` out and do not make the avatar `decorative`.
 *
 * **Count and dot**: an icon-only button can carry a `count` (a badge at its corner, capped at `99+`; 0 or unset
 * shows none) or a `dot` (new activity, for example an unread bell). Both join the accessible description ("3 new").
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
 * An icon-only button shows its name in a built-in tooltip (hover and keyboard focus, not touch; not
 * on an open popup trigger, not inside a dialog, drawer or popover). `hide-tooltip` switches it off,
 * and the native `title` with it, for a button that stands in an app's own tooltip. The name stays
 * the `aria-label`.
 *
 * @slot - Label. Or only an icon or a `<bk-avatar>` (an icon-only button).
 * @slot start - Leading content, usually a `<bk-icon>`.
 * @slot end - Trailing content, for example an icon or a `<bk-chip>` count.
 * @csspart control - The native `<button>` or `<a>`.
 * @cssprop --bk-button-radius - Corner radius (default --bk-radius-control, else --bk-radius-md). Inside a `bk-button-group` the group sets the corners.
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
 * @cssprop --bk-button-{tone}-border - Frame of `outline` (default --bk-{tone}-solid; neutral --bk-line-strong, the border of a field, so that buttons and fields in one row match).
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
 * @cssprop --bk-button-text-wrap - `nowrap` keeps the label of a `block` button on one line (default `wrap`: a long label wraps and the button grows with it, text spacing SC 1.4.12).
 * @cssprop --bk-button-padding-block - Block padding of a `block` button whose label wraps (default --bk-space-1-5).
 * @cssprop --bk-button-floating-radius - Corner radius of `floating` (default --bk-radius-full).
 * @cssprop --bk-button-icon-size - Icon size of an icon-only button (default: the icon size of `size`).
 * @cssprop --bk-button-avatar-inset - Space around an avatar in the button (default --bk-space-0).
 * @cssprop --bk-button-count-bg - Background of the count badge (default --bk-count-bg).
 * @cssprop --bk-button-count-fg - Text colour of the count badge (default --bk-count-fg).
 * @cssprop --bk-button-count-ring - Ring that separates the badge and the dot from the button (default --bk-surface).
 * @cssprop --bk-button-count-offset - How far the badge and the dot sit outside the corner of the button (default --bk-space-1).
 * @cssprop --bk-button-dot-bg - Colour of the dot (default --bk-attention-solid).
 * @cssprop --bk-button-dot-size - Size of the dot (default --bk-space-2).
 * @csspart count - The count badge or the dot.
 * @fires {MouseEvent} click - Native click; not fired while disabled or loading.
 * @fires {Event} change - `type="file"`: the user chose files; read them from `files`.
 * @fires {Event} cancel - `type="file"`: the user closed the file dialog without a choice (does not bubble).
 *
 * @keyboard Enter, Space - Activate the button (a link button: Enter follows the link).
 * @keyboard Tab - Move focus to the button, also when it is disabled with a `disabled-reason`.
 * @a11y A native `<button>` (or `<a>` with `href`) inside. An icon-only button takes its accessible name from `label`. A disabled button with `disabled-reason` stays focusable (`aria-disabled`) and has the reason as its description. `aria-*` on the host goes to the inner control.
 * @fires {CustomEvent<NavigateDetail>} navigate - A plain click on the link (primary button, no modifier key, no other `target`, no `download`); `detail.href` is the resolved address. Bubbles, composed; cancelable: `preventDefault()` stops the browser, and the router of the app takes over.
 * @tag bk-button
 */
export declare class BkButton extends LitElement implements AriaForwarding {
    static formAssociated: boolean;
    static shadowRootOptions: ShadowRootInit;
    static properties: {
        variant: {
            reflect: boolean;
            useDefault: boolean;
        };
        tone: {
            reflect: boolean;
            useDefault: boolean;
        };
        size: {
            reflect: boolean;
            useDefault: boolean;
        };
        type: {
            reflect: boolean;
            useDefault: boolean;
        };
        accept: {};
        multiple: {
            type: BooleanConstructor;
            reflect: boolean;
        };
        href: {};
        target: {};
        rel: {};
        download: {};
        name: {};
        value: {};
        command: {};
        commandfor: {};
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
        hideTooltip: {
            attribute: string;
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
        count: {
            type: NumberConstructor;
        };
        dot: {
            type: BooleanConstructor;
            reflect: boolean;
        };
    };
    /** Visual weight: `solid`, `soft`, `outline` (default), `ghost`, `quiet` (muted, framed on hover; rows of actions). */
    variant: ButtonVariant;
    /** Meaning: `neutral` (default), `accent` (the main action), `info`, `success`, `warning`, `danger`, `attention`. */
    tone: ButtonTone;
    /** Height: `sm`, `md` (default), `lg`. */
    size: ButtonSize;
    /** `button` (default), `submit`, `reset`, or `file` (opens the file dialog). */
    type: "button" | "submit" | "reset" | "file";
    /** `type="file"`: the file types to offer, as on `<input type="file">` (`image/*`, `.pdf`). */
    accept: string | undefined;
    /** `type="file"`: allow more than one file. */
    multiple: boolean;
    /** `type="file"`: the files of the last choice. */
    files: readonly File[];
    /** Renders an `<a>` instead of a `<button>`. */
    href: string | undefined;
    /** Link target. The button passes it to the inner `<a>` when `href` is set. */
    target: string | undefined;
    /** Link `rel`. The button passes it to the inner `<a>` when `href` is set. */
    rel: string | undefined;
    /** File name for a download. The button passes it to the inner `<a>` when `href` is set. */
    download: string | undefined;
    /** Submitted as name=value when this button submits the form. */
    name: string | undefined;
    /** Submitted as the value of `name` when this button submits the form. */
    value: string | undefined;
    /** Invoker command for the element named by `commandfor`, like `<button command>`: `show-modal`, `close`, `request-close`, `--custom`. */
    command: string | undefined;
    /** The id of the element that `command` acts on. The browser looks up the id in the tree of the button, so `<bk-button commandfor="dlg" command="show-modal">` opens `<dialog id="dlg">` without script. */
    commandfor: string | undefined;
    /** Leading icon name (shorthand for a `<bk-icon>` in the start slot). */
    icon: string | undefined;
    /** Trailing icon name. */
    iconEnd: string | undefined;
    /** Accessible name and tooltip; needed when the button shows only an icon. */
    label: string | undefined;
    /** Disables the button: no focus, no clicks, no form submit. */
    disabled: boolean;
    /** Turns the button off and says why: a tooltip and the accessible description. The button stays focusable. */
    disabledReason: string | undefined;
    /** Blocks clicks at once and shows a spinner, keeping the button's width. The spinner shows after `--bk-loading-delay` (200ms) and stays at least `--bk-loading-min` (400ms), so a fast answer does not flash. */
    loading: boolean;
    /** Switches off the built-in tooltip of an icon-only button, and the native `title`. The name stays the `aria-label`. */
    hideTooltip: boolean;
    /** Stretches to the container's full width. */
    block: boolean;
    /** Where the content of a `block` button sits: `center` (default), or `start` for a list of answers. A long label of a `block` button wraps and the button grows with it. */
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
    /** Count badge on an icon-only button (unread items); `99+` above 99, none for 0 or unset. */
    count: number | undefined;
    /** A dot on an icon-only button: something new, without a number. */
    dot: boolean;
    protected readonly internals: ElementInternals;
    private slots;
    /** The spinner shows after `--bk-loading-delay` and stays `--bk-loading-min`; `loading` itself (busy, no click) is immediate. */
    private loader;
    private i18n;
    /** The default slot holds only icons or an avatar, no text. */
    private visualOnly;
    private links;
    constructor();
    get form(): HTMLFormElement | null;
    /** `type="file"`: opens the file dialog, like `showPicker()` of a file input. Needs a user action. */
    showPicker(): void;
    private onPicked;
    private onPickCancel;
    /** Whether the button takes no action: `disabled`, `disabled-reason` or `loading`. */
    get inactive(): boolean;
    /** Trigger ARIA set by popovers, menus and tooltips; rendered onto the inner control. */
    private forwarded;
    /** Used by `<bk-popover>`, `<bk-menu>` and `<bk-tooltip>` (see setTriggerAria). */
    forwardAria(aria: TriggerAria): void;
    static styles: import("lit").CSSResult[];
    /** Whether `collapse` is set (a container query can hide the text). */
    private get collapsible();
    /** The button sits in a dialog, drawer or popover (its own, or one it is slotted into). Read once, on connect. */
    private inOverlay;
    connectedCallback(): void;
    /**
     * Whether the button shows nothing but an icon or an avatar (a square): an icon and no text, or a
     * default slot with only icons or an avatar.
     */
    protected get iconOnly(): boolean;
    /** Checks what the default slot holds: text, or only icons and an avatar. A round avatar makes the button round. */
    private onDefaultSlot;
    protected firstUpdated(): void;
    /** The count as the badge shows it: `99+` above 99. */
    private get countText();
    /** What count and dot say to assistive tech ("3 new"), for the description. */
    private get badgeDescription();
    protected willUpdate(changed: PropertyValues): void;
    protected renderContent(): TemplateResult<1>;
    render(): TemplateResult;
    /**
     * Invoker commands: `commandfor` is an id in the tree of the host, but the inner button sits in a shadow root.
     * Before the native activation runs, the inner button gets the element as `commandForElement`.
     * Browsers without invoker commands ignore this.
     */
    private onControlClick;
    /** Wraps the control in the tooltip that says why the button is off, or that shows the name of an icon-only button. */
    private withReason;
}
declare global {
    interface HTMLElementTagNameMap {
        "bk-button": BkButton;
    }
}
//# sourceMappingURL=bk-button.d.ts.map