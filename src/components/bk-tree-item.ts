import { LitElement, css, html, nothing, type PropertyValues } from "lit";
import { ifDefined } from "lit/directives/if-defined.js";
import { styleMap } from "../internal/style-map.js";
import { define } from "../internal/define.js";
import { LinkController } from "../internal/link.js";
import { emitToggle } from "../internal/events.js";
import { LocalizeController } from "../i18n.js";
import { base } from "../internal/styles.js";
import { checkboxSize } from "../internal/toggle-control.js";
import type { BkTree } from "./bk-tree.js";
import "./bk-icon.js";
import "./bk-spinner.js";
// icons: the core icons that this module draws (scripts/icon-imports.mjs, `make icons`)
import "../icons/set/check.js";
import "../icons/set/chevron-right.js";
import "../icons/set/label.js";
import "../icons/set/remove.js";
// end of icons
// texts: the texts that this module uses (scripts/text-parts.mjs, `make texts`)
import "#bk/i18n/parts/en/components/bk-tree-item.js";
import "#bk/i18n/parts/de/components/bk-tree-item.js";
import "#bk/i18n/parts/load/components/bk-tree-item.js";
// end of texts

export type { NavigateDetail } from "../internal/link.js";

/**
 * One node of a `<bk-tree>`. Nest `<bk-tree-item>` elements in it to make it a branch that opens
 * and closes; without children it is a leaf.
 *
 * ```html
 * <bk-tree-item label="src" icon="folder" expanded>
 *   <bk-tree-item label="index.ts" icon="description"></bk-tree-item>
 * </bk-tree-item>
 * ```
 *
 * `label` is the text. The accessible name is the text of the row (label and `end` content). The
 * default slot contains the children, not the text. With `href`, the row is a real link: a click follows it, and Enter does too. `selected`
 * marks the chosen node of the tree (`aria-selected`). `current` marks the current page in a
 * navigation tree (`aria-current="page"`). Both look the same.
 *
 * Lazy children: `has-children` shows the expander while the item has no child items yet. Opening
 * it fires `toggle`, and the app then appends the children. Set `loading` while they load. A loading
 * row shows under the item, and the item has `aria-busy`. Remove `has-children` when the item has
 * no children.
 *
 * In a `<bk-tree selection="multiple">` the row shows a check box: checked, mixed (some of the
 * items below are checked) or unchecked (`aria-checked`).
 *
 * Use it only inside a `<bk-tree>`. The tree handles the keyboard, the roving focus and the
 * selection. Styled by the `--bk-tree-*` tokens documented on `<bk-tree>`.
 *
 * i18n keys: `loading`.
 *
 * @slot - Child `<bk-tree-item>` elements.
 * @slot start - Leading content; the `icon` attribute is a shorthand for a `<bk-icon>` here.
 * @slot end - Trailing content, for example a count or a size.
 * @csspart row - The row (an `<a>` with `href`).
 * @csspart chevron - The chevron of a branch.
 * @csspart checkbox - The check box in a tree with `selection="multiple"`.
 * @csspart loading - The loading row under an item with `loading`.
 * @csspart label - The label.
 * @csspart group - The children.
 * @fires {ToggleEvent} toggle - A `ToggleEvent` (`oldState` / `newState`: "open" | "closed") when the user opens or closes the item. Does not bubble, like the native `toggle` of `<details>`.
 *
 * @fires {CustomEvent<NavigateDetail>} navigate - The user makes a plain click on the link (primary button, no modifier key, no other `target`, no `download`). `detail.href` is the resolved address. Bubbles, composed, cancelable: `preventDefault()` stops the browser, and the router of the app handles the navigation.
 * @tag bk-tree-item
 */
