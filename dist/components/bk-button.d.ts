import { type PropertyValues, type TemplateResult } from "lit";
import { BkElement } from "../internal/element.js";
import { type AriaForwarding, type TriggerAria } from "../internal/anchor.js";
import "./bk-icon.js";
import "./bk-spinner.js";
import "./bk-tooltip.js";
import { SUBMIT_BUTTON, type CustomSubmitButton } from "../internal/submit.js";
import "#bk/i18n/parts/en/components/bk-button.js";
import "#bk/i18n/parts/de/components/bk-button.js";
export type { NavigateDetail } from "../internal/link.js";
import "../icons/set/label.js";
export type ButtonVariant = "solid" | "soft" | "outline" | "ghost" | "quiet";
export type ButtonTone = "neutral" | "accent" | "info" | "success" | "warning" | "danger" | "attention";
export type ButtonSize = "sm" | "md" | "lg";
/**
 * A button, or a link styled as one when `href` is set. A link with `target="_blank"` has the description "(opens in a
 * new tab)". To show it, give the button `icon-end="external"`.
 *
 * Style and meaning are separate. `variant` is the visual weight (`solid`, `soft`, `outline` (default),
 * `ghost`, `quiet`). `tone` is the colour of meaning (`neutral` (default), `accent`, `info`, `success`,
 * `warning`, `danger`, `attention`). Every combination works. The main action of a view is
 * `variant="solid" tone="accent"`. A destructive action is `tone="danger"` (solid to confirm,
 * ghost in rows). Only `solid` is red as a whole. In the other variants the icon is red and the label has the colour of the text.
 *
 * Form-associated: `type="submit"` and `type="reset"` act on the surrounding `<form>` like a native
 * button. A disabled ancestor `<fieldset>` disables the button, as a native button (a link button stays a link).
 *
 * **Default button**: the first submit button of a form in tree order is its default button, a native one or a
 * `bk-button type="submit"`. Enter in a single-line field of the form (native or of the library) clicks it. A
 * disabled default button (also `loading` or `disabled-reason`) blocks Enter, as natively. The browser does not know
 * a custom default button: a document listener does this for native fields. It writes nothing into the DOM. The
 * native Enter does not fire `change` on the field before the submission then.
 *
 * The default slot contains the content. The `start` and `end` slots contain icons. As a shorthand,
 * use the `icon` and `icon-end` attributes.
 *
 * **Choose files**: `type="file"` opens the file dialog of the system, like a native
 * `<input type="file">` without its unstyled box. Use it for an attach button in a toolbar or a composer.
 * `accept` and `multiple` work as on the input. After a choice, `files` contains the chosen files and
 * the button fires `change`. A closed dialog fires `cancel`. The button does not submit the files
 * with a form: the app sends them. The next choice of the same file fires `change` again.
 *
 * **Icon only**: a button with an icon and no text is a square, for example
 * `<bk-button icon="x" label="Close" variant="ghost">`. `label` is then its accessible name and
 * tooltip, and it is required. Toolbars and card actions usually use `ghost`. Next to
 * labelled buttons, use their variant, usually `outline`.
 *
 * **Avatar**: a `<bk-avatar>` alone in the default slot fills the button, and a round avatar makes
 * the button round. This is the trigger of an account menu. The avatar gives the button its name: do not set
 * `label`, and do not make the avatar `decorative`.
 *
 * **Faces**: a `<bk-avatar-group>` alone in the default slot makes the whole group one control, for example "show the people
 * of this document". The avatars fill the height of the button, the button is round, and the "+N" of the group is a
 * plain count. Set `label`: it is the accessible name ("Show 5 people") and the tooltip.
 *
 * **Count and dot**: an icon-only button can have a `count` (a badge at its corner, capped at `99+`; 0 or unset
 * shows none) or a `dot` (new activity, for example an unread bell). Both are part of the accessible description ("3 new").
 *
 * Placement options, so that no parent must restyle the inside:
 * - `block` stretches the button to the width of its container. `block align="start"` is for one answer
 *   in a list of answers: the label starts at the start, and a long label wraps.
 * - `floating` shows the button over content as a pill on a level-2 surface (jump to latest, a
 *   control over an image or map).
 * - `collapse` shows only the icon when the nearest size container is narrow. Set
 *   `container-type: inline-size` on a toolbar or header, and the button collapses below 640px of its width
 *   (`collapse="sm"`: 480px, `collapse="lg"`: 960px). The label stays the accessible name and
 *   becomes the tooltip. The button needs an icon, and `collapse` has no effect without a container ancestor. The
 *   header of `<bk-shell-app>` is such a container. The
 *   start icon stays. A button with only an end icon (`icon-end`) keeps the end icon.
 * - `flush="start"` (or `end`) is for a `ghost` or `quiet` button at the edge of a column: the first in the footer of a card,
 *   the last in a header. Its padding is outside of the column, so its icon or text is in line with the text above it.
 *
 * The element passes `aria-current` on the host (a page in a pager, the current step) to the inner control and
 * sets the `pressed` look on the button. It also passes `aria-expanded` and `aria-controls` on the host (a
 * disclosure button of the app) to the inner control. `pressed` sets `aria-pressed`. A popover, a menu or a tooltip
 * that controls the button (setTriggerAria) replaces `aria-expanded` and `aria-controls` while it is attached.
 *
 * `disabled-reason` turns the button off and says why ("A group has at most 4 items"). Unlike
 * `disabled`, the button stays focusable (`aria-disabled`), so keyboard and screen reader users can
 * find it and hear the reason. The reason shows as a tooltip on hover and keyboard focus. It is also the
 * accessible description of the button. A button with a `label` shows the label before the reason. The
 * tooltip is built in: do not wrap such a button in another `<bk-tooltip>`. A menu or popover does
 * not open from a trigger that is off.
 *
 * An icon-only button shows its name in a built-in tooltip (hover and keyboard focus, not touch; not
 * on an open popup trigger, not inside a dialog, drawer, lightbox or popover). The button finds the overlay also through
 * the shadow roots of other elements. An open tooltip takes the first Esc (WCAG 1.4.13), so without the tooltip one Esc
 * closes the overlay. `hide-tooltip` turns the tooltip off, and the native `title` with it, for a button that is in a
 * tooltip of the app. The name stays the `aria-label`.
 *
 * @slot - Label. Or only an icon or a `<bk-avatar>` (an icon-only button). Or only a `<bk-avatar-group>` (a button of faces).
 * @slot start - Leading content, usually a `<bk-icon>`.
 * @slot end - Trailing content, for example an icon or a `<bk-chip>` count.
 * @csspart control - The native `<button>` or `<a>`.
 * @csspart icon-start - The icon from `icon`.
 * @csspart icon-end - The icon from `icon-end`. While a popup that the button controls is open the host has `:state(expanded)`: `bk-button:state(expanded)::part(icon-end) { rotate: 180deg; }` turns a chevron.
 * @cssprop --bk-button-radius - Corner radius (default --bk-radius-control, else --bk-radius-md). Inside a `bk-button-group` the group sets the corners.
 * @cssprop --bk-button-font-weight - Label weight (default --bk-weight-medium).
 * @cssprop --bk-button-letter-spacing - Label letter spacing.
 * @cssprop --bk-button-text-transform - Label text transform.
 * @cssprop --bk-button-font - Font family of the label, for example a condensed face of the brand (default: the font of the app).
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
 * @cssprop --bk-button-{tone}-text - Text colour of `soft`, `outline`, `ghost` and `quiet` (default --bk-{tone}-text; neutral and danger --bk-text; danger without an icon in `ghost` and `quiet` --bk-danger-text).
 * @cssprop --bk-button-danger-icon - Icon colour of `tone="danger"` in each variant except `solid` (default --bk-danger-text).
 * @cssprop --bk-button-{tone}-border - Frame of `outline` (default --bk-{tone}-solid; neutral --bk-line-strong, the border of a field, so that buttons and fields in one row match).
 * @cssprop --bk-button-{tone}-tint - Hover overlay of `ghost` (default --bk-{tone}-soft; neutral and danger --bk-hover).
 * @cssprop --bk-button-ghost-bg - Background of `ghost` at rest (default transparent; controls over media set a scrim).
 * @cssprop --bk-button-outline-bg - Background of `outline` (default --bk-surface).
 * @cssprop --bk-button-outline-shadow - Shadow of `outline` (default --bk-shadow-control).
 * @cssprop --bk-button-accent-fill - Background of the solid accent button, any background value (default the accent fill: flat, or a gradient to --bk-accent-2 with the gradient knob).
 * @cssprop --bk-button-accent-fill-hover - The same on hover.
 * @cssprop --bk-button-gradient - The gradient knob for buttons only (default --bk-gradient).
 * @cssprop --bk-button-solid-shadow - Shadow of `solid` (default a glow in the fill colour, scaled by --bk-glow-strength, 0 = none).
 * @cssprop --bk-button-shadow - Shadow at rest, any `box-shadow` value (default: the shadow of the variant, see `outline-shadow` and `solid-shadow`). `none` removes it.
 * @cssprop --bk-button-shadow-hover - Shadow on hover (default: the value of --bk-button-shadow, so nothing changes).
 * @cssprop --bk-button-lift-hover - How far the button moves up on hover (default 0). Use whole pixels. With reduced motion, and when disabled, it stays in place.
 * @cssprop --bk-button-{solid|outline}-lift-hover - How far a button of this variant moves up on hover (default --bk-button-lift-hover).
 * @cssprop --bk-button-{solid|outline}-shadow-hover - Shadow of a button of this variant on hover (default --bk-button-shadow-hover).
 * @cssprop --bk-button-hover - Hover overlay of `outline`, `soft` and `quiet` (default --bk-hover).
 * @cssprop --bk-button-quiet-fg - Text colour of neutral `quiet` at rest (default --bk-text-muted).
 * @cssprop --bk-button-pressed-bg - Background while `pressed` or current (default: the soft background of the tone, --bk-button-{tone}-soft; neutral --bk-accent-soft).
 * @cssprop --bk-button-pressed-fg - Text colour while `pressed` or current (default: the text colour of the tone, --bk-button-{tone}-text; neutral --bk-accent-text).
 * @cssprop --bk-button-pressed-border - Border colour while `pressed` (default transparent).
 * @cssprop --bk-button-floating-bg - Background of `floating` (default --bk-layer-overlay-bg).
 * @cssprop --bk-button-floating-fg - Text colour of `floating` (default: the tone's text colour).
 * @cssprop --bk-button-floating-border - Border colour of `floating` (default --bk-layer-overlay-border).
 * @cssprop --bk-button-floating-shadow - Shadow of `floating` (default --bk-layer-overlay-shadow).
 * @cssprop --bk-button-focus-offset - Offset of the keyboard focus ring (default --bk-focus-offset; use --bk-focus-offset-inset inside clipping containers).
 * @cssprop --bk-button-justify - Position of the content of a `block` button (default from `align`: `center`, or `start`).
 * @cssprop --bk-button-text-wrap - `nowrap` puts the label of a `block` button on one line (default `wrap`: a long label wraps and the button grows with it, text spacing SC 1.4.12).
 * @cssprop --bk-button-padding-block - Block padding of a `block` button whose label wraps (default --bk-space-1-5).
 * @cssprop --bk-button-floating-radius - Corner radius of `floating` (default --bk-radius-full).
 * @cssprop --bk-button-icon-size - Icon size of an icon-only button (default: the icon size of `size`).
 * @cssprop --bk-button-avatar-inset - Space around an avatar or an avatar group in the button (default --bk-space-0).
 * @cssprop --bk-button-count-bg - Background of the count badge (default --bk-count-bg).
 * @cssprop --bk-button-count-fg - Text colour of the count badge (default --bk-count-fg).
 * @cssprop --bk-button-count-ring - Ring that separates the badge and the dot from the button (default --bk-surface).
 * @cssprop --bk-button-count-offset - Distance of the badge and the dot outside the corner of the button (default --bk-space-1). The dot of a `ghost` or `quiet` button sits on the corner of the icon by default.
 * @cssprop --bk-button-dot-bg - Colour of the dot (default --bk-attention-solid).
 * @cssprop --bk-button-dot-size - Size of the dot (default --bk-space-2).
 * @csspart count - The count badge or the dot.
 * @fires {MouseEvent} click - Native click; not fired while disabled or loading.
 * @fires {Event} change - `type="file"`: the user chooses files. Read them from `files`.
 * @fires {Event} cancel - `type="file"`: the user closes the file dialog without a choice (does not bubble).
 *
 * @keyboard Enter, Space - Activate the button (a link button: Enter follows the link).
 * @keyboard Tab - Move focus to the button, also when it is disabled with a `disabled-reason`.
 * @a11y A native `<button>` (or `<a>` with `href`) inside. An icon-only button uses `label` as its accessible name. A disabled button with `disabled-reason` stays focusable (`aria-disabled`) and has the reason as its description. The inner control gets `aria-current`, `aria-expanded` and `aria-controls` of the host, and `aria-pressed` from `pressed`.
 * @fires {CustomEvent<NavigateDetail>} navigate - The user makes a plain click on the link (primary button, no modifier key, no other `target`, no `download`). `detail.href` is the resolved address. Bubbles, composed, cancelable: `preventDefault()` stops the browser, and the router of the app handles the navigation.
 * @tag bk-button
 */
