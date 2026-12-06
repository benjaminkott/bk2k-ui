import { LitElement, css, html, nothing, type PropertyValues } from "lit";
import { ifDefined } from "lit/directives/if-defined.js";
import { LocalizeController } from "../i18n.js";
import { anchorPopover, popupOffset } from "../internal/anchor.js";
import { define } from "../internal/define.js";
import { LinkController } from "../internal/link.js";
import { emitToggle } from "../internal/events.js";
import { StateController } from "../internal/state.js";
import { base, countBadge, interactive, popupMotion, popupSurface } from "../internal/styles.js";
import { navDrop, navLook } from "./bk-nav-item.js";
import "./bk-icon.js";
import { mutationObserver, lightDom } from "../internal/server.js";
// icons: the core icons that this module draws (scripts/icon-imports.mjs, `make icons`)
import "../icons/set/chevron-down.js";
import "../icons/set/group.js";
import "../icons/set/label.js";
// end of icons
// texts: the texts that this module uses (scripts/text-parts.mjs, `make texts`)
import "#bk/i18n/parts/en/components/bk-nav-group.js";
import "#bk/i18n/parts/de/components/bk-nav-group.js";
import "#bk/i18n/parts/load/components/bk-nav-group.js";
// end of texts

export type { NavigateDetail } from "../internal/link.js";

let uid = 0;
/** The horizontal group whose dropdown is open: opening another one closes it. */
let openDropdown: BkNavGroup | undefined;

/** A pointer that rests on the rail button for this long opens the flyout. A pointer that passes by has no effect. */
const OPEN_DELAY = 200;
/** The flyout closes when the pointer is away for this long, so the pointer can cross the gap to the flyout. */
const CLOSE_DELAY = 150;

/**
 * A labelled section of a `<bk-nav>`, containing `<bk-nav-item>` elements.
 *
 * ```html
 * <bk-nav-group label="Projects" icon="folder" collapsible open>
 *   <bk-nav-item href="/p/alpha">Alpha</bk-nav-item>
 * </bk-nav-group>
 * ```
 *
 * Without `collapsible` the label is a plain section heading. With it, the label becomes a
 * disclosure button (`aria-expanded`, chevron) that shows and hides the items; `open` is the state.
 * With an `icon`, the heading looks like a nav item and the group indents the items one level under it,
 * with a guide line (a tree). Without an icon, the items are in line with the other items.
 *
 * In the collapsed rail:
 * - A group without an icon is a section: its heading turns into a thin divider and its items show
 *   as icons with tooltips.
 * - A group with an icon becomes one rail button. Its items open in a flyout beside it, with the
 *   name of the group at the top. The flyout opens when the pointer rests on the button for a moment,
 *   when keyboard focus moves to it, or on click or tap. The flyout closes when the pointer leaves
 *   (after a short delay, so the pointer can cross the gap), when keyboard focus leaves, on Esc (focus
 *   returns to the button), and after the user follows a link in it (until the pointer has left). Tab
 *   moves from the button into the links of the flyout. The button looks current when one of its items is current.
 *
 * Styled by the `--bk-nav-*` tokens documented on `<bk-nav>`.
 *
 * In a horizontal nav the group is a dropdown, the APG disclosure-navigation pattern. A button (label,
 * chevron, `aria-expanded`) opens a panel with its items below it. The panel opens when the pointer
 * rests on the button. A click, Enter or Space toggles the panel. A click right after the hover opened the
 * panel does not close it. ArrowDown opens it and moves focus to its first link. Esc (focus returns to the
 * button), a press outside, Tab out of the panel or following a link closes it. The button shows the mark
 * of the current item when one of its items is current. With `href`, the name is a link to the page of the
 * group and a normal tab stop. A separate chevron button after it opens the panel.
 *
 * With `href`, the heading is a link to the own page of the group (`current` marks it, like an item).
 * A collapsible group then has a separate chevron button for its items. A click on the name
 * opens the page, and the chevron only opens and closes the items. `count` or the `end` slot show after the name (a
 * status dot, a count): the app decides what a closed group summarises. In the rail, a count shows as
 * a dot on the rail button. The `actions` slot contains small buttons (rename, delete). They show while
 * the pointer is on the heading or focus is in it, and always on touch screens.
 *
 * Groups nest: a `<bk-nav-group>` inside another one is a sub-tree, indented one more level under
 * a parent with an icon. A nested collapsible group is always a row of that tree. Its heading
 * looks like a nav item. Without an icon, its chevron is in the icon column, with or
 * without `href`, so all groups of one tree are in line. Its items are in line under its heading: their icons
 * (for example a status dot) are in the column of the chevron, and their names are under the name of the group.
 * In the collapsed rail, the outer group with an icon is one rail button, and
 * its flyout shows the whole tree (nested groups open and close in it as usual).
 *
 * **Rename in place:** set `editing` and put a `<bk-input-inline editing>` in the `label` slot. The
 * heading is plain content meanwhile (no link, no button). The chevron and the items stay.
 *
 * **Drag and drop:** rows drag as links do. The app reads the drag and sets `drop` (`into`,
 * `before`, `after`) on the group or item under the pointer. This shows where the dragged item goes.
 *
 * **Mega menu:** in a horizontal nav, content in the `panel` slot (a `<bk-grid>` of `<bk-item>` links, a
 * featured card, an image) replaces the plain list of links with a wide panel. The panel opens when the
 * pointer rests on the button (or on click, Enter or Space) and follows the APG disclosure-navigation
 * model. Esc closes it and returns focus to the button. Tab moves through its links. While one panel is
 * open, moving to another button opens that panel at once and closes the first (only one panel is open at
 * a time). In the drawer (and in a vertical nav) the panel content shows as the sub-tree of the group.
 *
 * ```html
 * <bk-nav orientation="horizontal" label="Site">
 *   <bk-nav-group label="Products">
 *     <bk-grid slot="panel">
 *       <bk-item href="/forms" heading="Forms" description="Fields and validation"></bk-item>
 *     </bk-grid>
 *   </bk-nav-group>
 * </bk-nav>
 * ```
 *
 * With `persist-key` the group stores the open state that the user chooses in the app state (entry `nav-group:<key>`,
 * see `<bk-app-state>`; localStorage by default).
 *
 * @slot - `<bk-nav-item>` and nested `<bk-nav-group>` elements.
 * @slot panel - Rich content of the dropdown panel in a horizontal nav (a mega menu); a sub-tree in a drawer. Used together with or instead of the items.
 * @slot label - Rich label instead of the `label` attribute.
 * @slot end - Trailing content of the heading (a status dot, a count); `count` is a shorthand for a count badge here.
 * @slot actions - Small buttons for the group (rename, delete), shown on hover and focus of the heading.
 * @csspart heading - The heading (a `<button>` when collapsible or in the rail).
 * @csspart items - The list of items.
 * @csspart toggle - The chevron button of a group with `href` (collapsible, or in a horizontal nav).
 * @csspart count - The count badge.
 * @csspart flyout - The flyout panel in the collapsed rail, or the dropdown panel in a horizontal nav.
 * @csspart panel - The wrapper of the `panel` slot.
 * @fires {ToggleEvent} toggle - A `ToggleEvent` (`oldState` / `newState`: "open" | "closed") when the user opens or closes a collapsible group. Does not bubble, like the native `toggle` of `<details>`.
 *
 * @fires {CustomEvent<NavigateDetail>} navigate - The user makes a plain click on the link (primary button, no modifier key, no other `target`, no `download`). `detail.href` is the resolved address. Bubbles, composed, cancelable: `preventDefault()` stops the browser, and the router of the app handles the navigation.
 * @tag bk-nav-group
 * @keyboard Enter, Space - Open or close the dropdown of a group in a horizontal nav (on the button or the chevron).
 * @keyboard ArrowDown - Open the dropdown of a group in a horizontal nav and move focus to its first link.
 * @keyboard Escape - Close the flyout or the dropdown and return focus to its button.
 */
