import { LitElement, css, html, nothing, type PropertyValues, type TemplateResult } from "lit";
import { BkElement } from "../internal/element.js";
import { ifDefined } from "lit/directives/if-defined.js";
import { define } from "../internal/define.js";
import { LinkController } from "../internal/link.js";
import { LoadingController } from "../internal/loading.js";
import { SlotController, ChildrenController } from "../internal/slots.js";
import { LocalizeController } from "../i18n.js";
import { base, controlIcon, countBadge } from "../internal/styles.js";
import { controlsList, type AriaForwarding, type TriggerAria } from "../internal/anchor.js";
import { emit, emitLifecycle } from "../internal/events.js";
import "./bk-icon.js";
import "./bk-spinner.js";
import "./bk-tooltip.js";
import { lightDom } from "../internal/server.js";
import { SUBMIT_BUTTON, listenForImplicitSubmission, type CustomSubmitButton } from "../internal/submit.js";
// texts: the texts that this module uses (scripts/text-parts.mjs, `make texts`)
import "#bk/i18n/parts/en/components/bk-button.js";
import "#bk/i18n/parts/de/components/bk-button.js";
// end of texts
export type { NavigateDetail } from "../internal/link.js";
// icons: the core icons that this module draws (scripts/icon-imports.mjs, `make icons`)
import "../icons/set/label.js";
// end of icons

export type ButtonVariant = "solid" | "soft" | "outline" | "ghost" | "quiet";
export type ButtonTone = "neutral" | "accent" | "info" | "success" | "warning" | "danger" | "attention";
export type ButtonSize = "sm" | "md" | "lg";

/** The click of the hidden file input does not leave the button: the host already received the click of the user. */
const stopClick = (e: Event) => e.stopPropagation();

/** Elements that are a picture, not text: a default slot with only these makes an icon-only button. */
const VISUAL = new Set(["bk-icon", "svg", "img", "bk-avatar"]);

/**
 * `pressed` as an attribute, like `aria-pressed`: absent or `"false"` is off, any other value is on. The property
 * `false` writes no attribute. Without an attribute and without a set, the property stays `undefined`: no toggle.
 */
const pressedConverter = {
  fromAttribute: (value: string | null) => value !== null && value !== "false",
  toAttribute: (value: boolean | undefined) => (value ? "" : null),
};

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
export class BkButton extends BkElement implements AriaForwarding, CustomSubmitButton {
  static formAssociated = true;
  static shadowRootOptions: ShadowRootInit = { ...LitElement.shadowRootOptions, delegatesFocus: true };

  static properties = {
    variant: { reflect: true, useDefault: true },
    tone: { reflect: true, useDefault: true },
    size: { reflect: true, useDefault: true },
    type: { reflect: true, useDefault: true },
    accept: {},
    multiple: { type: Boolean, reflect: true },
    href: {},
    target: {},
    rel: {},
    download: {},
    name: {},
    value: {},
    command: {},
    commandfor: {},
    icon: {},
    iconEnd: { attribute: "icon-end" },
    label: {},
    disabled: { type: Boolean, reflect: true },
    disabledReason: { attribute: "disabled-reason", reflect: true },
    loading: { type: Boolean, reflect: true },
    hideTooltip: { attribute: "hide-tooltip", type: Boolean, reflect: true },
    block: { type: Boolean, reflect: true },
    align: { reflect: true },
    pressed: { reflect: true, converter: pressedConverter },
    floating: { type: Boolean, reflect: true },
    collapse: { reflect: true },
    flush: { reflect: true },
    current: { attribute: "aria-current" },
    hostExpanded: { attribute: "aria-expanded" },
    hostControls: { attribute: "aria-controls" },
    count: { type: Number },
    dot: { type: Boolean, reflect: true },
  };

