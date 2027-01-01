import { LitElement, css, html, nothing, type PropertyValues } from "lit";
import { BkElement } from "../internal/element.js";
import { ifDefined } from "lit/directives/if-defined.js";
import { ChildrenController } from "../internal/slots.js";
import { controlsList, type TriggerAria } from "../internal/anchor.js";
import { startShift } from "../internal/start-shift.js";
import { define } from "../internal/define.js";
import { openPopups } from "../internal/open-popups.js";
import { LinkController } from "../internal/link.js";
import { base, countBadge, interactive, srOnly } from "../internal/styles.js";
import "./bk-icon.js";
import "./bk-tooltip.js";
import { setHostVars } from "../internal/host-vars.js";
import { LayoutController, unwatchSize, watchSize } from "../internal/layout.js";
import { lightDom } from "../internal/server.js";
import { ownText } from "../internal/own-text.js";
import { LocalizeController, localeOf } from "../i18n.js";
// icons: the core icons that this module draws (scripts/icon-imports.mjs, `make icons`)
import "../icons/set/description.js";
import "../icons/set/external.js";
import "../icons/set/label.js";
// end of icons
// texts: the texts that this module uses (scripts/text-parts.mjs, `make texts`)
import "#bk/i18n/parts/en/components/bk-nav-item.js";
import "#bk/i18n/parts/de/components/bk-nav-item.js";
// end of texts

export type { NavigateDetail } from "../internal/link.js";

/** The visuals that are centred beside two lines of text. */
export const MEDIA = "bk-avatar, bk-logo, bk-badge, bk-icon-tile, bk-picture, img";

type NavHost = HTMLElement & { rail?: boolean; horizontal?: boolean; stackedLook?: boolean; icon?: string };

/** The first letter (grapheme) of a label in upper case: the mark of an item without an icon in the rail. */
function initialOf(text: string, locale: string): string {
  const first = typeof Intl.Segmenter === "function"
    ? new Intl.Segmenter(locale, { granularity: "grapheme" }).segment(text)[Symbol.iterator]().next().value?.segment ?? ""
    : [...text][0] ?? "";
  try {
    return first.toLocaleUpperCase(locale);
  } catch {
    return first.toUpperCase();
  }
}

/**
 * How an item or group inside a `<bk-nav>` looks. `collapsed` (rail look) applies inside a collapsed nav,
 * except anywhere inside a group with an icon or a visual (that group is one rail button, and its flyout lists its items and
 * groups). `horizontal` (tab-row look) applies directly in a horizontal nav, not inside a group.
 */
/**
 * Where a dragged item goes on a nav row (`drop` on `<bk-nav-item>` and `<bk-nav-group>`):
 * `into` outlines it, `before` and `after` draw a line on its top or bottom edge. The app handles
 * the drag itself (dataTransfer, dropEffect) and sets `drop` while the pointer is over a target.
 */
export const navDrop = css`
  :host([drop]) { position: relative; }
  :host([drop="into"]) {
    outline: var(--bk-nav-drop-width, var(--bk-indicator-width)) dashed var(--bk-nav-drop-color, var(--bk-accent-solid));
    outline-offset: calc(-1 * var(--bk-nav-drop-width, var(--bk-indicator-width)));
    border-radius: var(--bk-nav-item-radius, var(--bk-row-radius));
  }
  :host([drop="before"])::before, :host([drop="after"])::after {
    content: ""; position: absolute; inset-inline: var(--bk-space-2); z-index: 1; pointer-events: none;
    block-size: var(--bk-nav-drop-width, var(--bk-indicator-width)); border-radius: var(--bk-nav-drop-width, var(--bk-indicator-width));
    background: var(--bk-nav-drop-color, var(--bk-accent-solid));
  }
  :host([drop="before"])::before { inset-block-start: calc(-0.5 * var(--bk-nav-drop-width, var(--bk-indicator-width))); }
  :host([drop="after"])::after { inset-block-end: calc(-0.5 * var(--bk-nav-drop-width, var(--bk-indicator-width))); }
  @media (forced-colors: active) {
    :host([drop="into"]) { outline-color: Highlight; }
    :host([drop="before"])::before, :host([drop="after"])::after { background: Highlight; }
  }
`;

export function navLook(el: Element): { collapsed: boolean; horizontal: boolean; stacked: boolean } {
  const nav = el.closest("bk-nav") as NavHost | null;
  const outer = el.parentElement?.closest("bk-nav-group");
  let inButton = false;
  for (let group = outer; group && !inButton; group = group.parentElement?.closest("bk-nav-group")) inButton = isRailButton(group);
  return { collapsed: !!nav?.rail && !inButton, horizontal: !!nav?.horizontal && !outer, stacked: !!nav?.stackedLook && !outer };
}

/** A group with an icon or a visual in `start`: one button in the rail, with its items in a flyout. */
export function isRailButton(group: Element): boolean {
  return group.hasAttribute("icon") || !!group.querySelector(':scope > [slot="start"]');
}