export class BkTreeItem extends LitElement {
  static properties = {
    label: {},
    icon: {},
    expanded: { type: Boolean, reflect: true },
    selected: { type: Boolean, reflect: true },
    current: { type: Boolean, reflect: true },
    disabled: { type: Boolean, reflect: true },
    hasChildren: { type: Boolean, reflect: true, attribute: "has-children" },
    loading: { type: Boolean, reflect: true },
    value: {},
    href: {},
    target: {},
    rel: {},
    download: {},
    branch: { state: true },
    depth: { state: true },
    checkable: { state: true },
    mixed: { state: true },
  };

  /** Text of the row. */
  declare label: string;
  /** Leading icon name. */
  declare icon: string | undefined;
  /** Shows the children. */
  declare expanded: boolean;
  /** The chosen node of the tree (`aria-selected`). `<bk-tree>` sets it when the user selects. */
  declare selected: boolean;
  /** The current page (`aria-current="page"`); set it from the route of the app. */
  declare current: boolean;
  /** The user cannot select or open it; the arrow keys skip it. */
  declare disabled: boolean;
  /** Shows the expander before the children are there (lazy children): opening fires `toggle`, the app appends them. */
  declare hasChildren: boolean;
  /** The children are loading: a loading row under the item, `aria-busy`. */
  declare loading: boolean;
  /** Stable key of the node: `<bk-tree persist-key>` stores open branches by it. Defaults to `id`, then `href`, then the path of labels. */
  declare value: string | undefined;
  /** Link target URL: the row renders a real `<a>`. */
  declare href: string | undefined;
  /** Link target (`_blank` opens a new tab). */
  declare target: string | undefined;
  /** Link relation; defaults to `noopener noreferrer` with `target="_blank"`. */
  declare rel: string | undefined;
  /** Downloads the link target instead of opening it (the value is the file name). */
  declare download: string | undefined;
  /** True when the item has child items. */
  protected declare branch: boolean;
  private declare depth: number;
  /** In a tree with `selection="multiple"`: the row shows a check box. `<bk-tree>` sets it. */
  declare checkable: boolean;
  /** Some, not all, of the items below are selected (the check box shows a dash). `<bk-tree>` sets it. */
  declare mixed: boolean;

  private i18n = new LocalizeController(this);

  private links = new LinkController(this);
  /** The role and the ARIA state: the host has only the attributes of the app (and `tabindex` for the roving focus). */
  private internals = this.attachInternals();

  constructor() {
    super();
    this.internals.role = "treeitem";
    this.label = "";
    this.expanded = false;
    this.selected = false;
    this.current = false;
    this.disabled = false;
    this.hasChildren = false;
    this.loading = false;
    this.checkable = false;
    this.mixed = false;
    this.branch = false;
    this.depth = 0;
  }

  /** True when the item has child items, or `has-children` (they come later). */
  get isBranch() {
    return this.branch || this.hasChildren;
  }

  /** The parent item, if any. */
  get parentItem(): BkTreeItem | null {
    return this.parentElement?.closest("bk-tree-item, bk-tree")?.localName === "bk-tree-item"
      ? (this.parentElement.closest("bk-tree-item") as BkTreeItem)
      : null;
  }

  /** The key `<bk-tree persist-key>` stores the node by: `value`, `id`, `href`, else the path of labels. */
  get persistId(): string {
    if (this.value) return this.value;
    if (this.id) return `#${this.id}`;
    if (this.href) return this.href;
    const path: string[] = [];
    for (let p: BkTreeItem | null = this; p; p = p.parentItem) path.unshift(p.label);
    return path.join("/");
  }

  /** The direct child items. */
  get childItems(): BkTreeItem[] {
    return [...this.children].filter((el): el is BkTreeItem => el instanceof BkTreeItem);
  }

  private get tree() {
    return this.closest("bk-tree") as BkTree | null;
  }

  connectedCallback() {
    super.connectedCallback();
    if (!this.hasAttribute("tabindex")) this.tabIndex = -1;
    let depth = 0;
    for (let p = this.parentItem; p; p = p.parentItem) depth++;
    this.depth = depth;
    this.branch = this.childItems.length > 0;
  }

