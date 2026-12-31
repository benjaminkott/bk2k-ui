import { css, html, nothing, type PropertyValues } from "lit";
import { BkElement } from "../internal/element.js";
import { readSoon } from "../internal/layout.js";
import { ifDefined } from "lit/directives/if-defined.js";
import { LocalizeController } from "../i18n.js";
import { define } from "../internal/define.js";
import { LinkController } from "../internal/link.js";
import { SlotController } from "../internal/slots.js";
import { base, srOnly } from "../internal/styles.js";
import "./bk-icon.js";
// texts: the texts that this module uses (scripts/text-parts.mjs, `make texts`)
import "#bk/i18n/parts/en/components/bk-item.js";
import "#bk/i18n/parts/de/components/bk-item.js";
import "#bk/i18n/parts/load/components/bk-item.js";
// end of texts
export type { NavigateDetail } from "../internal/link.js";
import { ownText } from "../internal/own-text.js";
// icons: the core icons that this module draws (scripts/icon-imports.mjs, `make icons`)
import "../icons/set/check.js";
import "../icons/set/description.js";
// end of icons

/** Layout primitives that add a gap between their children. */
const SPACED = new Set(["bk-stack", "bk-lines"]);
let spacedWarned = false;

/**
 * A row of content: a leading visual, a title with an optional description, and trailing meta or
 * actions.
 *
 * The building block for settings rows, lists of people, files, payment methods or integrations.
 * It is content without a surface. Put items in a `<bk-item-group>` for list semantics and dividers,
 * and in a `<bk-card>`/`<bk-surface>` for a frame.
 * Put rows in a `<bk-item-group>`, not in a `<bk-stack>` or `<bk-lines>`. A row has its own block padding, and the gap of the
 * stack adds to it. The item shows a warning in the console when it finds such rows.
 * In a `<bk-card>` with a `start` visual, the visual of the item has the width of that column and is centred in it. Its
 * text then starts at the same position as the heading of the card.
 *
 * ```html
 * <bk-item icon="lock" description="Two-factor authentication is on">
 *   Security
 *   <bk-button slot="end" size="sm">Manage</bk-button>
 * </bk-item>
 * ```
 *
 * With `href` the title becomes a link whose hit area covers the whole row (hover and focus ring on
 * the row). Controls in `end` stay clickable on their own. Only a linked row has inline padding. A row
 * without `href` has no hover background, so its text aligns with the text around it.
 *
 * With too little room, `end` moves to a line of its own below the text, at the end of the row. This depends on the width of the
 * row, not of the window: the app writes no media query. The text beside `end` is at least --bk-item-text-min wide, the `start`
 * visual not included. So a chip or an icon button stays beside the text on a phone, and a group of controls moves. Controls
 * that are wider than the row wrap. With `overflow="ellipsis"`, `end` stays beside the text.
 *
 * `end-description` is a second line of text under `end`, for example a time and the model of a task. The two lines are on the
 * baselines of the title and of the first line of the description, at the end of the row. They do not wrap. With
 * `align="start"` they stay at the top beside a long title or description.
 *
 * ```html
 * <bk-item align="start" description="Checks the links of all pages">
 *   Link check
 *   <span slot="end">4 min</span><span slot="end-description">Nightly</span>
 * </bk-item>
 * ```
 *
 * A title or a description on several lines leaves no single word on its last line. In a cell of a `<bk-grid>` beside a taller
 * neighbour, the row is in the middle of the cell. With `align="start"` it stays at the top.
 *
 * In a `<bk-item-group selection="single|multiple">` the item is a row of a grid that the user
 * selects (`aria-selected`). It has the hover, pressed and selected looks, and a check at the
 * end when selected (`hide-check` on the group removes it). `value` is the value that the group reports.
 *
 * An `<img>` or a `<bk-picture>` in `start` has a fixed box: as high as --bk-item-media-size, as wide as
 * --bk-item-media-ratio sets (default square). The image fills the box and keeps its own aspect ratio. The
 * box crops the part that does not fit. So every row has the same thumbnail size, whatever the size of the image. Set the
 * ratio of the pictures of a list on the group: `bk-item-group { --bk-item-media-ratio: 4 / 3; }`. A
 * `<bk-picture>` uses the ratio of the box and fills it. It needs no `ratio` of its own.
 *
 * ```html
 * <bk-item description="Release 2"><img slot="start" src="/plate.jpg" alt="">Plate A</bk-item>
 * ```
 *
 * `unread` marks a new item (a notification): a dot before the title, a tint, and the hidden text "Unread"
 * in the name of the row.
 *
 * **Swipe actions (touch).** Controls in `swipe-end` (and `swipe-start`) are behind the row. A finger swipe
 * moves the row aside and shows them. The row scrolls sideways only on touch screens (`pointer: coarse`).
 * With a mouse or the keyboard it does not scroll. A swipe is never the only way. Offer each action also in a
 * `<bk-menu-context>` around the row or a `<bk-menu>` in `end`, so the keyboard can use it.
 * Hidden actions are `inert`. `openSwipe()` and `closeSwipe()` open and close the row from code. Escape closes it.
 *
 * ```html
 * <bk-menu-context><bk-item slot="target">Report.pdf
 *   <bk-button slot="swipe-end" tone="danger" variant="solid" label="Delete Report.pdf">Delete</bk-button>
 * </bk-item>…</bk-menu-context>
 * ```
 *
 * @slot - The title.
 * @slot start - Leading visual: `<bk-avatar>`, `<bk-logo>`, `<bk-icon>`, `<bk-spinner>` (as large as an icon), `<bk-icon-tile>`, an `<img>` or a `<bk-picture>` (a thumbnail of a fixed size; instead of `icon`).
 * @slot description - Rich secondary line instead of the `description` attribute.
 * @slot end - Trailing content: meta text, a `<bk-chip>`, buttons, a switch.
 * @slot end-description - A second line of text under `end`, level with the description. `end` then contains text too.
 * @slot swipe-end - Actions that a swipe towards the start reveals at the inline end of the row (touch only). Buttons with a `label`.
 * @slot swipe-start - Actions that a swipe towards the end reveals at the inline start of the row (touch only).
 * @slot handle - A drag handle (`data-sortable-handle`) that is visible while the group is `editing`.
 * @csspart base - The row.
 * @csspart start - The leading visual wrapper.
 * @csspart title - The title (the `<a>` with `href`).
 * @csspart description - The secondary line.
 * @csspart end - The trailing wrapper.
 * @csspart end-description - The second line of the end.
 * @csspart swipe-end - The wrapper of the `swipe-end` actions.
 * @csspart swipe-start - The wrapper of the `swipe-start` actions.
 * @csspart box - The checkbox of a row in an `editing` group.
 * @csspart handle - The wrapper of the `handle` slot.
 * @csspart check - The check of a selected row in a selectable group.
 * @cssprop --bk-item-pad-block - Block padding (default --bk-row-pad).
 * @cssprop --bk-item-pad-inline - Inline padding (default 0, so the text aligns with the content around it;
 *   --bk-space-3 with `href`, space for the hover background; 0 in a `divided` group, where the hover fills the row between the lines).
 * @cssprop --bk-item-gap - Space between start, text and end (default --bk-space-3). Under the start visual of a `<bk-card>`,
 *   the space between the visual and the text is the gap of the card header (--bk-space-cluster).
 * @cssprop --bk-item-text-min - Minimum width of the text (without the `start` visual) before `end` moves below it (default --bk-measure-min; three quarters of it beside a `start` visual).
 * @cssprop --bk-item-text-gap - Space between title and description (default --bk-space-0).
 * @cssprop --bk-item-radius - Corner radius of hover and focus (default --bk-radius-md).
 * @cssprop --bk-item-fg - Title colour (default --bk-text).
 * @cssprop --bk-item-font-weight - Title weight (default --bk-weight-medium).
 * @cssprop --bk-item-font-size - Title size (default --bk-type-body).
 * @cssprop --bk-item-description-fg - Description colour (default --bk-text-muted).
 * @cssprop --bk-item-description-font-size - Description size (default --bk-type-small).
 * @cssprop --bk-item-media-size - Height of an `<img>` or `<bk-picture>` in `start` (default --bk-control-md, the size of a `<bk-icon-tile>`).
 * @cssprop --bk-item-media-ratio - Aspect ratio of the box of the image, width / height (default 1). The image fills the box.
 * @cssprop --bk-item-media-radius - Corner radius of the image (default --bk-radius-md).
 * @cssprop --bk-item-media-bg - Background of the box while the image loads (default --bk-layer-sunken-bg).
 * @cssprop --bk-item-icon-color - Colour of the `icon` (default --bk-text-muted).
 * @cssprop --bk-item-hover-bg - Hover background of a linked or selectable row (default --bk-hover).
 * @cssprop --bk-item-pressed-bg - Pressed background of a linked or selectable row (default --bk-pressed).
 * @cssprop --bk-item-selected-bg - Background of a selected row in a selectable group (default --bk-selected).
 * @cssprop --bk-item-selected-fg - Title and check colour of a selected row (default --bk-accent-text).
 * @cssprop --bk-item-unread-bg - Background of an `unread` row (default --bk-accent-soft).
 * @cssprop --bk-item-unread-dot - Colour of the dot of an `unread` row (default --bk-accent-solid).
 * @cssprop --bk-item-unread-dot-size - Diameter of the dot (default --bk-space-2).
 * @cssprop --bk-item-swipe-action-width - Width of each swipe action (default --bk-control-lg times 2).
 * @cssprop --bk-item-edit-gap - Space between the checkbox, the row and the handle in an `editing` group (default --bk-space-3).
 * @cssprop --bk-item-edit-box-size - Size of the checkbox in an `editing` group (default --bk-icon-md).
 * @cssprop --bk-item-edit-box-border - Border of the checkbox (default --bk-line-strong).
 * @cssprop --bk-item-edit-box-checked-bg - Background of the checked checkbox (default --bk-accent-solid).
 * @cssprop --bk-item-edit-box-checked-fg - Check colour of the checked checkbox (default --bk-on-accent).
 * @fires {ToggleEvent} toggle - The element fires a `ToggleEvent` (`newState` `open` or `closed`) after a swipe opens or closes the actions. It does not bubble.
 *
 * @fires {CustomEvent<NavigateDetail>} navigate - A plain click on the link (primary button, no modifier key, no other `target`, no `download`); `detail.href` is the resolved address. The event bubbles, is composed and is cancelable: `preventDefault()` stops the browser, and the router of the app handles the navigation.
 * @tag bk-item
 * @keyboard Escape - Close the open swipe actions.
 * @a11y In a `<bk-item-group>` the row is a `listitem`. A selectable row is a `row` with `aria-selected`. With `href` the title is a native link whose target covers the row. The controls in the row stay separate stops.
 */