/**
 * One entry of a `<bk-nav>`.
 *
 * With `href` it is a real `<a>`, so middle-click, "open in new tab", prefetching and routers
 * that intercept link clicks all work as usual.
 *
 * ```html
 * <bk-nav-item href="/inbox" icon="inbox" count="12" current>Inbox</bk-nav-item>
 * ```
 *
 * `current` marks the current page (`aria-current="page"` plus the selected style); set it from
 * the route of the app. In a horizontal nav the item is a tab-row link with an underline when current.
 * Inside a collapsed `<bk-shell-app>` the nav becomes an icon rail: the item shows only its icon,
 * the label becomes a tooltip and the count becomes a dot. The accessible name stays the label (plus the
 * count), so screen readers lose no information.
 *
 * `count` and `total` are different things. `count` is something new that waits for the user (unread items): a badge,
 * and a dot in the rail (with `rail-count`: the number). `total` is the size of what the item contains (entries in a collection): a quiet number at the
 * end, in tabular figures, formatted for the locale. The rail does not show it, and no dot replaces it; a screen reader
 * still reads it. An item without an icon shows the first letter of
 * its label in the rail, in the size and colour of an icon. Give each item an icon, because two labels can
 * start with the same letter. When the sidebar cuts a label with an ellipsis, a tooltip on hover and
 * keyboard focus shows the whole name.
 *
 * An item without `href` can open a panel beside the nav, for example a section of an editor. `panel` is the `id` of that panel, and `expanded` says that it is open: the item
 * then looks as the current one. The app changes both on `click`: a click on the item of the open panel closes it.
 *
 * ```html
 * <bk-nav-item icon="folder" panel="files" expanded>Files</bk-nav-item>
 * ```
 *
 * Styled by the `--bk-nav-*` tokens documented on `<bk-nav>`.
 *
 * `description` (or the `description` slot) is a second, quieter line under the label, for example what a
 * project is about. The component cuts only the second line when it does not fit.
 *
 * `hint` is a short extra text, for example what a tool does ("Text to image"). It is the accessible description of
 * the item, so a screen reader announces it. A tooltip shows it on hover and on keyboard focus; in the rail the
 * tooltip shows it under the label. A tooltip never shows on a touch screen. Put information that the user needs
 * into `description`, which is always visible.
 *
 * A link with `target="_blank"` shows the `external` icon after the label, and a screen reader hears
 * "(opens in a new tab)" (i18n `opensInNewTab`). To hide the icon, set `bk-nav-item::part(new-tab) { display: none }`.
 * The rail shows only the icon of the item; the text stays.
 *
 * @slot - Label.
 * @slot description - Second line under the label instead of `description`.
 * @slot start - Leading content; the `icon` attribute is a shorthand for a `<bk-icon>` here. In a two-line item, an
 *   icon is on the first line. A `<bk-avatar>`, `<bk-logo>`, `<bk-badge>`, `<bk-icon-tile>`, `<bk-picture>` or `<img>` is centred over both lines.
 * @slot end - Trailing content (a visual is centred over two lines too); the `count` attribute is a shorthand for a count badge here,
 *   and `total` for a quiet number.
 *   The collapsed rail does not show this slot: only a screen reader reads it there. Only `count` shows in the
 *   rail, as a dot.
 * @slot actions - Small buttons for the item (rename, remove), beside the link. They show while the
 *   pointer is on the row or focus is in it (always on touch screens) and replace `end`.
 *   Hidden in the collapsed rail.
 * @csspart link - The `<a>`.
 * @csspart count - The count badge.
 * @csspart total - The quiet number of `total`.
 * @csspart initial - The first letter of the label that an item without an icon shows in the rail.
 * @csspart new-tab - The icon after the label of a link with `target="_blank"`.
 * @csspart hint - The hint in the tooltip.
 * @cssprop --bk-nav-item-font - Font family of the label (default: the font of the app).
 * @cssprop --bk-nav-item-transform - Text transform of the label, for example `uppercase` (default none).
 * @cssprop --bk-nav-item-tracking - Letter spacing of the label (default normal).
 * @cssprop --bk-nav-item-new-tab-size - Size of the icon of a link with `target="_blank"` (default --bk-icon-xs).
 *
 * @fires {CustomEvent<NavigateDetail>} navigate - The user makes a plain click on the link (primary button, no modifier key, no other `target`, no `download`). `detail.href` is the resolved address. Bubbles, composed, cancelable: `preventDefault()` stops the browser, and the router of the app handles the navigation.
 * @tag bk-nav-item
 * @a11y A link (`<a>`) with `href`, else a button. `current` sets `aria-current="page"`. In the rail the label is the accessible name, with the count. `hint` is the accessible description. A link with `target="_blank"` adds "(opens in a new tab)" to its name.
 */
export class BkNavItem extends BkElement {
  static shadowRootOptions: ShadowRootInit = { ...LitElement.shadowRootOptions, delegatesFocus: true };

  static properties = {
    forwarded: { state: true },
    truncated: { state: true },
    href: {},
    target: {},
    rel: {},
    icon: {},
    count: {},
    railCount: { type: Boolean, attribute: "rail-count", reflect: true },
    total: {},
    description: {},
    hint: {},
    current: { type: Boolean, reflect: true },
    panel: {},
    expanded: { type: Boolean, reflect: true },
    disabled: { type: Boolean, reflect: true },
    collapsed: { type: Boolean },
    horizontal: { type: Boolean },
    stacked: { type: Boolean },
    drop: { reflect: true },
  };