export class BkNavGroup extends LitElement {
  static properties = {
    label: {},
    icon: { reflect: true },
    collapsible: { type: Boolean, reflect: true },
    open: { type: Boolean, reflect: true },
    collapsed: { type: Boolean },
    horizontal: { type: Boolean },
    nested: { type: Boolean },
    persistKey: { attribute: "persist-key" },
    href: {},
    target: {},
    rel: {},
    current: { type: Boolean, reflect: true },
    count: {},
    toggleLabel: { attribute: "toggle-label" },
    editing: { type: Boolean, reflect: true },
    drop: { reflect: true },
    flyout: { state: true },
  };

  /** Heading text. */
  declare label: string;
  /**
   * The heading is being renamed. It is not a link or a button meanwhile, so the `label` slot can contain a
   * field (a `<bk-input-inline editing>`). The chevron and the items stay.
   */
  declare editing: boolean;
  /** Where a dragged item goes on this group while the drag of the app is over it: `into`, `before` or `after`. */
  declare drop: "into" | "before" | "after" | undefined;
  /** Leading icon of the heading; indents the items one level under it, and makes the group one button with a flyout in the rail. */
  declare icon: string | undefined;
  /** Makes the heading a disclosure button that shows and hides the items. */
  declare collapsible: boolean;
  /** Whether a collapsible group shows its items; like `<details>`, closed unless set. Groups that are not collapsible always show them. */
  declare open: boolean;
  /** Rail look. Set by `<bk-nav>`; do not set it yourself. */
  declare collapsed: boolean;
  /** Dropdown look in a horizontal nav. Set by `<bk-nav>`; do not set it yourself. */
  declare horizontal: boolean;
  /** Inside another group. Set by the group itself; do not set it yourself. */
  declare nested: boolean;
  /** Stores `open` of a collapsible group in the app state (entry `nav-group:<persist-key>`, see `<bk-app-state>`). */
  declare persistKey: string | undefined;
  /** Link of the heading: the own page of the group. A collapsible group then has a separate chevron button. */
  declare href: string | undefined;
  /** Link target of the heading (`_blank` opens a new tab). */
  declare target: string | undefined;
  /** Link relation of the heading; defaults to `noopener noreferrer` with `target="_blank"`. */
  declare rel: string | undefined;
  /** The own page of the group is the current page (`aria-current="page"` and the selected style). Needs `href`. */
  declare current: boolean;
  /** Small count badge after the heading; a dot on the rail button. */
  declare count: string | number | undefined;
  /** Accessible name of the chevron button of a linked group (default: i18n `navGroupToggle`, "{label} items"). */
  declare toggleLabel: string | undefined;
  /** The rail flyout or dropdown panel shows. */
  private declare flyout: boolean;

  private readonly key = `bk-nav-group-${++uid}`;
  private timer?: ReturnType<typeof setTimeout>;
  /** The user followed a link in the flyout (or pressed Esc): the flyout stays closed until the pointer leaves. */
  private held = false;
  /** Focus inside comes from the keyboard (a click also moves focus, but must not keep the flyout open). */
  private keyboard = false;
  private hasCurrent = false;
  private hasEnd = false;
  private hasActions = false;
  private hasPanel = false;
  private hasItems = true;
  /** The pointer opened the panel (hover intent): the click that follows in the same pointer visit does not close it. */
  private hoverOpened = false;
  private i18n = new LocalizeController(this);
  private stopAnchor?: () => void;
  /** Re-renders when an item becomes current, so the rail button can show it. */
  private observer = mutationObserver(() => this.requestUpdate());
  /** The `open` value that the markup sets: the group returns to it when the stored entry is removed. */
  private authored?: boolean;
  private stored = new StateController<boolean>(this, () => this.persistKey && `nav-group:${this.persistKey}`, {
    onChange: (v) => {
      this.authored ??= this.open;
      this.open = typeof v === "boolean" ? v : this.authored;
    },
  });

  private links = new LinkController(this);
  /** The role `listitem` and the states `collapsed`, `horizontal` and `nested`: the host has only the attributes of the app. */
  private internals = this.attachInternals();

  constructor() {
    super();
    this.internals.role = "listitem";
    this.editing = false;
    this.label = "";
    this.collapsible = false;
    this.open = false;
    this.collapsed = false;
    this.horizontal = false;
    this.current = false;
    this.nested = false;
    this.flyout = false;
  }