  /** Visual weight: `solid`, `soft`, `outline` (default), `ghost`, `quiet` (muted, framed on hover; rows of actions). */
  declare variant: ButtonVariant;
  /** Meaning: `neutral` (default), `accent` (the main action), `info`, `success`, `warning`, `danger`, `attention`. */
  declare tone: ButtonTone;
  /** Height: `sm`, `md` (default), `lg`. */
  declare size: ButtonSize;
  /** `button` (default), `submit`, `reset`, or `file` (opens the file dialog). */
  declare type: "button" | "submit" | "reset" | "file";
  /** `type="file"`: the file types to offer, as on `<input type="file">` (`image/*`, `.pdf`). */
  declare accept: string | undefined;
  /** `type="file"`: allow more than one file. */
  declare multiple: boolean;
  /** `type="file"`: the files of the last choice. */
  files: readonly File[] = [];
  /** Renders an `<a>` instead of a `<button>`. */
  declare href: string | undefined;
  /** Link target. The button passes it to the inner `<a>` when `href` is set. */
  declare target: string | undefined;
  /** Link `rel`. The button passes it to the inner `<a>` when `href` is set. */
  declare rel: string | undefined;
  /** File name for a download. The button passes it to the inner `<a>` when `href` is set. */
  declare download: string | undefined;
  /** Submitted as name=value when this button submits the form. */
  declare name: string | undefined;
  /** Submitted as the value of `name` when this button submits the form. */
  declare value: string | undefined;
  /** Invoker command for the element named by `commandfor`, like `<button command>`: `show-modal`, `close`, `request-close`, `--custom`. */
  declare command: string | undefined;
  /** The id of the element that `command` acts on. The browser looks up the id in the tree of the button, so `<bk-button commandfor="dlg" command="show-modal">` opens `<dialog id="dlg">` without script. */
  declare commandfor: string | undefined;
  /** Leading icon name (shorthand for a `<bk-icon>` in the start slot). */
  declare icon: string | undefined;
  /** Trailing icon name. */
  declare iconEnd: string | undefined;
  /** Accessible name and tooltip; needed when the button shows only an icon. */
  declare label: string | undefined;
  /** Disables the button: no focus, no clicks, no form submit. A disabled ancestor `<fieldset>` disables it too (not a link button). */
  declare disabled: boolean;
  /** Turns the button off and says why: a tooltip and the accessible description. The button stays focusable. */
  declare disabledReason: string | undefined;
  /** Blocks clicks at once and shows a spinner. The button keeps its width. The spinner shows after `--bk-loading-delay` (200ms) and stays for at least `--bk-loading-min` (400ms), so a fast answer does not make it flash. */
  declare loading: boolean;
  /** Switches off the built-in tooltip of an icon-only button, and the native `title`. The name stays the `aria-label`. */
  declare hideTooltip: boolean;
  /** Stretches to the container's full width. */
  declare block: boolean;
  /** Position of the content of a `block` button: `center` (default), or `start` for a list of answers. A long label of a `block` button wraps, and the button grows with it. */
  declare align: "center" | "start" | undefined;
  /**
   * Toggle state; sets `aria-pressed` and the pressed look. When unset (the default), the button is not a toggle.
   * The property `false` makes an unpressed toggle that announces `aria-pressed="false"`. In markup, write
   * `pressed="false"` for it. The attribute `pressed` (or any other value) is a pressed toggle.
   */
  declare pressed: boolean | undefined;
  /** Pill on a floating surface with a level-2 shadow, for controls laid over content. */
  declare floating: boolean;
  /** `start` or `end`: the icon or the text on that side is in line with the content around the button (see class docs). */
  declare flush: "start" | "end" | undefined;
  /** Icon only below a container width: `""`/`md` 640px, `sm` 480px, `lg` 960px (see class docs). */
  declare collapse: "" | "sm" | "md" | "lg" | null | undefined;
  /**
   * The current item of a set (`aria-current` attribute: `page`, `step`, `true`, ...). The inner
   * control receives `aria-current`, and the button has the `pressed` look. Use it for a page number in a
   * pager or the current step; a toggle uses `pressed`.
   */
  declare current: string | undefined;
  /** `aria-expanded` on the host (a disclosure button of the app). A popup that controls the button (setTriggerAria) wins. */
  declare hostExpanded: string | undefined;
  /** `aria-controls` on the host: the ids of elements in the same document or shadow root as the button. */
  declare hostControls: string | undefined;
  /** Count badge on an icon-only button (unread items); `99+` above 99, none for 0 or unset. */
  declare count: number | undefined;
  /** A dot on an icon-only button: something new, without a number. */
  declare dot: boolean;

  protected readonly internals: ElementInternals;
  private slots = new SlotController(this);
  /** The spinner shows after `--bk-loading-delay` and stays for `--bk-loading-min`; `loading` itself (busy, no click) is immediate. */
  private loader = new LoadingController(this);
  private i18n = new LocalizeController(this);
  /** The default slot contains only icons or an avatar, no text. */
  private visualOnly = false;
  /** The default slot contains only a `<bk-avatar-group>`: a button of faces. */
  private faces = false;

  private links = new LinkController(this);

  constructor() {
    super();
    this.internals = this.attachInternals();
    this.variant = "outline";
    this.tone = "neutral";
    this.size = "md";
    this.type = "button";
    this.multiple = false;
    this.disabled = false;
    this.loading = false;
    this.hideTooltip = false;
    this.block = false;
    this.floating = false;
    this.dot = false;
    this.command = undefined;
    this.commandfor = undefined;
    // Swallow clicks while inactive, including ones on the host box itself.
    this.addEventListener("click", (e) => {
      if (this.inactive) {
        e.preventDefault();
        e.stopImmediatePropagation();
        return;
      }
      if (this.href) return;
      if (this.type === "file") { this.showPicker(); return; }
      const form = this.internals.form;
      if (!form) return;
      if (this.type === "submit") {
        if (this.name || this.value) {
          // A native submitter carries name=value (and the return value of a `<form method="dialog">`); a stand-in button does the same.
          const proxy = Object.assign(document.createElement("button"), { type: "submit", name: this.name, value: this.value ?? "", hidden: true });
          form.append(proxy);
          form.requestSubmit(proxy);
          proxy.remove();
        } else {
          form.requestSubmit();
        }
      } else if (this.type === "reset") {
        form.reset();
      }
    });
  }

  get form() { return this.internals.form; }

  /** `type="file"`: opens the file dialog, like `showPicker()` of a file input. Needs a user action. */
  showPicker() {
    if (this.type !== "file" || this.inactive) return;
    this.renderRoot.querySelector<HTMLInputElement>("input[type=file]")?.click();
  }

  private onPicked = (e: Event) => {
    e.stopPropagation();
    const input = e.target as HTMLInputElement;
    this.files = Array.from(input.files ?? []);
    // Empty the input, so that the same file chosen again fires change again.
    input.value = "";
    emit(this, "change");
  };

  private onPickCancel = (e: Event) => {
    e.stopPropagation();
    emitLifecycle(this, "cancel");
  };

  /** A disabled ancestor `<fieldset>` disables the button, as a native button. A link button stays a link. */
  private fieldsetDisabled = false;

  /** The button is disabled: `disabled`, or a disabled ancestor `<fieldset>` (not a link button). */
  private get isDisabled() { return this.disabled || (this.fieldsetDisabled && !this.href); }

  /** Whether the button takes no action: `disabled` (also from a `<fieldset>`), `disabled-reason` or `loading`. */
  get inactive() { return this.isDisabled || this.loading || !!this.disabledReason; }

  /** Reflects `disabled` before the render, so `formDisabledCallback` runs before it (see `FormControl`). */
  protected shouldUpdate(changed: PropertyValues): boolean {
    if (changed.has("disabled")) this.toggleAttribute("disabled", !!this.disabled);
    return super.shouldUpdate(changed);
  }

  formDisabledCallback(disabled: boolean) {
    this.fieldsetDisabled = disabled;
    this.requestUpdate();
  }