export class BkItem extends BkElement {
  static properties = {
    icon: {},
    description: {},
    href: {},
    overflow: { reflect: true },
    align: { reflect: true },
    target: {},
    rel: {},
    download: {},
    value: {},
    unread: { type: Boolean, reflect: true },
    swipe: { state: true },
    editing: { state: true },
    selectable: { state: true },
    selected: { state: true },
    hideCheck: { state: true },
  };

  /** Leading icon name (shorthand for a `<bk-icon>` in `start`). */
  declare icon: string | undefined;
  /** Secondary line under the title. */
  declare description: string;
  /** Makes the row a link. */
  declare href: string | undefined;
  /** `ellipsis`: title and description stay on one line each. Text that does not fit ends with an ellipsis. Same name and value as `bk-text`. */
  declare overflow: "ellipsis" | undefined;
  /** `start`: the leading visual and the end are on the first line, for rows with long text. Unset (default): centred. */
  declare align: "start" | undefined;
  /** Link target. The item passes it to the inner `<a>` when `href` is set. */
  declare target: string | undefined;
  /** Link `rel`. The item passes it to the inner `<a>` when `href` is set. */
  declare rel: string | undefined;
  /** File name for a download. The item passes it to the inner `<a>` when `href` is set. */
  declare download: string | undefined;
  /** The value that a selectable `<bk-item-group>` reports for this row (default: the title text). */
  declare value: string | undefined;
  /** Marks the item as new: a dot, a tint and the hidden text "Unread". */
  declare unread: boolean;
  /** Which swipe side is open: `start`, `end` or null. */
  private declare swipe: "start" | "end" | null;
  /** The group is in edit mode: a checkbox shows at the start and the `handle` slot at the end. Set by `<bk-item-group>`. */
  private declare editing: boolean;
  /** In a selectable group: the row is one row of a grid. Set by `<bk-item-group>`. */
  private declare selectable: boolean;
  /** In a selectable group: the row is selected. Set by `<bk-item-group>`. */
  private declare selected: boolean;
  /** In a selectable group with `hide-check`: the row has no check. Set by `<bk-item-group>`. */
  private declare hideCheck: boolean;