  /** Where a dragged item goes on this row while the drag of the app is over it: `into`, `before` or `after`. */
  declare drop: "into" | "before" | "after" | undefined;
  /** Link target URL. */
  declare href: string | undefined;
  /** Link target (`_blank` opens a new tab). */
  declare target: string | undefined;
  /** Link relation; defaults to `noopener noreferrer` with `target="_blank"`. */
  declare rel: string | undefined;
  /**
   * Leading icon name. Give every item an icon if the nav can collapse to a rail. Without an icon, the rail
   * shows the first letter of the label, and `<bk-nav>` warns in the console.
   */
  declare icon: string | undefined;
  /** Small count badge after the label, for example unread items. A dot in the collapsed rail. */
  declare count: string | number | undefined;
  /** The rail shows the number of `count` at the corner of the visual, not a dot: for what waits for the user, beside visuals with a status dot of their own. */
  declare railCount: boolean;
  /** How many things the item contains, for example the entries of a collection: a quiet number at the end. Not shown in the rail. */
  declare total: string | number | undefined;
  /** Second line under the label. */
  declare description: string | undefined;
  /** Short extra text: a tooltip on hover and keyboard focus, and the accessible description. */
  declare hint: string | undefined;
  /** The page you are on: `aria-current="page"` and the selected style. */
  declare current: boolean;
  /** For an item without `href`: the `id` of the panel that it opens and closes. */
  declare panel: string | undefined;
  /** The `panel` is open: `aria-expanded` and the look of the current item. */
  declare expanded: boolean;
  /** Not navigable; skipped by the Tab key. */
  declare disabled: boolean;
  /** Icon-only rail look. Set by `<bk-nav>` (from `<bk-shell-app sidebar-collapsed>`); do not set it yourself. */
  declare collapsed: boolean;
  /** Tab-row look (underline when current). Set by `<bk-nav orientation="horizontal">`; do not set it yourself. */
  declare horizontal: boolean;

  /** The label is below the icon. Set by `<bk-nav stacked>`; do not set it yourself. */
  declare stacked: boolean;

  /** Trigger ARIA set by the shell or a popover; rendered onto the inner control. */
  private declare forwarded: TriggerAria;
  private text = "";
  private hasStart = false;
  /** The first letter of the label: the mark of an item without an icon in the rail. */
  private initial = "";
  private hasEnd = false;
  private hasActions = false;
  private hasDescription = false;
  /** The label is cut with an ellipsis: a tooltip shows the whole name. */
  private declare truncated: boolean;
  private labelEl?: Element;
  /** The box of the lead visual, watched: a visual wider than an icon (an avatar) is centred on the icon column. */
  private startEl?: HTMLElement;

  private links = new LinkController(this);
  private i18n = new LocalizeController(this);
  /** The states `collapsed` and `horizontal`: the host has only the attributes of the app. */
  private internals = this.attachInternals();
  private popups = openPopups(() => this.internals.states);

  constructor() {
    super();
    this.current = false;
    this.disabled = false;
    this.collapsed = false;
    this.horizontal = false;
    this.stacked = false;
    this.expanded = false;
    this.railCount = false;
    this.forwarded = {};
    this.truncated = false;
  }

  disconnectedCallback() {
    super.disconnectedCallback();
    if (this.labelEl) unwatchSize(this.labelEl, this.readLabel);
    if (this.startEl) unwatchSize(this.startEl, this.readStart);
    this.labelEl = this.startEl = undefined;
  }

  /** Watches the size of the label of one line: a label that does not fit has a tooltip with the whole name. */
  protected updated(changed: PropertyValues) {
    super.updated?.(changed);
    const start = this.renderRoot.querySelector<HTMLElement>(".link > .icon") ?? undefined;
    if (start !== this.startEl) {
      if (this.startEl) unwatchSize(this.startEl, this.readStart);
      this.startEl = start;
      if (start) watchSize(start, this.readStart);
    }
    // The first size comes with the observation above.
    if (["collapsed", "horizontal", "stacked"].some((name) => changed.get(name) !== undefined)) this.startLayout.request();
    const label = this.collapsed || (this.horizontal && !this.stacked) ? undefined : this.renderRoot.querySelector(".link > .label") ?? undefined;
    if (label === this.labelEl) return;
    if (this.labelEl) unwatchSize(this.labelEl, this.readLabel);
    this.labelEl = label;
    if (label) watchSize(label, this.readLabel);
    else this.truncated = false;
  }

  /**
   * In the expanded nav, a lead visual wider than the icon column (an avatar, a logo) moves half its extra width into the
   * padding. Its centre is then the centre of the icons, as in the rail. A large one (a picture) keeps off the edge of the row.
   */
  private readStart = () => {
    const el = this.startEl;
    let shift = 0;
    if (el && !el.hidden && !this.collapsed && !this.horizontal && !this.stacked) {
      shift = startShift(el, this.renderRoot.querySelector(".link"));
    }
    return () => setHostVars(this, { "--_bk-nav-item-start-shift": shift ? `${shift}px` : "" });
  };

  private readLabel = () => {
    const l = this.labelEl;
    const cut = !!l && l.scrollWidth > l.clientWidth + 1;
    return () => { this.truncated = cut; };
  };

  private startLayout = new LayoutController(this, () => this.readStart());
  private labelLayout = new LayoutController(this, () => this.readLabel());