  /** For the default button of the form (internal/submit.ts): null when not a submit button, else whether it is off. */
  [SUBMIT_BUTTON]() {
    return this.type === "submit" && !this.href ? this.inactive : null;
  }

  /** Trigger ARIA set by popovers, menus and tooltips; rendered onto the inner control. */
  private forwarded: { haspopup: string | null; expanded: boolean | null; controls: Element | readonly Element[] | null; description: string | null; hideTitle: boolean } =
    { haspopup: null, expanded: null, controls: null, description: null, hideTitle: false };

  /** The elements of the ids in `aria-controls` on the host, in the root of the button (the inner control cannot refer to them by id). */
  private hostControlled(): Element[] | null {
    if (!this.hostControls || !this.isConnected) return null;
    const root = this.getRootNode() as Document | ShadowRoot;
    const found = this.hostControls.split(/\s+/).map((id) => root.getElementById?.(id)).filter((el): el is HTMLElement => !!el);
    return found.length ? found : null;
  }

  /** Used by `<bk-popover>`, `<bk-menu>` and `<bk-tooltip>` (see setTriggerAria). */
  forwardAria(aria: TriggerAria) {
    const f = this.forwarded, before = { ...f };
    this.forwarded = {
      haspopup: aria.haspopup === undefined ? f.haspopup : aria.haspopup,
      expanded: aria.expanded === undefined ? f.expanded : aria.expanded,
      controls: aria.controls === undefined ? f.controls : aria.controls,
      description: aria.description === undefined ? f.description : aria.description,
      hideTitle: aria.hideTitle ?? f.hideTitle,
    };
    const now = this.forwarded as Record<string, unknown>, was = before as Record<string, unknown>;
    if (Object.keys(now).some((key) => now[key] !== was[key])) this.requestUpdate();
  }