  /** Sets the place among the siblings (`aria-posinset`, `aria-setsize`). Called by `<bk-tree>`. */
  setPlace(pos: number, size: number) {
    this.internals.ariaPosInSet = String(pos);
    this.internals.ariaSetSize = String(size);
  }

  /** Opens or closes the item (default: toggles it) as the user would: fires `toggle`. */
  toggle(open = !this.expanded) {
    if (!this.isBranch || this.disabled || open === this.expanded) return;
    // Focus inside a closing branch moves to the branch, as it would otherwise vanish.
    if (!open && this !== document.activeElement && this.contains(document.activeElement)) this.focus();
    this.expanded = open;
    emitToggle(this, open);
  }

  static styles = [base, css`
    :host {
      display: block; outline: none; font-family: var(--bk-tree-item-font-family, var(--bk-font));
      --_bk-tree-item-pad: var(--bk-row-pad);
      --_bk-tree-item-h: var(--bk-tree-item-height, max(var(--bk-space-6), calc(var(--bk-icon-sm) + 2 * var(--_bk-tree-item-pad))));
      --_bk-tree-item-chevron: var(--bk-tree-item-chevron-size, var(--bk-icon-sm));
    }
    .row {
      position: relative; display: flex; align-items: center; gap: var(--bk-tree-item-gap, var(--bk-space-1-5));
      min-block-size: var(--_bk-tree-item-h); margin-block-end: var(--bk-row-spacing);
      padding-inline: calc(var(--bk-tree-item-padding, var(--bk-row-pad-inline)) + var(--_bk-tree-item-depth) * var(--bk-tree-indent, var(--bk-space-4))) var(--bk-tree-item-padding, var(--bk-row-pad-inline));
      border-radius: var(--bk-tree-item-radius, var(--bk-row-radius));
      font-size: var(--bk-tree-item-font-size, var(--bk-text-sm)); font-weight: var(--bk-tree-item-font-weight, var(--bk-weight-regular));
      line-height: var(--bk-line-height-tight); color: var(--bk-tree-item-fg, var(--bk-text-muted));
      text-decoration: none; cursor: pointer; user-select: none; -webkit-tap-highlight-color: transparent;
      transition: background-color var(--bk-duration-fast), color var(--bk-duration-fast);
    }
    @media (hover: hover) {
      :host(:not([disabled])) .row:hover { background: var(--bk-tree-item-hover-bg, var(--bk-hover)); color: var(--bk-tree-item-hover-fg, var(--bk-text)); }
    }
    :host(:not([disabled])) .row:active { background: var(--bk-tree-item-pressed-bg, var(--bk-pressed)); }
    :host([selected]) .row, :host([current]) .row {
      background: var(--bk-tree-item-selected-bg, var(--bk-current-bg));
      color: var(--bk-tree-item-selected-fg, var(--bk-current-fg));
      font-weight: var(--bk-tree-item-selected-font-weight, var(--bk-weight-medium));
    }
    /* The tree lives in scrolling panels: the ring goes inside the row. */
    :host(:focus-visible) .row { outline: var(--bk-focus-ring); outline-offset: var(--bk-focus-offset-inset); }
    :host([disabled]) .row { opacity: var(--bk-disabled-opacity); cursor: not-allowed; }
    .chevron { flex: none; display: inline-grid; place-items: center; inline-size: var(--_bk-tree-item-chevron); block-size: var(--_bk-tree-item-chevron); color: var(--bk-tree-item-chevron-color, var(--bk-text-faint)); }
    .chevron bk-icon { --bk-icon-size: var(--_bk-tree-item-chevron); transition: rotate var(--bk-duration-fast) var(--bk-ease); }
    :host(:dir(rtl)) .chevron bk-icon { scale: -1 1; }
    :host([expanded]) .chevron bk-icon { rotate: 90deg; }
    :host([expanded]:dir(rtl)) .chevron bk-icon { rotate: -90deg; }
    .check {
      --_bk-tree-box: var(--bk-tree-item-checkbox-size, ${checkboxSize.sm});
      flex: none; display: grid; place-items: center; inline-size: var(--_bk-tree-box); block-size: var(--_bk-tree-box);
      border-radius: var(--bk-checkbox-radius, var(--bk-radius-xs));
      background: var(--bk-checkbox-bg, var(--bk-surface)); border: var(--bk-border-width) solid var(--bk-checkbox-border, var(--bk-line-strong));
      color: var(--bk-checkbox-checked-fg, var(--bk-on-accent));
      transition: background-color var(--bk-duration-fast), border-color var(--bk-duration-fast);
    }
    .check bk-icon { --bk-icon-size: calc(var(--_bk-tree-box) - 2 * var(--bk-border-width)); }
    @media (hover: hover) { :host(:not([disabled]):not([selected])) .row:hover .check { border-color: var(--bk-checkbox-border-hover, var(--bk-line-hover)); } }
    :host([selected]) .check, .check.mixed {
      background: var(--bk-checkbox-checked-bg, var(--bk-accent-solid)); border-color: var(--bk-checkbox-checked-bg, var(--bk-accent-solid));
    }
    .loading {
      display: flex; align-items: center; gap: var(--bk-tree-item-gap, var(--bk-space-1-5)); min-block-size: var(--_bk-tree-item-h);
      padding-inline: calc(var(--bk-tree-item-padding, var(--bk-row-pad-inline)) + (var(--_bk-tree-item-depth) + 1) * var(--bk-tree-indent, var(--bk-space-4)) + var(--_bk-tree-item-chevron) + var(--bk-tree-item-gap, var(--bk-space-1-5))) var(--bk-tree-item-padding, var(--bk-row-pad-inline));
      font-size: var(--bk-tree-item-font-size, var(--bk-text-sm)); color: var(--bk-tree-item-loading-color, var(--bk-text-muted));
    }
    .loading bk-spinner { --bk-spinner-size: var(--bk-tree-item-icon-size, var(--bk-icon-sm)); }
    @media (prefers-reduced-motion: reduce) { .chevron bk-icon { transition: none; } }
    slot[name="start"]::slotted(*), .icon { flex: none; }
    .icon, slot[name="start"]::slotted(bk-icon) { --bk-icon-size: var(--bk-tree-item-icon-size, var(--bk-icon-sm)); color: var(--bk-tree-item-icon-color, currentColor); }
    .label { flex: 1; min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
    slot[name="end"]::slotted(*) {
      flex: none; color: var(--bk-tree-item-end-color, var(--bk-text-muted)); font-size: var(--bk-text-xs); font-weight: var(--bk-weight-regular);
      font-variant-numeric: tabular-nums;
    }
    /* With check boxes the box shows the selection: the row stays at rest. */
    :host([selected]:not([current])) .row.checkable { background: none; color: var(--bk-tree-item-fg, var(--bk-text-muted)); font-weight: var(--bk-tree-item-font-weight, var(--bk-weight-regular)); }
    @media (hover: hover) {
      :host([selected]:not([current]):not([disabled])) .row.checkable:hover { background: var(--bk-tree-item-hover-bg, var(--bk-hover)); color: var(--bk-tree-item-hover-fg, var(--bk-text)); }
    }
    :host([selected]:not([current]):not([disabled])) .row.checkable:active { background: var(--bk-tree-item-pressed-bg, var(--bk-pressed)); }
    @media (forced-colors: active) {
      .check { border-color: CanvasText; }
      :host([selected]) .check, .check.mixed { background: Highlight; border-color: Highlight; color: HighlightText; }
      :host([selected]) .row:not(.checkable), :host([current]) .row { forced-color-adjust: none; background: Highlight; color: HighlightText; }
      :host(:focus-visible) .row { outline-color: Highlight; }
    }
  `];

