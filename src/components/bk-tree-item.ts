import { LitElement, css, html, nothing, type PropertyValues } from "lit";
import { ifDefined } from "lit/directives/if-defined.js";
import { styleMap } from "lit/directives/style-map.js";
import { define } from "../internal/define.js";
import { emitToggle } from "../internal/events.js";
import { base } from "../internal/styles.js";
import type { BkTree } from "./bk-tree.js";
import "./bk-icon.js";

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
 * `label` is the text; the accessible name is the text of the row (label and `end` content). The
 * default slot holds the children, not the text. With `href` the row is a real link: a click follows it, and Enter does too. `selected`
 * marks the chosen node of the tree (`aria-selected`); `current` marks the page you are on in a
 * navigation tree (`aria-current="page"`). Both look the same.
 *
 * Only meaningful inside a `<bk-tree>`, which handles the keyboard, the roving focus and the
 * selection. Styled by the `--bk-tree-*` tokens documented on `<bk-tree>`.
 *
 * @slot - Child `<bk-tree-item>` elements.
 * @slot start - Leading content; the `icon` attribute is a shorthand for a `<bk-icon>` here.
 * @slot end - Trailing content, e.g. a count or a size.
 * @csspart row - The row (an `<a>` with `href`).
 * @csspart chevron - The chevron of a branch.
 * @csspart label - The label.
 * @csspart group - The children.
 * @fires toggle - A `ToggleEvent` (`oldState` / `newState`: "open" | "closed") when the user opens or closes the item. Does not bubble, like the native `toggle` of `<details>`.
 *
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
    value: {},
    href: {},
    target: {},
    rel: {},
    download: {},
    branch: { state: true },
    depth: { state: true },
  };

  /** Text of the row. */
  declare label: string;
  /** Leading icon name. */
  declare icon: string | undefined;
  /** Shows the children. */
  declare expanded: boolean;
  /** The chosen node of the tree (`aria-selected`). Set by `<bk-tree>` when the user selects. */
  declare selected: boolean;
  /** The page you are on (`aria-current="page"`); set it from your route. */
  declare current: boolean;
  /** Can't be selected or opened; skipped by the arrow keys. */
  declare disabled: boolean;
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

  constructor() {
    super();
    this.label = "";
    this.expanded = false;
    this.selected = false;
    this.current = false;
    this.disabled = false;
    this.branch = false;
    this.depth = 0;
  }

  /** True when the item has child items. */
  get isBranch() {
    return this.branch;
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
    this.setAttribute("role", "treeitem");
    if (!this.hasAttribute("tabindex")) this.tabIndex = -1;
    let depth = 0;
    for (let p = this.parentItem; p; p = p.parentItem) depth++;
    this.depth = depth;
    this.branch = this.childItems.length > 0;
  }

  /** Opens or closes the item (default: flips it) as the user would: fires `toggle`. */
  toggle(open = !this.expanded) {
    if (!this.branch || this.disabled || open === this.expanded) return;
    // Focus inside a closing branch moves to the branch, as it would otherwise vanish.
    if (!open && this !== document.activeElement && this.contains(document.activeElement)) this.focus();
    this.expanded = open;
    emitToggle(this, open);
  }

  static styles = [base, css`
    :host {
      display: block; outline: none; font-family: var(--bk-tree-item-font-family, var(--bk-font));
      --_pad: var(--_tree-row-pad, var(--bk-row-pad-default));
      --_h: var(--bk-tree-item-height, max(var(--bk-target-min), calc(var(--bk-icon-sm) + 2 * var(--_pad))));
      --_chevron: var(--bk-tree-item-chevron-size, var(--bk-icon-sm));
    }
    .row {
      position: relative; display: flex; align-items: center; gap: var(--bk-tree-item-gap, var(--bk-space-1-5));
      min-block-size: var(--_h); margin-block-end: var(--bk-row-spacing);
      padding-inline: calc(var(--bk-tree-item-padding, var(--bk-row-pad-inline)) + var(--_depth) * var(--bk-tree-indent, var(--bk-space-4))) var(--bk-tree-item-padding, var(--bk-row-pad-inline));
      border-radius: var(--bk-tree-item-radius, var(--bk-row-radius));
      font-size: var(--bk-tree-item-font-size, var(--bk-text-sm)); font-weight: var(--bk-tree-item-font-weight, var(--bk-weight-regular));
      line-height: var(--bk-leading-tight); color: var(--bk-tree-item-fg, var(--bk-text-muted));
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
    .chevron { flex: none; display: inline-grid; place-items: center; inline-size: var(--_chevron); block-size: var(--_chevron); color: var(--bk-tree-item-chevron-color, var(--bk-text-faint)); }
    .chevron bk-icon { --bk-icon-size: var(--_chevron); transition: rotate var(--bk-duration-fast) var(--bk-ease); }
    :host(:dir(rtl)) .chevron bk-icon { scale: -1 1; }
    :host([expanded]) .chevron bk-icon { rotate: 90deg; }
    :host([expanded]:dir(rtl)) .chevron bk-icon { rotate: -90deg; }
    @media (prefers-reduced-motion: reduce) { .chevron bk-icon { transition: none; } }
    slot[name="start"]::slotted(*), .icon { flex: none; }
    .icon, slot[name="start"]::slotted(bk-icon) { --bk-icon-size: var(--bk-tree-item-icon-size, var(--bk-icon-sm)); color: var(--bk-tree-item-icon-color, currentColor); }
    .label { flex: 1; min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
    slot[name="end"]::slotted(*) {
      flex: none; color: var(--bk-tree-item-end-color, var(--bk-text-muted)); font-size: var(--bk-text-xs); font-weight: var(--bk-weight-regular);
      font-variant-numeric: tabular-nums;
    }
    @media (forced-colors: active) {
      :host([selected]) .row, :host([current]) .row { forced-color-adjust: none; background: Highlight; color: HighlightText; }
      :host(:focus-visible) .row { outline-color: Highlight; }
    }
  `];

  protected updated(changed: PropertyValues) {
    super.updated(changed);
    const set = (name: string, value: string | null) => (value === null ? this.removeAttribute(name) : this.setAttribute(name, value));
    set("aria-level", String(this.depth + 1));
    set("aria-expanded", this.branch ? String(this.expanded) : null);
    set("aria-selected", this.selected ? "true" : null);
    set("aria-current", this.current ? "page" : null);
    set("aria-disabled", this.disabled ? "true" : null);
  }

  private onSlotChange() {
    this.branch = this.childItems.length > 0;
  }

  private onClick(e: MouseEvent) {
    if (this.disabled) {
      e.preventDefault();
      return;
    }
    const onChevron = e.composedPath().some((n) => (n as Element).classList?.contains("chevron"));
    if (onChevron) {
      e.preventDefault();
      this.toggle();
      this.focus();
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
    const row = html`
      <span class="chevron" part="chevron">${this.branch ? html`<bk-icon name="chevron-right"></bk-icon>` : nothing}</span>
      <slot name="start">${this.icon ? html`<bk-icon class="icon" name=${this.icon}></bk-icon>` : nothing}</slot>
      <span class="label" part="label">${this.label}</span>
      <slot name="end"></slot>`;
    const style = styleMap({ "--_depth": String(this.depth) });
    const rel = this.rel ?? (this.target === "_blank" ? "noopener noreferrer" : undefined);
    return html`${this.href
        ? html`<a class="row" part="row" style=${style} href=${this.href} target=${ifDefined(this.target)} rel=${ifDefined(rel)}
            download=${ifDefined(this.download)} tabindex="-1" @click=${this.onClick}>${row}</a>`
        : html`<div class="row" part="row" style=${style} @click=${this.onClick}>${row}</div>`}
      <div role="group" part="group" ?hidden=${!this.branch || !this.expanded}><slot @slotchange=${this.onSlotChange}></slot></div>`;
  }
}

define("bk-tree-item", BkTreeItem);

declare global {
  interface HTMLElementTagNameMap { "bk-tree-item": BkTreeItem; }
}