  // Every visual value reads a public --bk-button-* token that falls back to a global token.
  // The private --_* variables only pick the token set for the current variant/size.
  static styles = [base, controlIcon, countBadge, css`
    :host {
      --_bk-button-fill: initial; --_bk-button-fill-hover: initial; --_bk-button-lift-hover: initial; --_bk-button-shadow-hover: initial;
      display: inline-flex; vertical-align: middle;
      --_bk-button-h: var(--bk-button-height-md, var(--bk-control-md));
      --_bk-button-px: var(--bk-button-padding-md, var(--bk-space-4));
      --_bk-button-fs: var(--bk-button-font-size-md, var(--bk-text-md));
      --_bk-button-gap: var(--bk-button-gap, var(--bk-space-1-5));
      /* tone set (neutral) */
      --_bk-button-solid: var(--bk-button-neutral-solid, var(--bk-neutral-solid));
      --_bk-button-on: var(--bk-button-neutral-on, var(--bk-on-neutral));
      --_bk-button-solid-hover: var(--bk-button-neutral-hover, var(--bk-neutral-hover));
      --_bk-button-soft: var(--bk-button-neutral-soft, var(--bk-neutral-soft));
      --_bk-button-text: var(--bk-button-neutral-text, var(--bk-text));
      --_bk-button-frame: var(--bk-button-neutral-border, var(--bk-line-strong));
      --_bk-button-tint: var(--bk-button-neutral-tint, var(--bk-hover));
      /* variant (outline) */
      --_bk-button-bg: var(--bk-button-outline-bg, var(--bk-surface));
      --_bk-button-fg: var(--_bk-button-text);
      --_bk-button-bd: var(--_bk-button-frame);
      --_bk-button-hover: var(--bk-button-hover, var(--bk-hover));
      --_bk-button-shadow: var(--bk-button-outline-shadow, var(--bk-shadow-control));
      --_bk-button-lift-hover: var(--bk-button-outline-lift-hover);
      --_bk-button-shadow-hover: var(--bk-button-outline-shadow-hover);
    }
    :host([size="sm"]) {
      --_bk-button-h: var(--bk-button-height-sm, var(--bk-control-sm));
      --_bk-button-px: var(--bk-button-padding-sm, var(--bk-space-3));
      --_bk-button-fs: var(--bk-button-font-size-sm, var(--bk-text-sm));
      --_bk-button-gap: var(--bk-button-gap-sm, var(--bk-space-1));
    }
    :host([size="lg"]) {
      --_bk-button-h: var(--bk-button-height-lg, var(--bk-control-lg));
      --_bk-button-px: var(--bk-button-padding-lg, var(--bk-space-5));
      --_bk-button-fs: var(--bk-button-font-size-lg, var(--bk-text-lg));
      --_bk-button-gap: var(--bk-button-gap-lg, var(--bk-space-2));
    }
    :host([block]) { display: flex; }
    :host([block][align="start"]) { --_bk-button-justify: start; --_bk-button-wrap: wrap; }
    /* A block button is a row; with --bk-button-text-wrap: wrap a long label wraps, and the button grows with it. */
    :host([block]) .control {
      height: auto; min-height: var(--_bk-button-h); text-wrap-mode: var(--bk-button-text-wrap, var(--_bk-button-wrap, wrap)); text-align: var(--bk-button-justify, var(--_bk-button-justify, center)); line-height: var(--bk-line-height-tight);
      justify-content: var(--bk-button-justify, var(--_bk-button-justify, center));
      padding-block: var(--bk-button-padding-block, var(--bk-space-1-5));
    }

    :host([tone="accent"]) {
      --_bk-button-solid: var(--bk-button-accent-solid, var(--bk-accent-solid));
      --_bk-button-on: var(--bk-button-accent-on, var(--bk-on-accent));
      --_bk-button-solid-hover: var(--bk-button-accent-hover, var(--bk-accent-hover));
      --_bk-button-soft: var(--bk-button-accent-soft, var(--bk-accent-soft));
      --_bk-button-text: var(--bk-button-accent-text, var(--bk-accent-text));
      --_bk-button-frame: var(--bk-button-accent-border, var(--bk-accent-solid));
      --_bk-button-tint: var(--bk-button-accent-tint, var(--bk-accent-soft));
      --_bk-button-fill: var(--bk-button-accent-fill, linear-gradient(var(--bk-gradient-angle), var(--_bk-button-solid), color-mix(in oklch, var(--_bk-button-solid), var(--bk-button-accent-2-solid, var(--bk-accent-2-solid)) calc(var(--bk-button-gradient, var(--bk-gradient)) * 100%))));
      --_bk-button-fill-hover: var(--bk-button-accent-fill-hover, linear-gradient(var(--bk-gradient-angle), var(--_bk-button-solid-hover), color-mix(in oklch, var(--_bk-button-solid-hover), var(--bk-button-accent-2-hover, var(--bk-accent-2-hover)) calc(var(--bk-button-gradient, var(--bk-gradient)) * 100%))));
    }
    :host([tone="info"]) {
      --_bk-button-solid: var(--bk-button-info-solid, var(--bk-info-solid));
      --_bk-button-on: var(--bk-button-info-on, var(--bk-on-info));
      --_bk-button-solid-hover: var(--bk-button-info-hover, var(--bk-info-hover));
      --_bk-button-soft: var(--bk-button-info-soft, var(--bk-info-soft));
      --_bk-button-text: var(--bk-button-info-text, var(--bk-info-text));
      --_bk-button-frame: var(--bk-button-info-border, var(--bk-info-solid));
      --_bk-button-tint: var(--bk-button-info-tint, var(--bk-info-soft));
    }
    :host([tone="success"]) {
      --_bk-button-solid: var(--bk-button-success-solid, var(--bk-success-solid));
      --_bk-button-on: var(--bk-button-success-on, var(--bk-on-success));
      --_bk-button-solid-hover: var(--bk-button-success-hover, var(--bk-success-hover));
      --_bk-button-soft: var(--bk-button-success-soft, var(--bk-success-soft));
      --_bk-button-text: var(--bk-button-success-text, var(--bk-success-text));
      --_bk-button-frame: var(--bk-button-success-border, var(--bk-success-solid));
      --_bk-button-tint: var(--bk-button-success-tint, var(--bk-success-soft));
    }
    :host([tone="warning"]) {
      --_bk-button-solid: var(--bk-button-warning-solid, var(--bk-warning-solid));
      --_bk-button-on: var(--bk-button-warning-on, var(--bk-on-warning));
      --_bk-button-solid-hover: var(--bk-button-warning-hover, var(--bk-warning-hover));
      --_bk-button-soft: var(--bk-button-warning-soft, var(--bk-warning-soft));
      --_bk-button-text: var(--bk-button-warning-text, var(--bk-warning-text));
      --_bk-button-frame: var(--bk-button-warning-border, var(--bk-warning-solid));
      --_bk-button-tint: var(--bk-button-warning-tint, var(--bk-warning-soft));
    }
    :host([tone="danger"]) {
      --_bk-button-solid: var(--bk-button-danger-solid, var(--bk-danger-solid));
      --_bk-button-on: var(--bk-button-danger-on, var(--bk-on-danger));
      --_bk-button-solid-hover: var(--bk-button-danger-hover, var(--bk-danger-hover));
      --_bk-button-soft: var(--bk-button-danger-soft, var(--bk-danger-soft));
      --_bk-button-text: var(--bk-button-danger-text, var(--bk-text));
      --_bk-button-frame: var(--bk-button-danger-border, var(--bk-danger-solid));
      --_bk-button-tint: var(--bk-button-danger-tint, var(--bk-hover));
    }
    :host([tone="attention"]) {
      --_bk-button-solid: var(--bk-button-attention-solid, var(--bk-attention-solid));
      --_bk-button-on: var(--bk-button-attention-on, var(--bk-on-attention));
      --_bk-button-solid-hover: var(--bk-button-attention-hover, var(--bk-attention-hover));
      --_bk-button-soft: var(--bk-button-attention-soft, var(--bk-attention-soft));
      --_bk-button-text: var(--bk-button-attention-text, var(--bk-attention-text));
      --_bk-button-frame: var(--bk-button-attention-border, var(--bk-attention-solid));
      --_bk-button-tint: var(--bk-button-attention-tint, var(--bk-attention-soft));
    }

    :host([variant="solid"]) {
      --_bk-button-bg: var(--_bk-button-fill, var(--_bk-button-solid)); --_bk-button-fg: var(--_bk-button-on); --_bk-button-bd: transparent; --_bk-button-hover: transparent;
      --_bk-button-shadow: var(--bk-button-solid-shadow, 0 var(--bk-space-1) var(--bk-space-4) calc(-1 * var(--bk-space-1)) oklch(from var(--_bk-button-solid) l c h / calc(0.5 * var(--bk-glow-strength))));
      --_bk-button-lift-hover: var(--bk-button-solid-lift-hover);
      --_bk-button-shadow-hover: var(--bk-button-solid-shadow-hover);
    }
    /* Hover changes the fill through the variable that the control reads, not with its own background shorthand: a
       rule with the shorthand from var() and a longhand after it serialises without values, and a copy of it (the
       pseudo-states tool of Storybook) loses the hover. */
    @media (hover: hover) {
      :host([variant="solid"]:not([disabled], :disabled, [pressed]:not([pressed="false"]))) .control:hover:not([aria-disabled="true"]) { --_bk-button-bg: var(--_bk-button-fill-hover, var(--_bk-button-solid-hover)); }
    }
    :host([variant="soft"]) { --_bk-button-bg: var(--_bk-button-soft); --_bk-button-bd: transparent; --_bk-button-shadow: none; }
    :host([variant="ghost"]) { --_bk-button-bg: var(--bk-button-ghost-bg, transparent); --_bk-button-bd: transparent; --_bk-button-hover: var(--_bk-button-tint); --_bk-button-shadow: none; }
    :host([variant="quiet"]) { --_bk-button-bg: transparent; --_bk-button-bd: transparent; --_bk-button-shadow: none; }
    :host([variant="quiet"]:is([tone="neutral"], :not([tone]))) { --_bk-button-fg: var(--bk-button-quiet-fg, var(--bk-text-muted)); }
    @media (hover: hover) {
      :host([variant="quiet"]:not([disabled], :disabled)) .control:hover:not([aria-disabled="true"]) { color: var(--_bk-button-text); border-color: var(--_bk-button-frame); }
    }
    :host([floating]) { --_bk-button-shadow: var(--bk-button-floating-shadow, var(--bk-layer-overlay-shadow)); }
    :host([floating]:not([variant="solid"])) {
      --_bk-button-bg: var(--bk-button-floating-bg, var(--bk-layer-overlay-bg));
      --_bk-button-fg: var(--bk-button-floating-fg, var(--_bk-button-text));
      --_bk-button-bd: var(--bk-button-floating-border, var(--bk-layer-overlay-border));
    }
    :host([floating]) .control { border-radius: var(--bk-button-floating-radius, var(--bk-radius-full)); }
    /* The pressed look follows the tone: its soft background and its text. Neutral (the default) uses the accent, the colour of a selection. */
    :host { --_bk-button-pressed-bg: var(--bk-accent-soft); --_bk-button-pressed-fg: var(--bk-accent-text); }
    :host([tone]:not([tone="neutral"])) { --_bk-button-pressed-bg: var(--_bk-button-soft); --_bk-button-pressed-fg: var(--_bk-button-text); }
    :host([pressed]:not([pressed="false"])), :host([aria-current]:not([aria-current="false"])) {
      --_bk-button-bg: var(--bk-button-pressed-bg, var(--_bk-button-pressed-bg));
      --_bk-button-fg: var(--bk-button-pressed-fg, var(--_bk-button-pressed-fg));
      --_bk-button-bd: var(--bk-button-pressed-border, transparent);
      --_bk-button-shadow: none;
    }

    .control {
      position: relative; flex: 1; display: inline-flex; align-items: center; justify-content: center; gap: var(--_bk-button-gap);
      min-width: var(--_bk-button-h); height: var(--_bk-button-h); padding: 0 var(--_bk-button-px); margin: 0;
      font: inherit; font-size: var(--_bk-button-fs); font-weight: var(--bk-button-font-weight, var(--bk-control-weight, var(--bk-weight-medium)));
      letter-spacing: var(--bk-button-letter-spacing, normal); text-transform: var(--bk-button-text-transform, none);
      font-family: var(--bk-button-font, inherit);
      line-height: 1; white-space: nowrap;
      color: var(--_bk-button-fg); background: var(--_bk-button-bg); background-origin: border-box; border: var(--bk-button-border-width, var(--bk-border-width)) solid var(--_bk-button-bd);
      border-radius: var(--_bk-button-group-radius, var(--bk-button-radius, var(--bk-radius-control, var(--bk-radius-md)))); box-shadow: var(--bk-button-shadow, var(--_bk-button-shadow));
      text-decoration: none; cursor: pointer; user-select: none; -webkit-tap-highlight-color: transparent;
      transition: background-color var(--bk-duration-fast), border-color var(--bk-duration-fast), color var(--bk-duration-fast), box-shadow var(--bk-duration-fast), translate var(--bk-duration-fast);
    }
    @media (hover: hover) {
      :host(:not(:is([disabled], :disabled:not([href]), [disabled-reason]:not([disabled-reason=""])))) .control:hover:not([aria-disabled="true"]) {
        /* A token of the variant (set in its block) comes first, then the token for all variants. */
        translate: 0 calc(-1 * var(--_bk-button-lift-hover, var(--bk-button-lift-hover, 0px)));
        box-shadow: var(--_bk-button-shadow-hover, var(--bk-button-shadow-hover, var(--bk-button-shadow, var(--_bk-button-shadow))));
      }
    }
    @media (prefers-reduced-motion: reduce) { .control:hover { translate: none !important; } }
    .control::after { content: ""; position: absolute; inset: 0; border-radius: inherit; pointer-events: none; transition: background-color var(--bk-duration-fast); }
    @media (hover: hover) { .control:hover::after { background: var(--_bk-button-hover); } }
    /* The button of an open menu keeps the hover look: it shows where the menu belongs to. */
    .control[aria-haspopup=menu][aria-expanded="true"]::after { background: var(--_bk-button-hover); }
    :host([variant="solid"]) .control[aria-haspopup=menu][aria-expanded="true"] { --_bk-button-bg: var(--_bk-button-fill-hover, var(--_bk-button-solid-hover)); }
    .control:active::after { background: var(--bk-button-active, var(--bk-pressed)); }
    .control:focus { outline: none; }
    .control:focus-visible { outline: var(--bk-focus-ring); outline-offset: var(--bk-button-focus-offset, var(--bk-focus-offset)); }

    /* :disabled is also a disabled ancestor fieldset. A link button stays a link there. */
    :host(:is([disabled], :disabled:not([href]))) .control, :host([disabled-reason]:not([disabled-reason=""])) .control { opacity: var(--bk-disabled-opacity); cursor: not-allowed; }
    :host(:is([disabled], :disabled:not([href]))) .control::after, :host([disabled-reason]:not([disabled-reason=""])) .control::after { display: none; }
    /* The tooltip that says why the button is off wraps the control and fills the host like it. */
    .reason { display: flex; flex: 1; min-width: 0; }
    .reason::part(anchor) { flex: 1; min-width: 0; }
    /* The tip of an icon-only button (a square of its own width): the wrapper takes that width, it does not shrink below it. */
    .labelled { display: flex; flex: 1; }
    .labelled::part(anchor) { flex: 1; max-width: none; }
    :host([loading]) .control { cursor: progress; }
    /* The content has no box of its own (display: contents), so each part hides. Not visibility: the label stays the accessible name. */
    .spinning .label, .spinning .content bk-icon, .spinning .content ::slotted(*) { opacity: 0; }
    .spinner { position: absolute; inset: 0; display: grid; place-items: center; }
    @media (forced-colors: active) { .control { border-color: ButtonText; } :host([pressed]:not([pressed="false"])) .control, :host([aria-current]:not([aria-current="false"])) .control { outline: 2px solid Highlight; } }

    .content { display: contents; }
    /* An icon's glyph carries its own inner space: the padding on its side gives that back. */
    .control.has-start { padding-inline-start: calc(var(--_bk-button-px) - var(--bk-space-0)); }
    .control.has-end { padding-inline-end: calc(var(--_bk-button-px) - var(--bk-space-0)); }
    .icon-only { padding: 0; width: var(--_bk-button-h); }
    /* Only an icon or an avatar in the default slot: it stands in the middle of the square, like the icon of the icon attribute. */
    .icon-only .label { display: contents; }
    bk-icon, ::slotted(bk-icon) { --bk-icon-size: var(--_bk-control-icon); }
    /* A quiet destructive action: the icon has the colour, the label reads as any other. Without an icon and a frame, the label has it. */
    :host([tone="danger"]:not([variant="solid"])) bk-icon, :host([tone="danger"]:not([variant="solid"])) ::slotted(bk-icon) { color: var(--bk-button-danger-icon, var(--bk-danger-text)); }
    :host([tone="danger"]:is([variant="ghost"], [variant="quiet"])) .control:not(.has-start, .has-end, .icon-only) { color: var(--bk-button-danger-text, var(--bk-danger-text)); }
    .icon-only bk-icon, .icon-only ::slotted(*) { --bk-icon-size: var(--bk-button-icon-size, var(--_bk-control-icon)); }
    /* An avatar is the face of the button: it fills the button, whatever its own size says, and a round one makes the button round. */
    /* Computed here: in the avatar, --_bk-button-h is a variable of the avatar's own. */
    .icon-only { --_bk-button-avatar: calc(var(--_bk-button-h) - 2 * var(--bk-button-avatar-inset, var(--bk-space-0))); }
    .icon-only ::slotted(bk-avatar) { --bk-avatar-size: var(--_bk-button-avatar); }
    /* A group of faces fills the height too; the inset is its space on every side. */
    /* flush: the padding of that side and the border are outside of the host, so what shows starts at the edge of the host. */
    .control { --_bk-button-inset-start: calc(var(--_bk-button-px) + var(--bk-button-border-width, var(--bk-border-width))); --_bk-button-inset-end: var(--_bk-button-inset-start); --_bk-button-inset-icon: calc((var(--_bk-button-h) - var(--bk-button-icon-size, var(--_bk-control-icon))) / 2); }
    .control.has-start { --_bk-button-inset-start: calc(var(--_bk-button-px) - var(--bk-space-0) + var(--bk-button-border-width, var(--bk-border-width))); }
    .control.has-end { --_bk-button-inset-end: calc(var(--_bk-button-px) - var(--bk-space-0) + var(--bk-button-border-width, var(--bk-border-width))); }
    .control.icon-only { --_bk-button-inset-start: var(--_bk-button-inset-icon); --_bk-button-inset-end: var(--_bk-button-inset-icon); }
    :host([flush="start"]) .control { margin-inline-start: calc(-1 * var(--_bk-button-inset-start)); }
    :host([flush="end"]) .control { margin-inline-end: calc(-1 * var(--_bk-button-inset-end)); }
    .faces { padding-inline: var(--bk-button-avatar-inset, var(--bk-space-0)); --_bk-button-avatar: calc(var(--_bk-button-h) - 2 * var(--bk-button-avatar-inset, var(--bk-space-0))); }
    .faces ::slotted(bk-avatar-group) { --bk-avatar-size: var(--_bk-button-avatar); }
    /* Count and dot sit at the top end corner of the square, outside it. */
    .count, .dot {
      position: absolute; inset-block-start: calc(-1 * var(--bk-button-count-offset, var(--bk-space-1))); inset-inline-end: calc(-1 * var(--bk-button-count-offset, var(--bk-space-1)));
      box-shadow: 0 0 0 var(--bk-border-width) var(--bk-button-count-ring, var(--bk-surface)); pointer-events: none;
    }
    /* The number is generated content: the description says it, so it must not count as visible text of the name. */
    .count::before { content: attr(data-count); }
    .count { background: var(--bk-button-count-bg, var(--bk-count-bg)); color: var(--bk-button-count-fg, var(--bk-count-fg)); }
    .dot {
      inline-size: var(--bk-button-dot-size, var(--bk-space-2)); block-size: var(--bk-button-dot-size, var(--bk-space-2));
      border-radius: var(--bk-radius-full); background: var(--bk-button-dot-bg, var(--bk-attention-solid));
    }
    /* A button without a visible box: the dot sits on the corner of the icon. At the corner of the box it would float in the free space. */
    :host(:is([variant="ghost"], [variant="quiet"])) .dot {
      --_bk-button-dot-inset: round(calc(-1 * var(--bk-button-count-offset, calc(var(--bk-button-dot-size, var(--bk-space-2)) / 2 - var(--_bk-button-inset-icon)))), 1px);
      inset-block-start: var(--_bk-button-dot-inset); inset-inline-end: var(--_bk-button-dot-inset);
    }
    @media (forced-colors: active) { .count, .dot { border: var(--bk-border-width) solid CanvasText; } .dot { background: Highlight; } }
    :host(:state(round)) .control { border-radius: var(--bk-radius-full); }

    /* collapse: icon only when the nearest size container is narrow (thresholds can't be tokens). The start icon stays;
       a button with only an end icon keeps the end icon. */
    @container (max-width: 480px) {
      :host([collapse="sm"]) .control { padding: 0; width: var(--_bk-button-h); --_bk-button-inset-start: var(--_bk-button-inset-icon); --_bk-button-inset-end: var(--_bk-button-inset-icon); }
      :host([collapse="sm"]) :is(.label, .has-start slot[name="end"]) { display: none; }
    }
    @container (max-width: 640px) {
      :host([collapse=""]) .control, :host([collapse="md"]) .control { padding: 0; width: var(--_bk-button-h); --_bk-button-inset-start: var(--_bk-button-inset-icon); --_bk-button-inset-end: var(--_bk-button-inset-icon); }
      :host([collapse=""]) :is(.label, .has-start slot[name="end"]), :host([collapse="md"]) :is(.label, .has-start slot[name="end"]) { display: none; }
    }
    @container (max-width: 960px) {
      :host([collapse="lg"]) .control { padding: 0; width: var(--_bk-button-h); --_bk-button-inset-start: var(--_bk-button-inset-icon); --_bk-button-inset-end: var(--_bk-button-inset-icon); }
      :host([collapse="lg"]) :is(.label, .has-start slot[name="end"]) { display: none; }
    }
  `];