  protected override async settling() {
    await this.startLayout.done;
  }

  /** Called by `setTriggerAria()`: the component replaces the inner control when the rail look changes. */
  forwardAria(aria: TriggerAria) {
    this.forwarded = { ...this.forwarded, ...aria };
  }

  /** The item stands in the list of a `bk-nav` or a `bk-nav-group`: it is a list item there, and only there. */
  private listed = false;

  connectedCallback() {
    super.connectedCallback();
    if (this.hasUpdated) this.requestUpdate(); // watches the sizes again
    Object.assign(this, navLook(this));
    // An item that a component renders by itself (the sidebar toggle of bk-shell-app) is in no list.
    const listed = !!this.parentElement?.closest("bk-nav, bk-nav-group");
    if (listed !== this.listed) { this.listed = listed; this.requestUpdate(); }
  }

  static styles = [base, srOnly, countBadge, interactive, navDrop, css`
    /* The tooltip of a nav item keeps a little more distance from the row. */
    bk-tooltip { --bk-tooltip-offset: var(--bk-space-2); }
    :host {
      display: block; -webkit-tap-highlight-color: transparent;
      /* Icon plus 1.5 × the row padding. */
      --_bk-nav-item-h: var(--bk-nav-item-height, calc(var(--bk-icon-md) + 1.5 * var(--bk-row-pad)));
    }
    .link {
      position: relative; display: flex; align-items: center; gap: var(--bk-nav-item-gap, var(--bk-row-gap));
      min-height: var(--_bk-nav-item-h); padding: 0 var(--bk-nav-item-padding, var(--bk-row-pad-inline));
      padding-inline-start: calc(var(--bk-nav-item-padding, var(--bk-row-pad-inline)) + var(--_bk-nav-indent, 0px));
      border-radius: var(--bk-nav-item-radius, var(--bk-row-radius));
      font: inherit; font-size: var(--bk-nav-item-font-size, var(--bk-text-sm));
      font-weight: var(--_bk-nav-tree-item-weight, var(--bk-nav-item-font-weight, var(--bk-weight-medium))); line-height: var(--bk-line-height-tight);
      color: var(--bk-nav-item-fg, var(--bk-text-muted)); text-decoration: none; user-select: none;
      /* Shared interaction states (interactive) with the nav tokens; inside the clipping sidebar / rail the ring goes inside the item */
      --_bk-interactive-hover: var(--bk-nav-item-hover-bg, var(--bk-hover));
      --_bk-interactive-pressed: var(--bk-nav-item-pressed-bg, var(--bk-pressed));
      --_bk-interactive-focus-offset: var(--bk-focus-offset-inset);
    }
    button.link { box-sizing: border-box; inline-size: 100%; border: 0; background: transparent; text-align: start; cursor: pointer; }
    /* The row tells its content the colour under it (a badge cuts its ring in it): the tint of hover or current over the
       ground of the nav. */
    .link { --bk-ground-tint: transparent; }
    @media (hover: hover) {
      :host(:not([disabled])) .link:hover { color: var(--bk-nav-item-hover-fg, var(--bk-text)); --bk-ground-tint: var(--_bk-interactive-hover); }
    }
    :host(:is([current], [expanded])) .link {
      --bk-ground-tint: var(--bk-nav-item-current-bg, var(--bk-current-bg));
      background: var(--bk-nav-item-current-bg, var(--bk-current-bg));
      box-shadow: var(--bk-nav-item-current-shadow, none);
      color: var(--bk-nav-item-current-fg, var(--bk-current-fg));
    }
    /* Current indicator: a short bar on the inline-start edge (transparent by default) */
    .link::before {
      content: ""; position: absolute; inset-inline-start: calc(-1 * var(--bk-space-0)); top: 25%; bottom: 25%;
      width: var(--bk-nav-item-current-indicator-width, var(--bk-indicator-width)); border-radius: var(--bk-radius-full);
      background: var(--bk-nav-item-current-indicator, transparent); opacity: 0;
      transition: opacity var(--bk-duration-fast);
    }
    :host(:is([current], [expanded])) .link::before { opacity: 1; }
    :host([disabled]) .link { background: transparent; }

    /* The icon column is at least one icon wide: a smaller mark (a status dot) sits centred in it, so names line up. */
    .icon {
      display: inline-flex; flex: none; position: relative; justify-content: center;
      min-inline-size: var(--bk-nav-item-icon-size, var(--bk-icon-sm)); color: var(--bk-nav-item-icon-color, var(--bk-text-muted));
    }
    :host(:not(:state(collapsed)):not(:state(horizontal))) .icon { margin-inline-start: var(--_bk-nav-item-start-shift, 0px); }
    :host(:is([current], [expanded])) .icon { color: var(--bk-nav-item-current-icon-color, var(--bk-accent-text)); }
    bk-icon, ::slotted(bk-icon) { --bk-icon-size: var(--bk-nav-item-icon-size, var(--bk-icon-sm)); }
    /* The ellipsis cuts the end of the label only: an accent above a capital is never cut off at the top. */
    .label { text-transform: var(--bk-nav-item-transform, none); letter-spacing: var(--bk-nav-item-tracking, normal); font-family: var(--bk-nav-item-font, inherit);
      flex: 1; min-width: 0; overflow-x: clip; overflow-y: visible; text-overflow: ellipsis; white-space: nowrap; }
    /*
     * The row's content is not hit by the pointer: a press on it lands on the link. Chromium starts no link drag from
     * text that is slotted into a link in a shadow root, so a row that an app drags (a session into a group) would only
     * drag from its empty parts. Interactive content belongs in the actions slot, outside the link.
     */
    .link :is(.icon, .label, .text) { pointer-events: none; }
    /* Two lines: the label on the first, the description cut on the second. */
    .text { flex: 1; min-width: 0; display: grid; padding-block: var(--bk-space-1); }
    .text .label { white-space: normal; overflow-wrap: anywhere; }
    .description {
      display: block; min-width: 0; overflow: hidden; white-space: nowrap; text-overflow: ellipsis;
      font-size: var(--bk-nav-item-description-font-size, var(--bk-text-sm)); font-weight: var(--bk-weight-regular);
      color: var(--bk-nav-item-description-color, var(--bk-text-muted));
    }
    /* The lead mark stands at the first line. */
    .link.two { align-items: flex-start; }
    /* Its box is as tall as the first line and centres what it holds: an icon, a small dot or a pulse all sit on the line. */
    .link.two .icon { margin-block-start: var(--bk-space-1); block-size: 1lh; align-items: center; }
    .end { display: inline-flex; align-items: center; flex: none; }
    .new-tab { flex: none; --bk-icon-size: var(--bk-nav-item-new-tab-size, var(--bk-icon-xs)); color: inherit; }
    :host(:dir(rtl)) .new-tab { scale: -1 1; }
    .link.two .new-tab { align-self: flex-start; margin-block-start: calc(var(--bk-space-1) + round(calc((1lh - var(--bk-nav-item-new-tab-size, var(--bk-icon-xs))) / 2), 1px)); }
    .tip-hint { display: block; font-weight: var(--bk-weight-regular); }
    /* The first letter of an item without an icon (rail): a box of one icon, the glyph centred on whole pixels, in the icon colour. */
    .initial {
      display: grid; place-items: center;
      inline-size: var(--bk-nav-item-icon-size, var(--bk-icon-sm)); block-size: var(--bk-nav-item-icon-size, var(--bk-icon-sm));
      font-size: var(--bk-nav-item-initial-font-size, var(--bk-text-md));
      line-height: var(--bk-nav-item-icon-size, var(--bk-icon-sm));
    }
    /* The end marks and the actions that take their place stand at the first line too. */
    .link.two .end { margin-block-start: var(--bk-space-1); block-size: 1lh; }
    /* A visual (avatar, logo, badge, picture) is as tall as the text: it is centred over both lines, not pushed up. */
    :host(:state(media-start)) .link.two .icon, :host(:state(media-end)) .link.two .end { align-self: center; margin-block: var(--bk-space-1); block-size: auto; }
    /* On one line too, a large visual makes the row taller: it keeps off the edges of the tint. */
    :host(:state(media-start):not(:state(collapsed))) .link .icon { margin-block: var(--bk-space-1); }
    /* In the rail, a picture fits into the square of the item. */
    :host(:state(collapsed)) ::slotted(:is(bk-picture, img)) { max-inline-size: calc(var(--_bk-nav-item-h) - 2 * var(--bk-space-1)); max-block-size: calc(var(--_bk-nav-item-h) - 2 * var(--bk-space-1)); }

    /* With actions: the link and the actions share one row, which takes hover and current as a whole. */
    .row { display: flex; align-items: center; border-radius: var(--bk-nav-item-radius, var(--bk-row-radius)); }
    .row > .link { flex: 1; min-width: 0; }
    .row.has-actions > .link { --_bk-interactive-hover: transparent; --_bk-interactive-pressed: transparent; }
    @media (hover: hover) {
      :host(:not([disabled])) .row.has-actions:hover { background: var(--bk-nav-item-hover-bg, var(--bk-hover)); }
      :host(:not([disabled])) .row.has-actions:hover > .link { color: var(--bk-nav-item-hover-fg, var(--bk-text)); }
    }
    :host(:is([current], [expanded])) .row.has-actions { background: var(--bk-nav-item-current-bg, var(--bk-current-bg)); box-shadow: var(--bk-nav-item-current-shadow, none); }
    :host(:is([current], [expanded])) .row.has-actions > .link { background: transparent; box-shadow: none; }
    /* The pointer adds its tint to the mark of the current item. It does not replace the mark. */
    :host(:is([current], [expanded]):not(:state(horizontal))) .link { --_bk-interactive-hover: var(--bk-nav-item-current-bg, var(--bk-current-bg)); --_bk-interactive-pressed: var(--_bk-interactive-hover); }
    :host(:is([current], [expanded]):not(:state(horizontal))) .row.has-actions > .link { --_bk-interactive-hover: transparent; }
    @media (hover: hover) {
      :host(:is([current], [expanded]):not(:state(horizontal), [disabled])) :is(.link:hover, .row.has-actions:hover) { background-image: linear-gradient(var(--bk-nav-item-hover-bg, var(--bk-hover)) 0 0); }
      :host(:is([current], [expanded]):not(:state(horizontal), [disabled])) .row.has-actions:hover { background-color: var(--bk-nav-item-current-bg, var(--bk-current-bg)); }
    }
    :host(:is([current], [expanded]):not(:state(horizontal), [disabled])) .link:active { background-image: linear-gradient(var(--bk-nav-item-pressed-bg, var(--bk-pressed)) 0 0); }
    :host(:is([current], [expanded]):not(:state(horizontal), [disabled])) .row.has-actions > .link { background-image: none; }
    .actions { display: none; flex: none; align-items: center; gap: var(--bk-space-0); padding-inline-end: var(--bk-space-1); }
    .row.two { align-items: flex-start; }
    .row.two .actions {
      block-size: calc(1lh + 2 * var(--bk-space-1));
      font-size: var(--bk-nav-item-font-size, var(--bk-text-sm)); line-height: var(--bk-line-height-tight);
    }
    .row.has-actions:focus-within .actions, :host(:state(popup-open)) .row.has-actions .actions { display: flex; }
    .row.has-actions:focus-within .end, :host(:state(popup-open)) .row.has-actions .end { display: none; }
    @media (hover: hover) {
      .row.has-actions:hover .actions { display: flex; }
      .row.has-actions:hover .end { display: none; }
    }
    @media (hover: none) { .row.has-actions .actions { display: flex; } .row.has-actions .end { display: none; } }
    /* An end mark and the actions that take its place share one spot: the end box is as wide as a small icon button and
       stands where the actions stand, so a dot swaps for the button in place and the label doesn't move. */
    .row.has-actions > .link { padding-inline-end: var(--bk-space-1); }
    .row.has-actions .end { min-inline-size: var(--bk-control-sm); justify-content: center; }
    .row.has-actions .actions { min-inline-size: var(--bk-control-sm); justify-content: center; }

    /* Shared count badge (countBadge) with the nav tokens on top */
    .count { background: var(--bk-nav-count-bg, var(--bk-count-bg)); color: var(--bk-nav-count-fg, var(--bk-count-fg)); }
    :host(:is([current], [expanded])) .count { background: var(--bk-nav-count-current-bg, var(--bk-surface)); color: var(--bk-nav-count-current-fg, var(--bk-text)); }
    .total {
      font-size: var(--bk-nav-total-font-size, var(--bk-text-sm)); font-weight: var(--bk-weight-regular); font-variant-numeric: tabular-nums;
      color: var(--bk-nav-total-fg, var(--bk-text-muted));
    }
    .dot {
      position: absolute; top: calc(-1 * var(--bk-space-0)); inset-inline-end: calc(-1 * var(--bk-space-0));
      width: var(--bk-nav-count-dot-size, var(--bk-space-2)); height: var(--bk-nav-count-dot-size, var(--bk-space-2)); border-radius: var(--bk-radius-full);
      background: var(--bk-nav-count-dot, var(--bk-accent-solid));
      box-shadow: 0 0 0 var(--bk-space-0) var(--bk-nav-count-dot-ring, var(--bk-app-sidebar-bg, transparent)), var(--bk-ring-separator);
    }

    /* rail-count: the number on the corner, solid, so it reads on a logo too. */
    .count.rail-count, :host(:is([current], [expanded])) .count.rail-count {
      position: absolute; top: calc(-1 * var(--bk-space-2)); inset-inline-end: calc(-1 * var(--bk-space-2));
      background: var(--bk-nav-rail-count-bg, var(--bk-nav-count-dot, var(--bk-accent-solid))); color: var(--bk-nav-rail-count-fg, var(--bk-on-accent));
      box-shadow: 0 0 0 var(--bk-space-0) var(--bk-nav-count-dot-ring, var(--bk-app-sidebar-bg, transparent)), var(--bk-ring-separator);
    }

    /* Collapsed rail: a square icon button, label visually hidden but still the accessible name */
    :host(:state(collapsed)) bk-tooltip { display: flex; justify-content: center; }
    :host(:state(collapsed)) .link {
      justify-content: center; padding: 0; width: var(--bk-nav-rail-item-width, var(--_bk-nav-item-h));
      min-height: var(--_bk-nav-item-h);
    }
    .count.tip-count {
      margin-inline-start: var(--bk-space-1);
      background: var(--bk-nav-tooltip-count-bg, var(--bk-surface)); color: var(--bk-nav-tooltip-count-fg, var(--bk-text));
    }
    /* Horizontal (tab row): the variant of the nav sets the mark of the current item (an underline by default) */
    /* A horizontal nav has its own height and padding: an item in a header row is taller and roomier than a row of a
       vertical nav, and the tokens of the vertical nav (in the drawer) do not change it. */
    :host(:state(horizontal)) { --_bk-nav-item-h: var(--bk-nav-horizontal-item-height, var(--bk-control-md)); }
    :host(:state(horizontal)) .link {
      white-space: nowrap; border-radius: var(--_bk-nav-mark-radius, var(--bk-nav-item-radius, var(--bk-row-radius)));
      padding: 0 var(--bk-nav-horizontal-item-padding, var(--bk-space-3));
    }
    :host(:state(horizontal)) .link::before {
      inset: auto var(--bk-nav-horizontal-item-padding, var(--bk-space-3)) calc(-1 * var(--bk-nav-horizontal-indicator-offset, var(--_bk-nav-indicator-offset, var(--bk-space-3))));
      width: auto; height: var(--bk-nav-horizontal-indicator-width, var(--bk-indicator-width)); top: auto;
      background: var(--bk-nav-horizontal-indicator, var(--bk-accent-solid)); display: var(--_bk-nav-mark-bar, block);
    }
    :host(:state(horizontal):is([current], [expanded])) .link {
      background: var(--_bk-nav-mark-bg, var(--bk-nav-horizontal-current-bg, transparent));
      color: var(--_bk-nav-mark-fg, var(--bk-nav-item-current-fg, var(--bk-current-fg)));
      /* A filled mark stays under the pointer. */
      --_bk-interactive-hover: var(--_bk-nav-mark-bg, var(--bk-nav-item-hover-bg, var(--bk-hover)));
      --_bk-interactive-pressed: var(--_bk-nav-mark-bg, var(--bk-nav-item-pressed-bg, var(--bk-pressed)));
    }
    :host(:state(horizontal):is([current], [expanded])) .icon { color: var(--_bk-nav-mark-fg, var(--bk-nav-item-current-icon-color, var(--bk-accent-text))); }
    @media (hover: hover) { :host(:state(horizontal):is([current], [expanded])) .link:hover { background: var(--_bk-nav-mark-bg, var(--bk-nav-item-hover-bg, var(--bk-hover))); color: var(--_bk-nav-mark-fg, var(--bk-nav-item-current-fg, var(--bk-current-fg))); } }
    :host(:state(horizontal)) .label { overflow: visible; }
    /* The label below the icon, in the middle of the item. */
    :host(:state(stacked)) .link {
      flex-direction: column; justify-content: center; gap: var(--bk-space-0); inline-size: 100%; min-block-size: 0; padding: var(--bk-space-2) var(--bk-space-1);
      font-size: var(--bk-nav-stacked-font-size, var(--bk-text-xs)); --bk-nav-item-icon-size: var(--bk-nav-stacked-icon-size, var(--bk-icon-md));
    }
    :host(:state(stacked)) .label { flex: none; max-inline-size: 100%; overflow-x: clip; }
    :host(:state(stacked)) .link::before { display: none; }
    :host(:state(stacked)) .row, :host(:state(stacked)) .row > .link { min-inline-size: 0; }
    @media (forced-colors: active) {
      :host(:state(horizontal)) .link::before { background: Highlight; }
      :host(:is([current], [expanded])) .link { outline: 2px solid Highlight; outline-offset: -2px; }
      .count, .tip-count { border: var(--bk-border-width) solid CanvasText; }
      .dot { background: Highlight; }
    }
  `];