  protected updated(changed: PropertyValues) {
    super.updated(changed);
    const i = this.internals;
    i.ariaLevel = String(this.depth + 1);
    i.ariaExpanded = this.isBranch ? String(this.expanded) : null;
    // With check boxes the state is aria-checked (it can be mixed), else the selection.
    i.ariaChecked = this.checkable ? (this.mixed ? "mixed" : String(this.selected)) : null;
    i.ariaSelected = this.checkable ? null : this.selected ? "true" : null;
    i.ariaBusy = this.loading ? "true" : null;
    i.ariaCurrent = this.current ? "page" : null;
    i.ariaDisabled = this.disabled ? "true" : null;
  }

  private onSlotChange() {
    this.branch = this.childItems.length > 0;
  }

  /** The link fires `navigate` after the selection: a cancelled `select` stops the link, and then `navigate` does not fire. */
  private onLinkClick(e: MouseEvent) {
    this.onClick(e);
    this.links.click(e);
  }

  private onClick(e: MouseEvent) {
    if (this.disabled) {
      e.preventDefault();
      return;
    }
    const path = e.composedPath();
    const onChevron = path.some((n) => (n as Element).classList?.contains("chevron"));
    if (onChevron) {
      e.preventDefault();
      this.toggle();
      this.focus();
      return;
    }
    if (this.checkable) {
      // With check boxes a click checks or unchecks; a link opens only from its text, the box does not follow it.
      const onBox = path.some((n) => (n as Element).classList?.contains("check"));
      if (this.href && !onBox) return;
      e.preventDefault();
      this.focus();
      this.tree?.choose(this);
      return;
    }
    // A modified click on a link opens it elsewhere: no selection here.
    if (this.href && (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0)) return;
    if (!this.href) this.toggle();
    this.focus();
    if (this.tree && !this.tree.choose(this)) e.preventDefault();
  }