  /** Whether `collapse` is set (a container query can hide the text). */
  private get collapsible() {
    return this.collapse !== null && this.collapse !== undefined;
  }

  /** The button is in a dialog, drawer or popover (its own, or one it is slotted into). Read once, on connect. */
  private inOverlay = false;

  connectedCallback() {
    super.connectedCallback();
    // Also through shadow roots: a button inside an element of the app that a dialog contains is in the dialog.
    this.inOverlay = false;
    for (let node: Element | null = this; node; ) {
      if (node.closest("dialog, bk-dialog, bk-drawer, bk-lightbox, bk-command-palette, [popover]")) { this.inOverlay = true; break; }
      const root = node.getRootNode();
      node = root instanceof ShadowRoot ? root.host : null;
    }
    if (this.collapsible && !this.icon && !this.iconEnd && !this.querySelector(":scope > :is([slot=start], [slot=end])")) {
      console.warn("<bk-button collapse> needs an icon (icon, icon-end, or the start or end slot): it is all that stays visible.", this);
    }
  }

  /**
   * Whether the button shows nothing but an icon or an avatar (a square): an icon and no text, or a
   * default slot with only icons or an avatar.
   */
  protected get iconOnly() {
    if (this.iconEnd || this.slots.has("end")) return false;
    if (this.slots.has("")) return this.visualOnly;
    return !!this.icon || this.slots.has("start");
  }