  private get hasCount() {
    return this.count !== undefined && this.count !== null && this.count !== "";
  }

  /** `total` as text: a number in the format of the locale, other text as it is. */
  private get totalText() {
    const t = this.total;
    if (t === undefined || t === null || t === "") return "";
    const n = typeof t === "number" ? t : Number(t);
    return Number.isFinite(n) && String(t).trim() !== "" ? new Intl.NumberFormat(this.i18n.locale).format(n) : String(t);
  }

  protected willUpdate(changed: PropertyValues) {
    super.willUpdate(changed);
    for (const state of ["collapsed", "horizontal", "stacked"] as const) {
      if (this[state]) this.internals.states.add(state);
      else this.internals.states.delete(state);
    }
    // The label text names the link and fills the tooltip in the rail (read only, no writes).
    const light = lightDom(this);
    this.text = light ? ownText(light).replace(/\s+/g, " ").trim() : "";
    this.hasDescription = !!this.description || !!lightDom(this)?.querySelector(':scope > [slot="description"]');
    // Empty icon / end boxes would still take a flex gap.
    this.hasStart = !!this.icon || !!lightDom(this)?.querySelector(':scope > [slot="start"]');
    this.initial = this.collapsed && !this.hasStart && this.text ? initialOf(this.text, localeOf(this)) : "";
    this.hasEnd = this.hasCount || !!this.totalText || !!lightDom(this)?.querySelector(':scope > [slot="end"]');
    this.hasActions = !!lightDom(this)?.querySelector(':scope > [slot="actions"]');
    // A visual in start or end is centred over the two lines; an icon stays on the first line.
    for (const [slot, state] of [["start", "media-start"], ["end", "media-end"]] as const) {
      const media = !!lightDom(this)?.querySelector(`:scope > [slot="${slot}"]:is(${MEDIA})`);
      if (media) this.internals.states.add(state);
      else this.internals.states.delete(state);
    }
  }