export declare class BkButton extends BkElement implements AriaForwarding, CustomSubmitButton {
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
            reflect: boolean;
            converter: {
                fromAttribute: (value: string | null) => boolean;
                toAttribute: (value: boolean | undefined) => "" | null;
            };
        };
        floating: {
            type: BooleanConstructor;
            reflect: boolean;
        };
        collapse: {
            reflect: boolean;
        };
        flush: {
            reflect: boolean;
        };
        current: {
            attribute: string;
        };
        hostExpanded: {
            attribute: string;
        };
        hostControls: {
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
    /** Disables the button: no focus, no clicks, no form submit. A disabled ancestor `<fieldset>` disables it too (not a link button). */
    disabled: boolean;
    /** Turns the button off and says why: a tooltip and the accessible description. The button stays focusable. */
    disabledReason: string | undefined;
    /** Blocks clicks at once and shows a spinner. The button keeps its width. The spinner shows after `--bk-loading-delay` (200ms) and stays for at least `--bk-loading-min` (400ms), so a fast answer does not make it flash. */
    loading: boolean;
    /** Switches off the built-in tooltip of an icon-only button, and the native `title`. The name stays the `aria-label`. */
    hideTooltip: boolean;
    /** Stretches to the container's full width. */
    block: boolean;
    /** Position of the content of a `block` button: `center` (default), or `start` for a list of answers. A long label of a `block` button wraps, and the button grows with it. */
    align: "center" | "start" | undefined;
    /**
     * Toggle state; sets `aria-pressed` and the pressed look. When unset (the default), the button is not a toggle.
     * The property `false` makes an unpressed toggle that announces `aria-pressed="false"`. In markup, write
     * `pressed="false"` for it. The attribute `pressed` (or any other value) is a pressed toggle.
     */
    pressed: boolean | undefined;
    /** Pill on a floating surface with a level-2 shadow, for controls laid over content. */
    floating: boolean;
    /** `start` or `end`: the icon or the text on that side is in line with the content around the button (see class docs). */
    flush: "start" | "end" | undefined;
    /** Icon only below a container width: `""`/`md` 640px, `sm` 480px, `lg` 960px (see class docs). */
    collapse: "" | "sm" | "md" | "lg" | null | undefined;
    /**
     * The current item of a set (`aria-current` attribute: `page`, `step`, `true`, ...). The inner
     * control receives `aria-current`, and the button has the `pressed` look. Use it for a page number in a
     * pager or the current step; a toggle uses `pressed`.
     */
    current: string | undefined;
    /** `aria-expanded` on the host (a disclosure button of the app). A popup that controls the button (setTriggerAria) wins. */
    hostExpanded: string | undefined;
    /** `aria-controls` on the host: the ids of elements in the same document or shadow root as the button. */
    hostControls: string | undefined;
    /** Count badge on an icon-only button (unread items); `99+` above 99, none for 0 or unset. */
    count: number | undefined;
    /** A dot on an icon-only button: something new, without a number. */
    dot: boolean;
    protected readonly internals: ElementInternals;
    private slots;
    /** The spinner shows after `--bk-loading-delay` and stays for `--bk-loading-min`; `loading` itself (busy, no click) is immediate. */
    private loader;
    private i18n;
    /** The default slot contains only icons or an avatar, no text. */
    private visualOnly;
    /** The default slot contains only a `<bk-avatar-group>`: a button of faces. */
    private faces;
    private links;
    constructor();
    get form(): HTMLFormElement | null;
    /** `type="file"`: opens the file dialog, like `showPicker()` of a file input. Needs a user action. */
    showPicker(): void;
    private onPicked;
    private onPickCancel;
    /** A disabled ancestor `<fieldset>` disables the button, as a native button. A link button stays a link. */
    private fieldsetDisabled;
    /** The button is disabled: `disabled`, or a disabled ancestor `<fieldset>` (not a link button). */
    private get isDisabled();
    /** Whether the button takes no action: `disabled` (also from a `<fieldset>`), `disabled-reason` or `loading`. */
    get inactive(): boolean;
    /** Reflects `disabled` before the render, so `formDisabledCallback` runs before it (see `FormControl`). */
    protected shouldUpdate(changed: PropertyValues): boolean;
    formDisabledCallback(disabled: boolean): void;
    /** For the default button of the form (internal/submit.ts): null when not a submit button, else whether it is off. */
    [SUBMIT_BUTTON](): boolean | null;
    /** Trigger ARIA set by popovers, menus and tooltips; rendered onto the inner control. */
    private forwarded;
    /** The elements of the ids in `aria-controls` on the host, in the root of the button (the inner control cannot refer to them by id). */
    private hostControlled;
    /** Used by `<bk-popover>`, `<bk-menu>` and `<bk-tooltip>` (see setTriggerAria). */
    forwardAria(aria: TriggerAria): void;
    static styles: import("lit").CSSResult[];
    /** Whether `collapse` is set (a container query can hide the text). */
    private get collapsible();
    /** The button is in a dialog, drawer or popover (its own, or one it is slotted into). Read once, on connect. */
    private inOverlay;
    connectedCallback(): void;
    /**
     * Whether the button shows nothing but an icon or an avatar (a square): an icon and no text, or a
     * default slot with only icons or an avatar.
     */
    protected get iconOnly(): boolean;
    private children$;
    /** Checks what the default slot contains: text, or only icons and an avatar. A round avatar makes the button round. */
    private readContent;
    private onDefaultSlot;
    protected firstUpdated(): void;
    /** The count as the badge shows it: `99+` above 99. */
    private get countText();
    /** What count and dot announce to assistive technology ("3 new"), for the description. */
    private get badgeDescription();
    protected willUpdate(changed: PropertyValues): void;
    protected updated(changed: PropertyValues): void;
    protected renderContent(): TemplateResult<1>;
    render(): TemplateResult;
    /**
     * Invoker commands: `commandfor` is an id in the tree of the host, but the inner button is in a shadow root.
     * Before the native activation runs, the inner button receives the element as `commandForElement`.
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