  private children$ = new ChildrenController(this);
  /** Checks what the default slot contains: text, or only icons and an avatar. A round avatar makes the button round. */
  private readContent() {
    const nodes = [...(lightDom(this)?.childNodes ?? [])].filter((n) => n.nodeType !== Node.ELEMENT_NODE || !(n as Element).slot)
      .flatMap((n) => (n instanceof HTMLSlotElement ? n.assignedNodes({ flatten: true }) : [n]));
    const elements = nodes.filter((n): n is Element => n.nodeType === Node.ELEMENT_NODE);
    const text = nodes.some((n) => n.nodeType === Node.TEXT_NODE && !!n.textContent?.trim());
    const visual = !text && elements.length > 0 && elements.every((el) => VISUAL.has(el.localName));
    const avatar = elements.find((el) => el.localName === "bk-avatar");
    const faces = !text && elements.length === 1 && elements[0].localName === "bk-avatar-group";
    this.internals.states?.[(visual && avatar && avatar.getAttribute("shape") !== "square") || faces ? "add" : "delete"]("round");
    this.visualOnly = visual;
    this.faces = faces;
  }

  private onDefaultSlot() {
    if (this.children$.changed) this.requestUpdate();
  }

  protected firstUpdated() {
    // A button without text has no name but its label. An avatar with a name names the button.
    // After the first slotchange: only then the button knows what its default slot holds.
    requestAnimationFrame(() => {
      if (this.iconOnly && !this.label && !this.querySelector(":scope > bk-avatar[name]:not([decorative])")) {
        console.warn(`<${this.localName}> shows only an icon and needs a label: it is the accessible name and tooltip.`, this);
      }
      if (this.faces && !this.label) console.warn(`<${this.localName}> shows only an avatar group and needs a label: it is the accessible name.`, this);
    });
  }