  private slots = new SlotController(this);
  private i18n = new LocalizeController(this);
  private internals = this.attachInternals();

  private links = new LinkController(this);

  constructor() {
    super();
    this.unread = false;
    this.swipe = null;
    this.editing = false;
    this.description = "";
    this.selectable = false;
    this.selected = false;
    this.hideCheck = false;
  }

  connectedCallback() {
    super.connectedCallback();
    if (!this.selectable) this.internals.role = this.parentElement?.localName === "bk-item-group" ? "listitem" : null;
    this.warnSpaced();
  }

  /** Rows in a stack have the gap of the stack in addition to their padding. They belong in a `<bk-item-group>`. */
  private warnSpaced() {
    if (spacedWarned || !SPACED.has(this.parentElement?.localName ?? "")) return;
    // After the parser added the siblings.
    requestAnimationFrame(() => {
      const parent = this.parentElement;
      if (spacedWarned || !parent || !SPACED.has(parent.localName)) return;
      if ([...parent.children].filter((c) => c.localName === "bk-item").length < 2) return;
      spacedWarned = true;
      console.warn(`<bk-item>: rows in a <${parent.localName}> get its gap in addition to their own padding. Put the rows in a <bk-item-group>.`, parent);
    });
  }

  /** The value of the row: `value`, otherwise the title text. */
  get itemValue() {
    return this.value ?? ownText(this).trim();
  }