  connectedCallback() {
    super.connectedCallback();
    this.nested = !!this.parentElement?.closest("bk-nav-group");
    if (this.closest("bk-nav")) Object.assign(this, navLook(this));
    this.observer.observe(this, { subtree: true, childList: true, attributes: true, attributeFilter: ["current", "slot"] });
  }

  disconnectedCallback() {
    super.disconnectedCallback();
    this.observer.disconnect();
    clearTimeout(this.timer);
    this.stopAnchor?.();
    this.stopAnchor = undefined;
    document.removeEventListener("pointerdown", this.onDocPointerDown, true);
  }

  static styles = [base, interactive, countBadge, popupSurface, popupMotion, navDrop, css`
    :host {
      display: block; --_bk-nav-item-h: var(--bk-nav-item-height, calc(var(--bk-icon-md) + 1.5 * var(--bk-row-pad)));
      /* The indent this group gets from the groups around it; its own items go one level deeper. */
      --_bk-nav-group-base-indent: var(--_bk-nav-indent, 0px);
    }
    :host(:not(:first-child)) { margin-block-start: var(--bk-nav-group-gap, var(--bk-space-4)); }
    /* A nested group is a row of its parent's tree: no section gap. */
    :host(:state(nested)[icon]), :host(:state(nested)[href]), :host(:state(nested)[collapsible]) { margin-block-start: 0; }
    .heading {
      display: flex; align-items: center; gap: var(--bk-space-1); width: 100%;
      min-height: var(--bk-nav-group-label-height, var(--bk-control-sm)); margin: 0;
      padding: 0 var(--bk-nav-item-padding, var(--bk-row-pad-inline));
      padding-inline-start: calc(var(--bk-nav-item-padding, var(--bk-row-pad-inline)) + var(--_bk-nav-group-base-indent));
      font: inherit; font-size: var(--bk-nav-group-label-font-size, var(--bk-group-label-size, var(--bk-text-xs)));
      font-weight: var(--bk-nav-group-label-font-weight, var(--bk-group-label-weight, var(--bk-label-weight, var(--bk-weight-medium))));
      letter-spacing: var(--bk-nav-group-label-letter-spacing, var(--bk-group-label-tracking, var(--bk-label-tracking, normal))); text-transform: var(--bk-nav-group-label-transform, var(--bk-group-label-transform, var(--bk-label-transform, none))); font-family: var(--bk-font-label, inherit);
      color: var(--bk-nav-group-label-color, var(--bk-group-label-color, var(--bk-text-muted))); background: none; border: 0;
      border-radius: var(--bk-nav-item-radius, var(--bk-row-radius)); text-align: start;
    }
    /* Shared interaction states (interactive) with the nav tokens; the ring goes inside (clipping sidebar) */
    .interactive {
      --_bk-interactive-hover: var(--bk-nav-item-hover-bg, var(--bk-hover));
      --_bk-interactive-pressed: var(--bk-nav-item-pressed-bg, var(--bk-pressed));
      --_bk-interactive-focus-offset: var(--bk-focus-offset-inset);
    }
    @media (hover: hover) { .interactive:hover { color: var(--bk-nav-item-hover-fg, var(--bk-text)); } }
    /* The ellipsis cuts the end of the label only: an accent above a capital (Ü in UPPERCASE) is never cut off at the top. */
    .text { min-width: 0; overflow-x: clip; overflow-y: visible; text-overflow: ellipsis; white-space: nowrap; }
    /* While renaming, the label is a field whose frame reaches out from the text: the text box does not clip it. */
    .heading.editing .text { overflow: visible; }
    .chevron { flex: none; --bk-icon-size: var(--bk-icon-sm); transition: rotate var(--bk-duration) var(--bk-ease); }
    :host(:not([open])) .chevron { rotate: -90deg; }
    :host(:not([open]):dir(rtl)) .chevron { rotate: 90deg; }

    /* Icon or link heading: looks like a nav item, items indented under it */
    :host([icon]) .heading, :host([href]) .heading, :host(:state(nested)[collapsible]) .heading {
      gap: var(--bk-nav-item-gap, var(--bk-row-gap)); min-height: var(--_bk-nav-item-h);
      font-size: var(--bk-nav-item-font-size, var(--bk-text-sm)); color: var(--bk-nav-item-fg, var(--bk-text-muted));
    }
    :host([icon]) .heading .text, :host([href]) .heading .text, :host(:state(nested)[collapsible]) .heading .text { flex: 1; }
    .icon { --bk-icon-size: var(--bk-nav-item-icon-size, var(--bk-icon-sm)); color: var(--bk-nav-item-icon-color, var(--bk-text-muted)); }

    /* The heading row: the heading, its actions and (with href) the chevron button. */
    .head { position: relative; display: flex; align-items: center; border-radius: var(--bk-nav-item-radius, var(--bk-row-radius)); }
    .head > .heading { flex: 1; min-width: 0; }
    .end { display: inline-flex; align-items: center; flex: none; }
    .count { background: var(--bk-nav-count-bg, var(--bk-count-bg)); color: var(--bk-nav-count-fg, var(--bk-count-fg)); }
    /* A row with more than the heading (a link with a chevron, actions) takes hover and current as a whole. */
    .head.row > .heading { --_bk-interactive-hover: transparent; --_bk-interactive-pressed: transparent; }
    @media (hover: hover) {
      .head.row:hover { background: var(--bk-nav-item-hover-bg, var(--bk-hover)); }
      .head.row:hover > .heading { color: var(--bk-nav-item-hover-fg, var(--bk-text)); }
    }
    a.heading { text-decoration: none; cursor: pointer; }
    :host([current]) .head { background: var(--bk-nav-item-current-bg, var(--bk-current-bg)); }
    :host([current]) .head > .heading { color: var(--bk-nav-item-current-fg, var(--bk-current-fg)); }
    :host([current]) .head .icon { color: var(--bk-nav-item-current-icon-color, var(--bk-accent-text)); }
    :host([current]) .count { background: var(--bk-nav-count-current-bg, var(--bk-surface)); color: var(--bk-nav-count-current-fg, var(--bk-text)); }
    .toggle {
      flex: none; display: grid; place-items: center; align-self: stretch; inline-size: var(--bk-control-sm); padding: 0; margin: 0;
      border: 0; background: none; font: inherit; color: var(--bk-nav-item-icon-color, var(--bk-text-muted));
      border-radius: var(--bk-nav-item-radius, var(--bk-row-radius)); cursor: pointer;
    }
    .toggle .chevron { --bk-icon-size: var(--bk-nav-item-icon-size, var(--bk-icon-sm)); }
    /* The toggle stays above the content of the row: a field in the label slot (rename in place) can reach over it with
       its frame, and the toggle must still take the pointer. */
    .toggle { position: relative; z-index: 1; }
    /* Without an icon the chevron is the lead: it takes the icon column, the name starts where item names start. */
    .toggle.lead {
      place-items: center start; inline-size: calc(var(--bk-nav-item-padding, var(--bk-row-pad-inline)) + var(--_bk-nav-group-base-indent) + var(--bk-nav-item-icon-size, var(--bk-icon-sm)) + var(--bk-nav-item-gap, var(--bk-row-gap)));
      padding-inline-start: calc(var(--bk-nav-item-padding, var(--bk-row-pad-inline)) + var(--_bk-nav-group-base-indent));
    }
    .head.lead > .heading { padding-inline-start: 0; }
    .actions { display: none; flex: none; align-items: center; gap: var(--bk-space-0); padding-inline-end: var(--bk-space-1); }
    .head:focus-within .actions { display: flex; }
    .head.swap:focus-within .end { display: none; }
    @media (hover: hover) {
      .head:hover .actions { display: flex; }
      .head.swap:hover .end { display: none; }
    }
    @media (hover: none) { .actions { display: flex; } .head.swap .end { display: none; } }
    /* As in a nav item: the end mark stands in a box as wide as a small icon button, at the end padding of the actions,
       so heading marks line up with the items' marks and give way to the actions in place. */
    .head.swap > .heading { padding-inline-end: var(--bk-space-1); }
    .head.swap .end { min-inline-size: var(--bk-control-sm); justify-content: center; }
    .actions[hidden] { display: none; }

    /* Rail button: a count shows as a dot */
    .dot {
      position: absolute; top: var(--bk-space-1); inset-inline-end: var(--bk-space-1);
      width: var(--bk-nav-count-dot-size, var(--bk-space-2)); height: var(--bk-nav-count-dot-size, var(--bk-space-2)); border-radius: var(--bk-radius-full);
      background: var(--bk-nav-count-dot, var(--bk-accent-solid));
      box-shadow: 0 0 0 var(--bk-space-0) var(--bk-nav-count-dot-ring, var(--bk-app-sidebar-bg, transparent)), var(--bk-ring-separator);
    }
    .flyout-title a { color: inherit; text-decoration: none; }
    @media (hover: hover) { .flyout-title a:hover { text-decoration: underline; } }
    .items { display: flex; flex-direction: column; gap: var(--bk-nav-gap, var(--bk-row-spacing)); margin: 0; padding: 0; }
    :host([icon]) .tree, :host([href]) .tree, :host(:state(nested)[collapsible]) .tree {
      position: relative; padding-block-start: var(--bk-nav-gap, var(--bk-row-spacing));
      --_bk-nav-indent: calc(var(--_bk-nav-group-base-indent) + var(--bk-nav-group-indent, calc(var(--bk-nav-item-icon-size, var(--bk-icon-sm)) + var(--bk-nav-item-gap, var(--bk-row-gap)))));
    }
    :host([icon]) .tree::before, :host([href]) .tree::before, :host(:state(nested)[collapsible]) .tree::before {
      content: ""; position: absolute; top: var(--bk-space-1); bottom: var(--bk-space-1); width: var(--bk-border-width);
      inset-inline-start: calc(var(--bk-nav-item-padding, var(--bk-row-pad-inline)) + var(--_bk-nav-group-base-indent) + var(--bk-nav-item-icon-size, var(--bk-icon-sm)) / 2);
      background: var(--bk-nav-group-guide, var(--bk-line));
    }

    /* A group whose chevron leads (nested, collapsible, no icon): the chevron is the icon column of its
       items, so they line up under the heading, without a guide line. Sub-groups still go one level deeper. */
    :host(:state(nested)[collapsible]:not([icon])) .tree {
      --_bk-nav-indent: calc(var(--_bk-nav-group-base-indent) + var(--bk-nav-item-icon-size, var(--bk-icon-sm)) + var(--bk-nav-item-gap, var(--bk-row-gap)));
      --_bk-nav-sub-indent: calc(var(--_bk-nav-group-base-indent) + var(--bk-nav-group-indent, calc(var(--bk-nav-item-icon-size, var(--bk-icon-sm)) + var(--bk-nav-item-gap, var(--bk-row-gap)))));
    }
    :host(:state(nested)[collapsible]:not([icon])) .tree::before { content: none; }
    :host(:state(nested)[collapsible]:not([icon])) .tree ::slotted(bk-nav-group) { --_bk-nav-indent: var(--_bk-nav-sub-indent); }

    /* A group of a tree (nested, collapsible) is a menu group: its name in full text and semibold over its items in
       regular weight, the items' marks under its name. By default it has no surface. An app can give it one with the
       tokens --bk-nav-group-bg, -shadow, -padding, -inset and -spacing; its padding and inset come off its rows' indent,
       so its rows' text stays on the lines of the rows around it. A group inside such a group is a plain row of it. */
    :host(:state(nested)[collapsible]) .heading { color: var(--bk-text); font-weight: var(--bk-weight-semibold); }
    :host(:state(nested)[collapsible]) .tree { --_bk-nav-tree-item-weight: var(--bk-weight-regular); }
    :host(:state(nested)[collapsible]:not(:state(collapsed))) {
      /* A list of tinted rows: the inset of the card equals the gap between its rows. */
      --_bk-nav-group-card-pad: var(--_bk-nav-card-pad, var(--bk-nav-group-padding, 0px));
      --_bk-nav-group-card-inset: var(--_bk-nav-card-inset, var(--bk-nav-group-inset, 0px));
      --_bk-nav-group-base-indent: calc(var(--_bk-nav-indent, 0px) - var(--_bk-nav-group-card-inset) - var(--_bk-nav-group-card-pad));
      margin-inline-start: var(--_bk-nav-group-card-inset); margin-block-end: var(--_bk-nav-card-gap, var(--bk-nav-group-spacing, 0px)); padding: var(--_bk-nav-group-card-pad);
      background: var(--_bk-nav-card-bg, var(--bk-nav-group-bg, transparent)); box-shadow: var(--_bk-nav-card-shadow, var(--bk-nav-group-shadow, none));
      border-radius: var(--bk-nav-item-radius, var(--bk-row-radius));
    }
    :host(:state(nested)[collapsible]) .tree { --_bk-nav-card-pad: 0px; --_bk-nav-card-inset: 0px; --_bk-nav-card-gap: 0px; --_bk-nav-card-bg: transparent; --_bk-nav-card-shadow: none; }

    /* Rail, section group: a divider instead of the heading, items always visible */
    .divider { display: none; height: var(--bk-border-width); margin: var(--bk-space-2) var(--bk-space-1); background: var(--bk-nav-group-guide, var(--bk-line)); }
    :host(:state(collapsed)) { margin-block-start: 0; }
    :host(:state(collapsed):not([icon])) .divider { display: block; }
    :host(:state(collapsed):first-child) .divider { display: none; }
    :host(:state(collapsed):not([icon])) .heading { display: none; }

    /* Rail, icon group: one square button and a flyout */
    .rail-button {
      position: relative; display: grid; place-items: center; width: var(--_bk-nav-item-h); height: var(--_bk-nav-item-h); padding: 0; margin: 0;
      border: 0; border-radius: var(--bk-nav-item-radius, var(--bk-row-radius)); background: none; font: inherit;
      color: var(--bk-nav-item-fg, var(--bk-text-muted));
    }
    .rail-button[aria-expanded="true"] { background: var(--bk-nav-item-hover-bg, var(--bk-hover)); }
    .rail-button.current { background: var(--bk-nav-item-current-bg, var(--bk-surface-3)); }
    .rail-button.current .icon { color: var(--bk-nav-item-current-icon-color, var(--bk-accent-text)); }
    /* The rail flyout and the horizontal dropdown: the shared popup surface with the --bk-nav-flyout-* tokens. */
    .flyout {
      --_bk-popup-bg: var(--bk-nav-flyout-bg);
      --_bk-popup-fg: initial;
      --_bk-popup-border: var(--bk-nav-flyout-border);
      --_bk-popup-radius: var(--bk-nav-flyout-radius, var(--_bk-popup-row-radius));
      --_bk-popup-shadow: var(--bk-nav-flyout-shadow);
      --_bk-popup-padding: var(--bk-nav-flyout-padding);
      --_bk-popup-offset: var(--bk-nav-flyout-offset, var(--bk-space-2));
      --_bk-popup-max-width: var(--bk-width-sidebar);
      --_bk-popup-max-height: initial;
      min-width: var(--bk-nav-flyout-width, var(--bk-popup-min-width));
    }
    .panel { padding: var(--bk-nav-panel-padding, var(--bk-space-4)); }
    .panel[hidden], .items[hidden] { display: none; }
    .flyout.has-panel { --_bk-popup-max-width: var(--bk-nav-panel-width, var(--bk-width-narrow)); min-width: min(var(--bk-nav-panel-width, var(--bk-width-narrow)), 100vw); }
    :host(:state(horizontal)) .flyout { --_bk-popup-offset: var(--bk-nav-flyout-offset, var(--bk-space-1-5)); }
    /* Horizontal: a tab-row button opening a dropdown */
    /* The button of a group in a horizontal nav: the height and padding of a horizontal item. */
    :host(:state(horizontal)) { margin: 0; display: flex; --_bk-nav-item-h: var(--bk-nav-horizontal-item-height, var(--bk-control-md)); --_bk-nav-group-h-pad: var(--bk-nav-horizontal-item-padding, var(--bk-space-3)); }
    :host(:state(horizontal)) .popup { display: flex; }
    .drop-button {
      position: relative; display: inline-flex; align-items: center; gap: var(--bk-space-1); height: var(--_bk-nav-item-h); margin: 0;
      padding: 0 var(--_bk-nav-group-h-pad, var(--bk-nav-item-padding, var(--bk-row-pad-inline))); border: 0; background: none; white-space: nowrap;
      border-radius: var(--_bk-nav-mark-radius, var(--bk-nav-item-radius, var(--bk-row-radius))); font: inherit;
      font-size: var(--bk-nav-item-font-size, var(--bk-text-sm)); font-weight: var(--bk-nav-item-font-weight, var(--bk-weight-medium));
      color: var(--bk-nav-item-fg, var(--bk-text-muted));
    }
    .drop-button[aria-expanded="true"] { background: var(--bk-nav-item-hover-bg, var(--bk-hover)); color: var(--bk-nav-item-hover-fg, var(--bk-text)); }
    /* The variant of the nav sets the mark of a group that holds the current page, as on an item. */
    .drop-button.current:not([aria-expanded="true"]) { background: var(--_bk-nav-mark-bg, none); }
    .drop-button.current {
      color: var(--_bk-nav-mark-fg, var(--bk-nav-item-current-fg, var(--bk-text)));
      --_bk-interactive-hover: var(--_bk-nav-mark-bg, var(--bk-nav-item-hover-bg, var(--bk-hover)));
      --_bk-interactive-pressed: var(--_bk-nav-mark-bg, var(--bk-nav-item-pressed-bg, var(--bk-pressed)));
    }
    .drop-button.current::after {
      display: var(--_bk-nav-mark-bar, block);
      content: ""; position: absolute; left: var(--_bk-nav-group-h-pad, var(--bk-nav-item-padding, var(--bk-row-pad-inline))); right: var(--_bk-nav-group-h-pad, var(--bk-nav-item-padding, var(--bk-row-pad-inline)));
      bottom: calc(-1 * var(--bk-nav-horizontal-indicator-offset, var(--_bk-nav-indicator-offset, var(--bk-space-3))));
      height: var(--bk-nav-horizontal-indicator-width, var(--bk-indicator-width)); border-radius: var(--bk-radius-full);
      background: var(--bk-nav-horizontal-indicator, var(--bk-accent-solid));
    }
    .popup .drop-button .chevron, .popup .drop-toggle .chevron { rotate: 0deg; }
    .popup .drop-button[aria-expanded="true"] .chevron, .popup .drop-toggle[aria-expanded="true"] .chevron { rotate: 180deg; }
    /* A group with href: the name is a link, the chevron a separate button. The row takes hover, the expanded
       state and the current mark as a whole; each part shows its own focus ring. The chevron button is a
       target of --bk-target-min, and the end padding of the row keeps its ink where the chevron of a plain group ends. */
    .drop-row {
      position: relative; display: inline-flex; align-items: stretch; height: var(--_bk-nav-item-h); white-space: nowrap;
      padding-inline-end: max(0px, calc(var(--_bk-nav-group-h-pad, var(--bk-nav-item-padding, var(--bk-row-pad-inline))) - (var(--bk-target-min) - var(--bk-icon-sm)) / 2));
      border-radius: var(--_bk-nav-mark-radius, var(--bk-nav-item-radius, var(--bk-row-radius)));
      font-size: var(--bk-nav-item-font-size, var(--bk-text-sm)); font-weight: var(--bk-nav-item-font-weight, var(--bk-weight-medium));
      color: var(--bk-nav-item-fg, var(--bk-text-muted));
      --_bk-nav-group-row-hover: var(--bk-nav-item-hover-bg, var(--bk-hover));
    }
    .drop-row > .interactive { --_bk-interactive-hover: transparent; --_bk-interactive-pressed: transparent; }
    .drop-link {
      display: inline-flex; align-items: center; gap: var(--bk-space-1); margin: 0; color: inherit; text-decoration: none; cursor: pointer;
      padding-inline: var(--_bk-nav-group-h-pad, var(--bk-nav-item-padding, var(--bk-row-pad-inline))) var(--bk-space-1);
      border-radius: inherit;
    }
    .drop-toggle {
      display: grid; place-items: center; min-inline-size: var(--bk-target-min); padding: 0; margin: 0; border: 0; background: none;
      font: inherit; color: inherit; border-radius: inherit; cursor: pointer;
    }
    .drop-toggle .chevron { --bk-icon-size: var(--bk-icon-sm); }
    @media (hover: hover) {
      .drop-row:hover { background: var(--_bk-nav-group-row-hover); }
      .drop-row:not(.current):hover { color: var(--bk-nav-item-hover-fg, var(--bk-text)); }
    }
    .drop-row.expanded { background: var(--bk-nav-item-hover-bg, var(--bk-hover)); color: var(--bk-nav-item-hover-fg, var(--bk-text)); }
    .drop-row.current:not(.expanded) { background: var(--_bk-nav-mark-bg, none); }
    .drop-row.current {
      color: var(--_bk-nav-mark-fg, var(--bk-nav-item-current-fg, var(--bk-text)));
      --_bk-nav-group-row-hover: var(--_bk-nav-mark-bg, var(--bk-nav-item-hover-bg, var(--bk-hover)));
    }
    .drop-row.current::after {
      display: var(--_bk-nav-mark-bar, block);
      content: ""; position: absolute; inset-inline: var(--_bk-nav-group-h-pad, var(--bk-nav-item-padding, var(--bk-row-pad-inline)));
      bottom: calc(-1 * var(--bk-nav-horizontal-indicator-offset, var(--_bk-nav-indicator-offset, var(--bk-space-3))));
      height: var(--bk-nav-horizontal-indicator-width, var(--bk-indicator-width)); border-radius: var(--bk-radius-full);
      background: var(--bk-nav-horizontal-indicator, var(--bk-accent-solid));
    }
    .flyout .items { --_bk-nav-indent: 0px; --_bk-nav-card-shadow: none; }
    .flyout-title {
      display: flex; align-items: center; min-height: var(--bk-control-sm); padding: 0 var(--bk-nav-item-padding, var(--bk-row-pad-inline));
      font-size: var(--bk-nav-group-label-font-size, var(--bk-group-label-size, var(--bk-text-xs))); font-weight: var(--bk-weight-semibold);
      color: var(--bk-nav-group-label-color, var(--bk-group-label-color, var(--bk-text-muted)));
    }
    @media (forced-colors: active) {
      .divider, :host([icon]) .tree::before { background: CanvasText; }
      .rail-button.current, :host([current]) .head { outline: 2px solid Highlight; outline-offset: -2px; }
      .count { border: var(--bk-border-width) solid CanvasText; }
      .dot { background: Highlight; }
    }
  `];