  private children$ = new ChildrenController(this);
  private onLabelSlot = () => {
    if (this.children$.changed) this.requestUpdate();
    // A new text can be cut where the old one was not; the size of the box does not change.
    this.labelLayout.request();
  };

  render() {
    // Keep list semantics in the rendered DOM: audits that do not read
    // ElementInternals must also see a list item around the link.
    return html`<div role=${this.listed ? "listitem" : nothing}>${this.renderContent()}</div>`;
  }

  private renderContent() {
    const hasCount = this.hasCount;
    const collapsed = this.collapsed, { stacked } = this, mark = collapsed || stacked; // no room beside the label
    // In the rail the label is a tooltip; a cut label names the link in full, so its tooltip does not repeat it as a description.
    const total = this.totalText;
    const name = collapsed && this.text ? [this.text, total, hasCount ? this.count : ""].filter(Boolean).join(" ") : this.truncated && this.text ? this.text : undefined;
    const newTab = this.href !== undefined && this.target === "_blank";
    const newTabText = newTab ? this.i18n.t("opensInNewTab") : "";
    const label = name && newTab ? this.i18n.t("opensInNewTabNamed", { label: name }) : name;
    const hint = this.hint?.trim() || "";
    const inner = html`
      <span class="icon" ?hidden=${!this.hasStart && !(mark && (hasCount || this.initial))}><slot name="start" @slotchange=${this.onLabelSlot}>${this.icon ? html`<bk-icon name=${this.icon}></bk-icon>` : nothing}</slot>${this.initial ? html`<span class="initial" part="initial" aria-hidden="true">${this.initial}</span>` : nothing}${mark && hasCount ? this.railCount ? html`<span class="count rail-count" aria-hidden="true">${this.count}</span>` : html`<span class="dot" aria-hidden="true"></span>` : nothing}</span>
      ${this.hasDescription && !mark
        ? html`<span class="text"><span class="label"><slot @slotchange=${this.onLabelSlot}></slot></span><span class="description"><slot name="description" @slotchange=${this.onLabelSlot}>${this.description}</slot></span></span>`
        : html`<span class="label ${collapsed ? "sr-only" : ""}"><slot @slotchange=${this.onLabelSlot}></slot></span><slot name="description" hidden @slotchange=${this.onLabelSlot}></slot>`}
      ${newTab ? html`<bk-icon class="new-tab" part="new-tab" name="external" ?hidden=${mark}></bk-icon><span class="sr-only">${newTabText}</span>` : nothing}
      <span class="end ${mark ? "sr-only" : ""}" ?hidden=${!this.hasEnd}><slot name="end" @slotchange=${this.onLabelSlot}>${total ? html`<span class="total" part="total">${total}</span>` : nothing}${hasCount ? html`<span class="count" part="count">${this.count}</span>` : nothing}</slot></span>
    `;
    const f = this.forwarded;
    const popup = ifDefined(f.haspopup ?? undefined);
    const target = this.panel && this.isConnected ? (this.getRootNode() as Document | ShadowRoot).getElementById?.(this.panel) : null;
    const controls = target ? [target] : controlsList(f.controls);
    const expanded = this.panel ? String(this.expanded) : ifDefined(f.expanded === undefined || f.expanded === null ? undefined : String(f.expanded));
    // No href: an action, not a place to go.
    const link = this.href === undefined
      ? html`<button type="button" id="link" class="link interactive ${this.hasDescription && !mark ? "two" : ""}" part="link" ?disabled=${this.disabled}
          aria-current=${ifDefined(this.current ? "page" : undefined)} aria-label=${ifDefined(label)} aria-haspopup=${popup} aria-expanded=${expanded} .ariaControlsElements=${controls}>${inner}</button>`
      : html`<a id="link" class="link interactive ${this.hasDescription && !mark ? "two" : ""}" part="link"
        href=${ifDefined(this.disabled ? undefined : this.links.href(this.href))} @click=${this.links.click} target=${ifDefined(this.target)}
        rel=${ifDefined(this.rel ?? (this.target === "_blank" ? "noopener noreferrer" : undefined))}
        role=${ifDefined(this.disabled ? "link" : undefined)} aria-disabled=${ifDefined(this.disabled ? "true" : undefined)}
        aria-current=${ifDefined(this.current ? "page" : undefined)} aria-label=${ifDefined(label)} aria-haspopup=${popup} aria-expanded=${expanded} .ariaControlsElements=${controls}>${inner}</a>`;
    if (!collapsed) {
      const actions = this.hasActions && !this.disabled && !stacked;
      const placement = this.horizontal ? (stacked ? "top" : "bottom") : "end";
      // A cut label and a hint share one tooltip. The label in it repeats the name (`aria-hidden`): only the hint is the description.
      const tip = this.truncated && this.text
        ? html`<bk-tooltip for="link" placement=${placement} delay="500"><span slot="content"><span aria-hidden="true">${this.text}</span>${hint ? html` <span class="tip-hint" part="hint">${hint}</span>` : nothing}</span></bk-tooltip>`
        : hint ? html`<bk-tooltip for="link" placement=${placement} delay="500" content=${hint}></bk-tooltip>` : nothing;
      return html`<div class="row ${actions ? "has-actions" : ""} ${this.hasDescription && !stacked ? "two" : ""}">${link}<span class="actions" ?hidden=${!actions} @open=${this.popups} @close=${this.popups}><slot name="actions" @slotchange=${this.onLabelSlot}></slot></span></div>${tip}`;
    }
    if (!this.text) return link;
    // The label (and count) in the tooltip repeat the name: only the hint is the description.
    return html`<bk-tooltip placement="end" delay="250">${link}<span slot="content"><span aria-hidden="true">${this.text}${hasCount ? html` <span class="count tip-count">${this.count}</span>` : nothing}</span>${hint ? html` <span class="tip-hint" part="hint">${hint}</span>` : nothing}</span></bk-tooltip>`;
  }
}

define("bk-nav-item", BkNavItem);

declare global {
  interface HTMLElementTagNameMap { "bk-nav-item": BkNavItem; }
}