  /** Activates the item as a click would (Enter): follows the link, or selects and opens or closes it. */
  activate() {
    this.renderRoot.querySelector<HTMLElement>(".row")?.click();
  }

  render() {
    const box = this.checkable
      ? html`<span class="check ${this.mixed ? "mixed" : ""}" part="checkbox" aria-hidden="true">${this.mixed ? html`<bk-icon name="remove"></bk-icon>` : this.selected ? html`<bk-icon name="check"></bk-icon>` : nothing}</span>`
      : nothing;
    const row = html`
      <span class="chevron" part="chevron">${this.isBranch ? html`<bk-icon name="chevron-right"></bk-icon>` : nothing}</span>
      ${box}
      <slot name="start">${this.icon ? html`<bk-icon class="icon" name=${this.icon}></bk-icon>` : nothing}</slot>
      <span class="label" part="label">${this.label}</span>
      <slot name="end"></slot>`;
    const style = { "--_bk-tree-item-depth": String(this.depth) };
    const rel = this.rel ?? (this.target === "_blank" ? "noopener noreferrer" : undefined);
    const cls = `row ${this.checkable ? "checkable" : ""}`;
    return html`${this.href
        ? html`<a class=${cls} part="row" style=${styleMap(style)} href=${this.links.href(this.href)} target=${ifDefined(this.target)} rel=${ifDefined(rel)}
            download=${ifDefined(this.download)} tabindex="-1" @click=${this.onLinkClick}>${row}</a>`
        : html`<div class=${cls} part="row" style=${styleMap(style)} @click=${this.onClick}>${row}</div>`}
      ${this.loading && this.expanded ? html`<div class="loading" part="loading" style=${styleMap(style)} aria-hidden="true"><bk-spinner></bk-spinner>${this.i18n.t("loading")}</div>` : nothing}
      <div role="group" part="group" ?hidden=${!this.isBranch || !this.expanded}><slot @slotchange=${this.onSlotChange}></slot></div>`;
  }
}

define("bk-tree-item", BkTreeItem);

declare global {
  interface HTMLElementTagNameMap { "bk-tree-item": BkTreeItem; }
}