  /** Rail button with a flyout instead of the heading and items. */
  private get rail() {
    return this.collapsed && !!this.icon && !this.horizontal;
  }

  /** Button plus floating panel: the rail flyout or the horizontal dropdown. */
  private get popup() {
    return this.rail || this.horizontal;
  }

  private get hasCount() {
    return this.count !== undefined && this.count !== null && this.count !== "";
  }

  private get labelText() {
    return this.label || (lightDom(this)?.querySelector('[slot="label"]')?.textContent ?? "").replace(/\s+/g, " ").trim();
  }

  protected willUpdate(changed: PropertyValues) {
    super.willUpdate(changed);
    for (const state of ["collapsed", "horizontal", "nested"] as const) {
      if (this[state]) this.internals.states.add(state);
      else this.internals.states.delete(state);
    }
    if ((changed.has("collapsed") || changed.has("icon") || changed.has("horizontal")) && !this.popup) this.flyout = false;
    this.hasCurrent = this.current || !!lightDom(this)?.querySelector("bk-nav-item[current], bk-nav-group[current]");
    this.hasEnd = this.hasCount || !!lightDom(this)?.querySelector(':scope > [slot="end"]');
    this.hasActions = !!lightDom(this)?.querySelector(':scope > [slot="actions"]');
    this.hasPanel = !!lightDom(this)?.querySelector(':scope > [slot="panel"]');
    this.hasItems = !this.hasPanel || !!lightDom(this)?.querySelector(":scope > :not([slot])");
  }