  /** The count as the badge shows it: `99+` above 99. */
  private get countText() {
    return this.count && this.count > 0 ? (this.count > 99 ? "99+" : String(this.count)) : "";
  }

  /** What count and dot announce to assistive technology ("3 new"), for the description. */
  private get badgeDescription() {
    if (!this.iconOnly) return undefined;
    if (this.count && this.count > 0) return this.i18n.t("buttonCount", { count: new Intl.NumberFormat(this.i18n.locale).format(this.count) });
    return this.dot ? this.i18n.t("buttonDot") : undefined;
  }

  protected willUpdate(changed: PropertyValues) {
    super.willUpdate(changed);
    if (changed.has("loading")) this.loader.set(this.loading);
    this.readContent();
    // The state `expanded` follows aria-expanded: from a popup that controls the button, else from the host.
    const f = this.forwarded;
    const open = f.expanded === null ? this.hostExpanded === "true" : f.expanded;
    const states = this.internals.states;
    if (states) open ? states.add("expanded") : states.delete("expanded");
  }

  protected updated(changed: PropertyValues) {
    super.updated(changed);
    // Enter in a native field of the form clicks this button when it is the default button (internal/submit.ts).
    if (changed.has("type") && this.type === "submit") listenForImplicitSubmission();
  }

  protected renderContent() {
    return html`
      <slot name="start">${this.icon ? html`<bk-icon part="icon-start" name=${this.icon}></bk-icon>` : nothing}</slot>
      <span class="label"><slot @slotchange=${this.onDefaultSlot}></slot></span>
      <slot name="end">${this.iconEnd ? html`<bk-icon part="icon-end" name=${this.iconEnd}></bk-icon>` : nothing}</slot>`;
  }