  /**
   * Makes the item a row of a selectable grid (`state`) or a list item again (null). `<bk-item-group>`
   * calls this method.
   */
  setSelectState(state: { selected: boolean; hideCheck?: boolean } | null) {
    const i = this.internals;
    this.hideCheck = !!state?.hideCheck;
    this.selectable = !!state;
    this.selected = !!state?.selected;
    i.role = state ? "row" : this.parentElement?.localName === "bk-item-group" ? "listitem" : null;
    i.ariaSelected = state ? String(this.selected) : null;
    if (state) {
      i.states.add("selectable");
      this.selected ? i.states.add("selected") : i.states.delete("selected");
    } else {
      i.states.delete("selectable");
      i.states.delete("selected");
    }
  }

  /** Moves the focus to the row: to its link (`href`), or to the row itself in a selectable group. A plain row takes no focus. */
  focus(options?: FocusOptions) {
    const link = this.selectable ? null : this.renderRoot?.querySelector<HTMLElement>(".link");
    if (link) link.focus(options);
    else super.focus(options);
  }

  /** Opens the swipe actions of `side` (default `end`), as a swipe does. */
  openSwipe(side: "start" | "end" = "end") {
    const box = this.shadowRoot?.querySelector<HTMLElement>(".swipe");
    const panel = this.shadowRoot?.querySelector<HTMLElement>(`.swipe-${side}`);
    if (!box || !panel) return;
    const sign = this.matches(":dir(rtl)") ? -1 : 1;
    box.scrollTo({ left: sign * (side === "end" ? panel.offsetWidth + this.startWidth() : 0), behavior: "instant" });
  }

  /** Closes the swipe actions. */
  closeSwipe(): void;
  /** @internal `start`: the width of the start panel, already read. */
  closeSwipe(start?: number): void;
  closeSwipe(start = this.startWidth()) {
    const box = this.shadowRoot?.querySelector<HTMLElement>(".swipe");
    if (!box) return;
    box.scrollTo({ left: (this.matches(":dir(rtl)") ? -1 : 1) * start, behavior: "instant" });
  }

  private startWidth() {
    return this.shadowRoot?.querySelector<HTMLElement>(".swipe-start")?.offsetWidth ?? 0;
  }

  /** The row is between the panels. The swipe state follows the scroll position. */
  private onSwipeScroll = (e: Event) => {
    const box = e.currentTarget as HTMLElement;
    const at = Math.abs(box.scrollLeft) - this.startWidth();
    const end = this.shadowRoot!.querySelector<HTMLElement>(".swipe-end")?.offsetWidth ?? 0;
    const next = at > end / 2 ? "end" : at < -this.startWidth() / 2 && this.startWidth() ? "start" : null;
    if (next === this.swipe) return;
    this.swipe = next;
    this.dispatchEvent(new ToggleEvent("toggle", { oldState: next ? "closed" : "open", newState: next ? "open" : "closed" }));
  };