  protected updated(changed: PropertyValues) {
    super.updated(changed);
    if (changed.has("collapsed") || changed.has("icon") || changed.has("horizontal")) {
      for (const item of this.querySelectorAll<HTMLElement & { collapsed: boolean; horizontal: boolean }>("bk-nav-item, bk-nav-group")) Object.assign(item, navLook(item));
    }
    const panel = this.renderRoot.querySelector<HTMLElement>(".flyout");
    const button = this.renderRoot.querySelector<HTMLElement>(".popup-button");
    if (panel && button && this.flyout && !panel.matches(":popover-open")) {
      panel.showPopover();
      if (this.horizontal) {
        if (openDropdown && openDropdown !== this) openDropdown.closeDropdown();
        openDropdown = this;
      }
      this.stopAnchor?.();
      this.stopAnchor = anchorPopover(panel, this.renderRoot.querySelector(".popup-anchor") ?? button, { placement: this.horizontal ? "bottom-start" : "end-start", offset: popupOffset(panel) });
      document.addEventListener("pointerdown", this.onDocPointerDown, true);
    } else if (!this.flyout) {
      if (openDropdown === this) openDropdown = undefined;
      this.hoverOpened = false;
      if (panel?.matches(":popover-open")) panel.hidePopover();
      this.stopAnchor?.();
      this.stopAnchor = undefined;
      document.removeEventListener("pointerdown", this.onDocPointerDown, true);
    }
  }