  render() {
    const inner = html`<span class="content">${this.renderContent()}</span>
      ${this.loader.visible ? html`<span class="spinner"><bk-spinner></bk-spinner></span>` : nothing}
      ${!this.iconOnly ? nothing : this.countText ? html`<span class="count" part="count" aria-hidden="true" data-count=${this.countText}></span>` : this.dot ? html`<span class="dot" part="count" aria-hidden="true"></span>` : nothing}`;
    const start = !this.iconOnly && (!!this.icon || this.slots.has("start"));
    const end = !this.iconOnly && (!!this.iconEnd || this.slots.has("end"));
    const cls = `control${this.loader.visible ? " spinning" : ""}${this.iconOnly ? " icon-only" : ""}${this.faces ? " faces" : ""}${start ? " has-start" : ""}${end ? " has-end" : ""}`;
    const reason = this.disabledReason || undefined;
    const inactive = this.inactive;
    const off = !!reason || this.loading; // off, but focusable
    const f = this.forwarded;
    // A collapsible button keeps its text as name and tooltip, since the text can be hidden.
    const name = this.label ?? (this.collapsible ? lightDom(this)?.textContent?.replace(/\s+/g, " ").trim() || undefined : undefined);
    // With a reason the built-in tooltip shows the name and the reason instead of a native title.
    // An icon-only button and a button of faces show their name in a real tooltip (hover and keyboard focus, not touch): a native title never shows on focus.
    // Not in an overlay (a close button that gets focus when it opens): the tip would swallow the first Esc, which closes it. The title stays there.
    // The tooltip itself stays quiet while the button is the trigger of an open popup.
    const labelTip = !reason && !f.hideTitle && !this.hideTooltip && !this.inOverlay && (this.iconOnly || this.faces) && name ? name : undefined;
    const title = f.hideTitle || this.hideTooltip || reason || labelTip ? undefined : name;
    const popup = ifDefined(f.haspopup ?? undefined);
    const expanded = ifDefined(f.expanded === null ? (this.hostExpanded ?? undefined) : String(f.expanded));
    const newTab = this.href && this.target === "_blank" ? this.i18n.t("opensInNewTab") : undefined;
    const description = ifDefined(reason ? undefined : [f.description, this.badgeDescription, newTab].filter(Boolean).join(". ") || undefined);
    const current = ifDefined(this.current ?? undefined);
    const controls = controlsList(f.controls ?? this.hostControlled());

    if (this.href) {
      return this.withReason(reason, name, labelTip, html`<a part="control" class=${cls}
        href=${ifDefined(inactive ? undefined : this.links.href(this.href))} @click=${this.links.click} target=${ifDefined(this.target)}
        rel=${ifDefined(this.rel ?? (this.target === "_blank" ? "noopener noreferrer" : undefined))}
        download=${ifDefined(this.download)} aria-label=${ifDefined(name)} title=${ifDefined(title)}
        aria-haspopup=${popup} aria-expanded=${expanded} .ariaControlsElements=${controls} aria-description=${description} aria-current=${current}
        aria-disabled=${ifDefined(inactive ? "true" : undefined)} role=${ifDefined(inactive ? "link" : undefined)}
        tabindex=${ifDefined(reason ? "0" : this.isDisabled ? "-1" : undefined)}>${inner}</a>`);
    }
    // While loading the button keeps focus (aria-disabled, not disabled), so keyboard users
    // aren't thrown back to <body> mid-action.
    return this.withReason(reason, name, labelTip, html`<button part="control" class=${cls} type="button"
      command=${ifDefined(this.command)} @click=${this.onControlClick}
      ?disabled=${this.isDisabled && !reason} aria-disabled=${ifDefined(off ? "true" : undefined)}
      aria-busy=${ifDefined(this.loading ? "true" : undefined)}
      aria-pressed=${ifDefined(this.pressed === undefined ? undefined : String(this.pressed))}
      aria-label=${ifDefined(name)} title=${ifDefined(title)}
      aria-haspopup=${popup} aria-expanded=${expanded} .ariaControlsElements=${controls} aria-description=${description} aria-current=${current}>${inner}</button>${this.type === "file"
      ? html`<input type="file" hidden tabindex="-1" aria-hidden="true" accept=${ifDefined(this.accept || undefined)} ?multiple=${this.multiple}
          @click=${stopClick} @input=${stopClick} @change=${this.onPicked} @cancel=${this.onPickCancel}>` : nothing}`);
  }

  /**
   * Invoker commands: `commandfor` is an id in the tree of the host, but the inner button is in a shadow root.
   * Before the native activation runs, the inner button receives the element as `commandForElement`.
   * Browsers without invoker commands ignore this.
   */
  private onControlClick = (e: Event) => {
    const button = e.currentTarget as HTMLButtonElement & { commandForElement?: Element | null };
    if (!this.commandfor || !("commandForElement" in HTMLButtonElement.prototype)) return;
    const root = this.getRootNode() as Document | ShadowRoot;
    button.commandForElement = root.getElementById?.(this.commandfor) ?? null;
  };

  /** Wraps the control in the tooltip that says why the button is off, or that shows the name of an icon-only button. */
  private withReason(reason: string | undefined, name: string | undefined, labelTip: string | undefined, control: TemplateResult) {
    if (labelTip) return html`<bk-tooltip class="labelled" content=${labelTip}>${control}</bk-tooltip>`;
    if (!reason) return control;
    return html`<bk-tooltip class="reason" content=${name ? `${name}. ${reason}` : reason}>${control}</bk-tooltip>`;
  }
}

define("bk-button", BkButton);

declare global {
  interface HTMLElementTagNameMap { "bk-button": BkButton; }
}