  private onSwipeKey = (e: KeyboardEvent) => {
    if (e.key === "Escape" && this.swipe) {
      e.stopPropagation();
      this.closeSwipe();
    }
  };

  protected updated(changed: PropertyValues) {
    super.updated(changed);
    // The row is the first snap position: start it past the `swipe-start` panel.
    if (this.slots.has("swipe-start") && !this.swipeReady) {
      this.swipeReady = true;
      readSoon(() => {
        const width = this.startWidth();
        return () => this.closeSwipe(width);
      });
    }
  }
  private swipeReady = false;

  /** `<bk-item-group>` calls this method while it is `editing`. */
  setEditing(on: boolean) {
    this.editing = on;
    on ? this.internals.states.add("editing") : this.internals.states.delete("editing");
  }

  static styles = [base, srOnly, css`
    /* The align attribute is also a legacy HTML presentational hint that aligns text; only !important beats it. */
    /* The row is in the middle of a host that is taller than it: a cell of a grid beside a neighbour with more lines. */
    :host { display: block; align-content: safe center; text-align: inherit !important; }
    :host([align="start"]) { align-content: normal; }
    .swipe { display: contents; }
    .swipe.on { display: flex; overflow-x: hidden; overscroll-behavior-x: contain; scrollbar-width: none; scroll-snap-type: x mandatory; }
    .swipe.on::-webkit-scrollbar { display: none; }
    /* Only a finger scrolls the row sideways: with a mouse or the keyboard the row stays closed. */
    @media (pointer: coarse) { .swipe.on { overflow-x: auto; } }
    @media (prefers-reduced-motion: no-preference) { .swipe.on { scroll-behavior: smooth; } }
    .swipe.on > .row { flex: 0 0 100%; min-inline-size: 0; scroll-snap-align: start; }
    .swipe-start, .swipe-end { flex: none; display: flex; align-items: stretch; }
    .swipe-start[hidden], .swipe-end[hidden] { display: none; }
    .swipe-start { scroll-snap-align: start; }
    .swipe-end { scroll-snap-align: end; }
    .swipe-start ::slotted(*), .swipe-end ::slotted(*) { inline-size: var(--bk-item-swipe-action-width, calc(var(--bk-control-lg) * 2)); }
    .row {
      /* Set here, not inherited: a private padding of a container around the item must not reach it. */
      --_bk-item-pad-inline: 0px;
      position: relative; display: flex; flex-wrap: wrap; align-items: center; gap: var(--bk-item-gap, var(--bk-space-3));
      /* --_bk-item-inset: the inset that a group with a surface gives to all its rows (see bk-item-group). */
      padding: var(--bk-item-pad-block, var(--bk-row-pad)) var(--bk-item-pad-inline, var(--_bk-item-inset, var(--_bk-item-pad-inline)));
      border-radius: var(--bk-item-radius, var(--_bk-item-link-radius, var(--bk-radius-md)));
      transition: background-color var(--bk-duration-fast);
    }
    /* Under the start visual of a card (--_bk-card-start-size), the visual takes the width of that column and centres in
       it, and the text starts where the heading of the card starts. */
    .start { flex: none; display: inline-flex; justify-content: center; min-inline-size: var(--_bk-card-start-size, 0px); color: var(--bk-item-icon-color, var(--bk-text-muted)); --bk-icon-size: var(--bk-icon-md); }
    /* A spinner takes the place of an icon (a running state among other states), so it has the size of one. */
    ::slotted(bk-spinner[slot="start"]) { --bk-spinner-size: var(--bk-icon-md); }
    /* An image in start is a thumbnail of a fixed box: the token sets its height, the ratio its width; the image covers the box. */
    ::slotted(img[slot="start"]) {
      display: block; block-size: var(--bk-item-media-size, var(--bk-control-md)); inline-size: auto;
      aspect-ratio: var(--bk-item-media-ratio, 1); object-fit: cover;
      border-radius: var(--bk-item-media-radius, var(--bk-radius-md)); background: var(--bk-item-media-bg, var(--bk-layer-sunken-bg));
    }
    ::slotted(bk-picture[slot="start"]) {
      --bk-picture-width: calc(var(--bk-item-media-size, var(--bk-control-md)) * var(--bk-item-media-ratio, 1));
      --bk-picture-ratio: var(--bk-item-media-ratio, 1);
      --bk-picture-radius: var(--bk-item-media-radius, var(--bk-radius-md));
      --bk-picture-bg: var(--bk-item-media-bg, var(--bk-layer-sunken-bg));
    }
    /* Start and text stay on one line. With too little room, only the end moves to a line of its own. */
    .lead {
      /* The basis is the visual plus the smallest text (the width of .text), so a wide visual does not take room from the text. */
      flex: 1 1 auto; inline-size: min-content; min-inline-size: 0;
      display: flex; align-items: center; gap: var(--bk-item-gap, var(--_bk-card-start-gap, var(--bk-space-3)));
    }
    /* One column that never grows past the row: a description with a truncated text in it (a long prompt) cuts the text
       instead of running under the end. */
    .text { flex: 1 1 auto; inline-size: var(--bk-item-text-min, var(--bk-measure-min)); min-inline-size: 0; display: grid; grid-template-columns: minmax(0, 1fr); gap: var(--bk-item-text-gap, var(--bk-space-0)); }
    .start:not([hidden]) + .text { inline-size: var(--bk-item-text-min, calc(var(--bk-measure-min) * 0.75)); }
    .title {
      color: var(--bk-item-fg, var(--bk-text)); font-size: var(--bk-item-font-size, var(--bk-type-body));
      font-weight: var(--bk-item-font-weight, var(--bk-weight-medium)); line-height: var(--bk-line-height-heading);
      text-decoration: none; overflow-wrap: anywhere; text-wrap-style: var(--bk-body-wrap);
    }
    .desc {
      color: var(--bk-item-description-fg, var(--bk-text-muted)); font-size: var(--bk-item-description-font-size, var(--bk-type-small));
      line-height: var(--bk-line-height-body); overflow-wrap: anywhere; text-wrap-style: var(--bk-body-wrap);
    }
    /* align="start": the visual and the end line up with the title, not with the middle of a long text. */
    :host([align="start"]) .row, :host([align="start"]) .lead { align-items: flex-start; }
    :host([align="start"]) .start {
      margin-block-start: max(0px, round(calc((var(--bk-line-height-heading) - var(--bk-icon-md)) / 2), 1px));
    }
    /* overflow="ellipsis": one line each. The row does not wrap: the text gives way with an ellipsis.
       solo: only the check is at the end. It stays beside the text at each width. */
    :host([overflow="ellipsis"]) .row, .row.solo { flex-wrap: nowrap; }
    :host([overflow="ellipsis"]) .lead { flex-basis: 0; }
    :host([overflow="ellipsis"]) .title, :host([overflow="ellipsis"]) .desc { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; overflow-wrap: normal; }
    /* The end content, the handle and the check are one unit at the end of the row: with too little room they move below the
       text together. Content as wide as the row puts the handle below it, also at the end. */
    .tail { flex: none; max-inline-size: 100%; margin-inline-start: auto; display: flex; flex-wrap: wrap; justify-content: flex-end; align-items: center; gap: inherit; }
    :host([align="start"]) .tail { align-items: flex-start; }
    .end { flex: none; max-inline-size: 100%; display: inline-flex; flex-wrap: wrap; justify-content: flex-end; align-items: center; gap: var(--bk-space-cluster); color: var(--bk-text-muted); font-size: var(--bk-type-small); }
    :host([overflow="ellipsis"]) :is(.tail, .end) { flex-wrap: nowrap; }
    .end-first { display: contents; }
    /* Two lines at the end: each has the font and the line height of the title or of the description, and an empty text in
       this font. The content aligns with its baseline. So the baselines agree, whatever the size of the content. */
    .end.lines { display: grid; justify-items: end; gap: var(--bk-item-text-gap, var(--bk-space-0)); white-space: nowrap; }
    /* align="start": the middle of the end is on the first line of the title, whatever its height. An empty text in the font of
       the title gives the end its baseline, and the row aligns the baselines. The negative margin lets a small control extend above
       the title, so it does not push the title down. */
    :host([align="start"]) .text, :host([align="start"]) .lead, :host([align="start"]) .tail:not(:has(> .end[hidden])) { align-self: first baseline; }
    :host([align="start"]) .end:not(.lines) {
      --_bk-item-line: round(up, calc(var(--bk-leading-heading) * var(--bk-item-font-size, var(--bk-type-body))), 1px);
      line-height: var(--_bk-item-line);
      margin-block-start: min(0px, round(calc((var(--_bk-item-line) - var(--bk-control-sm)) / 2), 1px));
    }
    :host([align="start"]) .end:not(.lines)::before { content: "\\200b"; inline-size: 0; margin-inline-end: calc(-1 * var(--bk-space-cluster)); font-size: var(--bk-item-font-size, var(--bk-type-body)); }
    .lines > * { display: flex; align-items: baseline; justify-content: flex-end; block-size: 1lh; }
    .lines > *::before { content: "\\200b"; inline-size: 0; }
    .lines > .end-first { column-gap: var(--bk-space-cluster); font-size: var(--bk-item-font-size, var(--bk-type-body)); line-height: var(--bk-line-height-heading); }
    .lines > .end-first::before { margin-inline-end: calc(-1 * var(--bk-space-cluster)); }
    .lines > .end-second { font-size: var(--bk-item-description-font-size, var(--bk-type-small)); line-height: var(--bk-line-height-body); }
    .lines slot { font-size: var(--bk-type-small); }
    /* A larger line height of the content would push its baseline below the baseline of the empty text. */
    .lines ::slotted(*) { line-height: 1; }

    /* href: the title link covers the row; end controls sit above it */
    .link { outline: none; }
    .link::after { content: ""; position: absolute; inset: 0; border-radius: inherit; }
    /* A press on the title text lands on the link, so the row drags like a link (Chromium starts no drag from text slotted into a link). */
    .link slot { pointer-events: none; }
    .end { position: relative; z-index: 1; }
    :host([href]) .row { --_bk-item-pad-inline: var(--_bk-item-link-pad, var(--bk-space-3)); }
    :host([unread]) .row { --_bk-item-pad-inline: var(--bk-space-3); }
    :host([unread]) .row { background: var(--bk-item-unread-bg, var(--bk-accent-soft)); }
    /* In a group with unread rows, a read row keeps the dot's room, so its title starts where the others start. */
    :host(:not([unread])) .row { padding-inline-start: calc(var(--bk-item-pad-inline, var(--_bk-item-inset, var(--_bk-item-pad-inline))) + var(--_bk-item-dot-reserve, 0px)); }
    .dot { flex: none; inline-size: var(--bk-item-unread-dot-size, var(--bk-space-2)); block-size: var(--bk-item-unread-dot-size, var(--bk-space-2)); border-radius: 50%; background: var(--bk-item-unread-dot, var(--bk-accent-solid)); }
    @media (forced-colors: active) { .dot { background: Highlight; } }
    @media (hover: hover) { :host([href]) .row:hover { background: var(--bk-item-hover-bg, var(--bk-hover)); } }
    :host([href]) .row:active { background: var(--bk-item-pressed-bg, var(--bk-pressed)); }
    .row:has(.link:focus-visible) { outline: var(--bk-focus-ring); outline-offset: var(--bk-focus-offset-inset); }

    /* A row of a selectable group: the host takes focus, the ring sits on the row. */
    :host(:state(selectable)) { outline: none; }
    :host(:state(selectable)) .row { --_bk-item-pad-inline: var(--bk-space-3); cursor: pointer; user-select: none; -webkit-tap-highlight-color: transparent; }
    @media (hover: hover) { :host(:state(selectable)) .row:hover { background: var(--bk-item-hover-bg, var(--bk-hover)); } }
    :host(:state(selectable)) .row:active { background: var(--bk-item-pressed-bg, var(--bk-pressed)); }
    :host(:state(selected)) .row { background: var(--bk-item-selected-bg, var(--bk-selected)); }
    :host(:state(selected)) .title { color: var(--bk-item-selected-fg, var(--bk-accent-text)); }
    :host(:state(selectable):focus-visible) .row { outline: var(--bk-focus-ring); outline-offset: var(--bk-focus-offset-inset); }
    /* Edit mode: a checkbox at the start (the selection), the handle at the end. */
    .box {
      flex: none; display: inline-grid; place-items: center; inline-size: var(--bk-item-edit-box-size, var(--bk-icon-md)); block-size: var(--bk-item-edit-box-size, var(--bk-icon-md));
      border: var(--bk-border-width) solid var(--bk-item-edit-box-border, var(--bk-line-strong)); border-radius: var(--bk-radius-sm); color: transparent; --bk-icon-size: var(--bk-icon-sm);
    }
    :host(:state(selected)) .box { background: var(--bk-item-edit-box-checked-bg, var(--bk-accent-solid)); border-color: var(--bk-item-edit-box-checked-bg, var(--bk-accent-solid)); color: var(--bk-item-edit-box-checked-fg, var(--bk-on-accent)); }
    :host(:state(editing)) .check { display: none; }
    :host(:state(editing)) .row { gap: var(--bk-item-edit-gap, var(--bk-space-3)); }
    .handle { flex: none; display: inline-flex; align-items: center; }
    .check { flex: none; display: inline-flex; visibility: hidden; color: var(--bk-item-selected-fg, var(--bk-accent-text)); --bk-icon-size: var(--bk-icon-sm); }
    :host(:state(selected)) .check { visibility: inherit; }
    @media (forced-colors: active) {
      .row:has(.link:focus-visible), :host(:state(selectable):focus-visible) .row { outline-color: Highlight; }
      :host(:state(selected)) .row { outline: var(--bk-border-width) solid Highlight; }
      :host(:state(selected)) .check { color: Highlight; }
      :host(:state(selected)) .box { background: Highlight; border-color: Highlight; color: HighlightText; }
    }
  `];