  /** Closes the dropdown (another group opened). */
  closeDropdown() {
    clearTimeout(this.timer);
    this.flyout = false;
  }

  private onToggle() {
    this.open = !this.open;
    this.stored.set(this.open);
    emitToggle(this, this.open);
  }

  private later(open: boolean, ms: number) {
    clearTimeout(this.timer);
    this.timer = setTimeout(() => {
      if (open && !this.flyout) this.hoverOpened = true;
      this.flyout = open;
    }, ms);
  }

  /** A press outside the button and the panel closes it (light dismiss). */
  private onDocPointerDown = (e: PointerEvent) => {
    if (!e.composedPath().includes(this)) this.flyout = false;
  };

  // Hover intent opens the rail flyout and the horizontal dropdown; next to an open dropdown another one
  // opens at once. Focus opens only the rail flyout; the horizontal dropdown opens on click, Enter or ArrowDown.
  private get hovers() {
    return this.rail || this.horizontal;
  }

  private onEnter = (e: PointerEvent) => {
    if (e.pointerType === "touch" || !this.hovers) return;
    if (this.flyout) clearTimeout(this.timer);
    else if (!this.held) this.later(true, this.horizontal && openDropdown ? 0 : OPEN_DELAY);
  };

  private onLeave = (e: PointerEvent) => {
    if (e.pointerType === "touch" || !this.hovers) return;
    this.held = false;
    if (this.keyboard && this.matches(":focus-within")) {
      clearTimeout(this.timer);
      return;
    }
    this.later(false, CLOSE_DELAY);
  };