  render() {
    const hasStart = !!this.icon || this.slots.has("start");
    const hasDesc = !!this.description || this.slots.has("description");
    const hasLines = this.slots.has("end-description");
    const hasEnd = hasLines || this.slots.has("end");
    const unread = this.unread ? html`<span class="sr-only">${this.i18n.t("unread")}, </span>` : nothing;
    const swipeStart = this.slots.has("swipe-start");
    const swipeEnd = this.slots.has("swipe-end");
    const title = this.href
      ? html`<a class="title link" part="title" href=${this.links.href(this.href)} @click=${this.links.click} target=${ifDefined(this.target)}
          rel=${ifDefined(this.rel ?? (this.target === "_blank" ? "noopener noreferrer" : undefined))}
          download=${ifDefined(this.download)}>${unread}<slot></slot></a>`
      : html`<span class="title" part="title">${unread}<slot></slot></span>`;
    // A row of a grid holds cells: the content, and the end with its controls.
    const cell = this.selectable ? "gridcell" : nothing;
    const check = this.selectable && !this.hideCheck;
    const row = html`<div class=${this.selectable && !this.editing && !hasEnd ? "row solo" : "row"} part="base">
      ${this.editing && this.selectable ? html`<span class="box" part="box" aria-hidden="true"><bk-icon name="check"></bk-icon></span>` : nothing}
      ${this.unread ? html`<span class="dot" aria-hidden="true"></span>` : nothing}
      <span class="lead" role=${cell}><span class="start" part="start" ?hidden=${!hasStart}><slot name="start">${this.icon ? html`<bk-icon name=${this.icon}></bk-icon>` : nothing}</slot></span>
      <span class="text">
        ${title}
        <span class="desc" part="description" ?hidden=${!hasDesc}><slot name="description">${this.description}</slot></span>
      </span></span>
      <span class="tail" ?hidden=${!hasEnd && !this.editing && !check}><span class=${hasLines ? "end lines" : "end"} part="end" role=${cell} ?hidden=${!hasEnd}><span class="end-first"><slot name="end"></slot></span><span class="end-second" part="end-description" ?hidden=${!hasLines}><slot name="end-description"></slot></span></span>
      ${this.editing ? html`<span class="handle" part="handle"><slot name="handle"></slot></span>` : nothing}
      ${check ? html`<span class="check" part="check" aria-hidden="true"><bk-icon name="check"></bk-icon></span>` : nothing}</span>
    </div>`;
    // The slots always render: a slot that is not in the shadow tree never reports its content.
    return html`<div class=${swipeStart || swipeEnd ? "swipe on" : "swipe"} @scroll=${this.onSwipeScroll} @keydown=${this.onSwipeKey}>
      <div class="swipe-start" part="swipe-start" ?hidden=${!swipeStart} ?inert=${this.swipe !== "start"}><slot name="swipe-start"></slot></div>
      ${row}
      <div class="swipe-end" part="swipe-end" ?hidden=${!swipeEnd} ?inert=${this.swipe !== "end"}><slot name="swipe-end"></slot></div>
    </div>`;
  }
}

define("bk-item", BkItem);

declare global {
  interface HTMLElementTagNameMap { "bk-item": BkItem; }
}