  private onFocusIn = (e: FocusEvent) => {
    const target = e.composedPath()[0] as Element;
    this.keyboard = target.matches?.(":focus-visible") ?? false;
    if (this.keyboard && !this.held && this.rail) {
      clearTimeout(this.timer);
      this.flyout = true;
    }
  };

  private onFocusOut = (e: FocusEvent) => {
    const next = e.relatedTarget as Node | null;
    if (next && (this.contains(next) || this.renderRoot.contains(next))) return;
    this.keyboard = false;
    this.held = false;
    const panel = this.renderRoot.querySelector(".flyout");
    if (this.horizontal || !panel?.matches(":hover")) {
      clearTimeout(this.timer);
      this.flyout = false;
    }
  };

  private onRailClick = (e: MouseEvent) => {
    if (e.composedPath().some((n) => n instanceof HTMLAnchorElement && n.hasAttribute("href"))) {
      clearTimeout(this.timer);
      this.flyout = false;
      this.held = true;
    }
  };

  private onButtonClick = (e: MouseEvent) => {
    clearTimeout(this.timer);
    this.held = false;
    // Hover opened the panel a moment before the click: the click confirms it and does not close it.
    // A click from the keyboard (detail 0) always toggles.
    const keep = this.hoverOpened && this.flyout && e.detail > 0;
    this.hoverOpened = false;
    if (!keep) this.flyout = !this.flyout;
  };

  /** The first element in the dropdown that can take focus, also inside open shadow roots. */
  private firstFocusable(): HTMLElement | undefined {
    const selector = 'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])';
    const walk = (el: Element): HTMLElement | undefined => {
      if (el instanceof HTMLElement && el.matches(selector) && !el.closest("[hidden]")) return el;
      const root = el.shadowRoot;
      if (root) for (const child of root.children) { const hit = walk(child); if (hit) return hit; }
      for (const child of el.children) { const hit = walk(child); if (hit) return hit; }
      return undefined;
    };
    for (const name of ["", "panel"]) {
      const slot = this.renderRoot.querySelector<HTMLSlotElement>(name ? `slot[name="${name}"]` : "slot:not([name])");
      if (slot?.closest("[hidden]")) continue;
      for (const el of slot?.assignedElements() ?? []) { const hit = walk(el); if (hit) return hit; }
    }
    return undefined;
  }

  private onKeydown = async (e: KeyboardEvent) => {
    if (e.key === "ArrowDown" && this.horizontal && (e.composedPath()[0] as Element).classList?.contains("popup-button")) {
      e.preventDefault();
      clearTimeout(this.timer);
      this.held = false;
      this.hoverOpened = false;
      this.flyout = true;
      await this.updateComplete;
      this.firstFocusable()?.focus();
      return;
    }
    if (e.key !== "Escape" || !this.flyout || e.defaultPrevented) return;
    e.preventDefault(); // a surrounding handler sees `defaultPrevented`
    clearTimeout(this.timer);
    this.flyout = false;
    this.held = true;
    this.renderRoot.querySelector<HTMLElement>(".popup-button")?.focus();
  };

  private renderPopup() {
    const titleId = `${this.key}-title`;
    const buttonId = `${this.key}-button`;
    const flyoutId = `${this.key}-flyout`;
    const linked = this.horizontal && this.href !== undefined;
    const name = html`${this.icon ? html`<bk-icon class="icon" name=${this.icon}></bk-icon>` : nothing}<span class="text">${this.labelText}</span>`;
    const chevron = html`<bk-icon class="chevron" name="chevron-down"></bk-icon>`;
    // With href the name is a link to the group's page and a separate chevron button opens the dropdown.
    const button = linked
      ? html`<div class="popup-anchor drop-row ${this.hasCurrent ? "current" : ""} ${this.flyout ? "expanded" : ""}">
          <a class="drop-link interactive" id=${buttonId} part="heading" href=${this.links.href(this.href!)} @click=${this.links.click}
            target=${ifDefined(this.target)} rel=${ifDefined(this.relValue)} aria-current=${ifDefined(this.current ? "page" : undefined)}>${name}</a><button
            class="popup-button drop-toggle interactive" part="toggle" type="button" aria-expanded=${String(this.flyout)} aria-controls=${flyoutId}
            aria-label=${this.toggleLabel || this.i18n.t("navGroupToggle", { label: this.labelText })} @click=${this.onButtonClick}>${chevron}</button>
        </div>`
      : this.horizontal
      ? html`<button class="popup-anchor popup-button drop-button interactive ${this.hasCurrent ? "current" : ""}" id=${buttonId} part="heading" type="button"
          aria-expanded=${String(this.flyout)} aria-controls=${flyoutId} @click=${this.onButtonClick}>${name}${chevron}</button>`
      : html`<button class="popup-button rail-button interactive ${this.hasCurrent ? "current" : ""}" part="heading" type="button"
          aria-label=${this.hasCount ? `${this.labelText} ${this.count}` : this.labelText}
          aria-expanded=${String(this.flyout)} @click=${this.onButtonClick}><bk-icon class="icon" name=${this.icon!}></bk-icon>${this.hasCount ? html`<span class="dot" aria-hidden="true"></span>` : nothing}</button>`;
    return html`<div class="popup" @pointerenter=${this.onEnter} @pointerleave=${this.onLeave} @focusin=${this.onFocusIn}
        @focusout=${this.onFocusOut} @click=${this.onRailClick} @keydown=${this.onKeydown}>
      ${button}
      <div class="flyout ${this.hasPanel ? "has-panel" : ""}" id=${flyoutId} part="flyout" popover="manual" role="group" aria-labelledby=${this.horizontal ? buttonId : titleId}>
        ${this.horizontal ? nothing : html`<div class="flyout-title" id=${titleId}>${this.href !== undefined
          ? html`<a href=${this.links.href(this.href)} @click=${this.links.click} target=${ifDefined(this.target)} rel=${ifDefined(this.relValue)} aria-current=${ifDefined(this.current ? "page" : undefined)}><slot name="label">${this.label}</slot></a>`
          : html`<slot name="label">${this.label}</slot>`}</div>`}
        <div class="items" part="items" role="list" ?hidden=${!this.hasItems}><slot></slot></div>
        <div class="panel" part="panel" ?hidden=${!this.hasPanel}><slot name="panel"></slot></div>
      </div>
    </div>`;
  }

  private get relValue() {
    return this.rel ?? (this.target === "_blank" ? "noopener noreferrer" : undefined);
  }

  render() {
    if (this.popup) return this.renderPopup();
    const labelId = `${this.key}-label`;
    const linked = this.href !== undefined;
    const end = html`<span class="end" ?hidden=${!this.hasEnd}><slot name="end" @slotchange=${this.onSlot}>${this.hasCount ? html`<span class="count" part="count">${this.count}</span>` : nothing}</slot></span>`;
    // A nested disclosure is a row of its parent's tree: the chevron leads in the icon column, like the
    // chevron of a linked group, so sibling groups line up.
    const leadChevron = this.collapsible && !linked && this.nested && !this.icon;
    const chevron = html`<bk-icon class="chevron ${leadChevron ? "icon" : ""}" name="chevron-down"></bk-icon>`;
    const inner = html`${this.icon ? html`<bk-icon class="icon" name=${this.icon}></bk-icon>` : leadChevron ? chevron : nothing}
      <span class="text" id=${labelId}><slot name="label">${this.label}</slot></span>${end}
      ${this.collapsible && !linked && !leadChevron ? chevron : nothing}`;
    const heading = this.editing
      ? html`<div class="heading editing" part="heading">${inner}</div>`
      : linked
      ? html`<a class="heading interactive" part="heading" href=${this.links.href(this.href!)} @click=${this.links.click} target=${ifDefined(this.target)} rel=${ifDefined(this.relValue)}
          aria-current=${ifDefined(this.current ? "page" : undefined)}>${inner}</a>`
      : this.collapsible
        ? html`<button class="heading interactive" part="heading" type="button" aria-expanded=${String(this.open)} @click=${this.onToggle}>${inner}</button>`
        : html`<div class="heading" part="heading">${inner}</div>`;
    const toggle = linked && this.collapsible
      ? html`<button class="toggle interactive ${this.icon ? "" : "lead"}" part="toggle" type="button" aria-expanded=${String(this.open)}
          aria-label=${this.toggleLabel || this.i18n.t("navGroupToggle", { label: this.labelText })} @click=${this.onToggle}><bk-icon class="chevron" name="chevron-down"></bk-icon></button>`
      : nothing;
    const row = linked || this.hasActions;
    const lead = toggle !== nothing && !this.icon;
    return html`<div class="divider" role="presentation"></div>
      <div class="head ${row ? "row" : ""} ${this.hasActions ? "swap" : ""} ${lead ? "lead" : ""}">${lead ? toggle : nothing}${heading}<span class="actions" ?hidden=${!this.hasActions || this.collapsed}><slot name="actions" @slotchange=${this.onSlot}></slot></span>${lead ? nothing : toggle}</div>
      <div class="items tree" part="items" role="list" aria-labelledby=${labelId} ?hidden=${this.collapsible && !this.open && !this.collapsed}><slot></slot><slot name="panel"></slot></div>`;
  }

  private onSlot = () => this.requestUpdate();
}

define("bk-nav-group", BkNavGroup);

declare global {
  interface HTMLElementTagNameMap { "bk-nav-group": BkNavGroup; }
}
