import { css, html, nothing, type PropertyValues } from "lit";
import { ifDefined } from "lit/directives/if-defined.js";
import { live } from "lit/directives/live.js";
import { repeat } from "lit/directives/repeat.js";
import { ChoiceField, choiceFieldStyles } from "../internal/choice-field.js";
import { define } from "../internal/define.js";
import { matchesText, type ListboxOption } from "../internal/options.js";
import type { BkTree, TreeSelectDetail } from "./bk-tree.js";
import type { BkTreeItem } from "./bk-tree-item.js";
import "./bk-icon.js";
import "./bk-tree.js";
import "./bk-tree-item.js";
import { lightDom } from "../internal/server.js";
// icons: the core icons that this module draws (scripts/icon-imports.mjs, `make icons`)
import "../icons/set/chevron-down.js";
import "../icons/set/search.js";
// end of icons
// texts: the texts that this module uses (scripts/text-parts.mjs, `make texts`)
import "#bk/i18n/parts/en/components/bk-select-tree.js";
import "#bk/i18n/parts/de/components/bk-select-tree.js";
import "#bk/i18n/parts/load/components/bk-select-tree.js";
// end of texts

/** One node of the tree data that `<bk-select-tree>` reads from its `<bk-tree-item>` children. */
interface TreeNode {
  value: string;
  label: string;
  icon?: string;
  disabled: boolean;
  expanded: boolean;
  children: TreeNode[];
}

function readTree(host: Element | null): TreeNode[] {
  const out: TreeNode[] = [];
  for (const el of host?.children ?? []) {
    if (el.localName !== "bk-tree-item") continue;
    const label = el.getAttribute("label") ?? (el as BkTreeItem).label ?? "";
    out.push({
      value: el.getAttribute("value") ?? (el as BkTreeItem).value ?? label, label,
      icon: el.getAttribute("icon") ?? undefined, disabled: el.hasAttribute("disabled"), expanded: el.hasAttribute("expanded"),
      children: readTree(el),
    });
  }
  return out;
}

const walk = (nodes: TreeNode[], fn: (n: TreeNode, parents: TreeNode[]) => void, parents: TreeNode[] = []) => {
  for (const n of nodes) {
    fn(n, parents);
    walk(n.children, fn, [...parents, n]);
  }
};

/** The enabled leaves at and below a node (the node itself when it has no children). */
const leavesOf = (n: TreeNode): TreeNode[] => (n.children.length ? n.children.flatMap(leavesOf) : n.disabled ? [] : [n]);

/**
 * A select field whose popup shows a tree, for a value from a hierarchy: a category, an org unit,
 * a target folder.
 *
 * The data is the markup of `<bk-tree>`: nested `<bk-tree-item>` children with `value`, `label`, `icon`,
 * `disabled` and `expanded`. The component reads them as data and does not show them. The popup renders a real `<bk-tree>` with the
 * same rows (no copy of its code), so the keyboard and the look are those of `bk-tree`.
 *
 * ```html
 * <bk-select-tree name="category" label="Category">
 *   <bk-tree-item value="clothing" label="Clothing">
 *     <bk-tree-item value="shoes" label="Shoes"></bk-tree-item>
 *   </bk-tree-item>
 * </bk-select-tree>
 * ```
 *
 * - **Single**: any node can be the value, a branch too (a folder to move to). A click, Enter or
 *   Space on a node chooses it and closes the popup. The chevron opens a branch without choosing
 *   it.
 * - **`multiple`**: every row has a check box. Checking a branch checks all its enabled leaves. A
 *   branch with some leaves checked shows a dash (`aria-checked="mixed"`), as in `<bk-tree
 *   selection="multiple">`. The value is the list of the checked leaves (`values`, one form entry
 *   each). The box names a branch instead of its leaves when all of them are checked.
 *   The popup stays open.
 * - **`search`**: a text field above the tree filters the rows by label. The branches of a match
 *   are open, and the tree still shows the parents of a match. Arrow down moves the focus to the
 *   tree.
 * - **Keyboard**: Enter, Space and Alt + ↓ open the popup. The focus moves into it (the search
 *   field, else the tree, at the selected node). In the tree: ↑/↓ move. → opens a branch. ← closes
 *   it or goes to the parent (mirrored in right-to-left text). Home/End and typing a letter also
 *   move the focus. Escape closes the popup and returns the focus to the box. Tab closes the popup
 *   and moves the focus on.
 * - **Form**: form-associated like `<bk-select>`: `name`, `required`, reset, `<label for>`, disabled fieldsets,
 *   `input` and `change` events, `clearable`. The branches the user opened stay open while the field is in the document.
 *
 * The box is the shared text box of `<bk-input-text>`. The popup is the overlay surface around the tree
 * (the tree draws no surface itself). The `--bk-tree-*` tokens style the rows.
 *
 * i18n keys: `options` (name of the tree without a label), `selectRequired`, `listSearchLabel`,
 * `listSearchPlaceholder` and `listSearchNone` for `search`.
 *
 * @keyboard Enter, Space, Alt + ↓ - Open the popup and move into it.
 * @keyboard ↑, ↓, →, ←, Home, End - Move in the tree (see `<bk-tree>`).
 * @keyboard Enter, Space - Choose the node (`multiple`: check or uncheck it).
 * @keyboard Escape - Close the popup and return to the box.
 * @keyboard Tab - Close the popup and move the focus on.
 * @a11y The trigger is `role="combobox"` with `aria-haspopup="tree"`. Focus moves into the popup, which contains a WAI-ARIA tree view. Escape returns the focus to the trigger.
 * @tag bk-select-tree
 * @slot - `<bk-tree-item>` elements (read as data, not rendered).
 * @slot start - Leading content inside the box, for example a `<bk-icon>`.
 * @slot end - Trailing content inside the box, before the chevron.
 * @slot label-end - Content after the label in its row, for example a `<bk-popover-help>`.
 * @slot hint - Rich hint below the control, for example with inline `<code>`. Replaces the `hint` text. The control uses it as its description.
 * @csspart field - Wrapper of label, box and hint.
 * @csspart label - The `<label>`.
 * @csspart box - The bordered box.
 * @csspart trigger - The focusable element with role=combobox.
 * @csspart value - The text of the chosen node(s).
 * @csspart prefix - The `prefix` text.
 * @csspart suffix - The `suffix` text.
 * @csspart clear-button - The clear button of `clearable`.
 * @csspart chevron - The dropdown icon.
 * @csspart popup - The popup.
 * @csspart search - The search field of `search`.
 * @csspart tree - The `<bk-tree>` in the popup.
 * @csspart empty - The "No options found" text of `search`.
 * @csspart hint - Hint text under the box.
 * @csspart error - Error text.
 * @cssprop --bk-select-tree-chevron-color - Chevron colour (default --bk-text-muted).
 * @cssprop --bk-select-tree-popup-bg - Popup background (default --bk-layer-overlay-bg).
 * @cssprop --bk-select-tree-popup-border - Popup border colour (default --bk-layer-overlay-border).
 * @cssprop --bk-select-tree-popup-radius - Popup corner radius (default --bk-row-radius + the padding + the border: concentric with the rows).
 * @cssprop --bk-select-tree-popup-shadow - Popup shadow (default --bk-layer-overlay-shadow).
 * @cssprop --bk-select-tree-popup-padding - Space between popup edge and rows (default --bk-space-1).
 * @cssprop --bk-select-tree-popup-offset - Gap between box and popup, read on open (default --bk-space-1).
 * @cssprop --bk-select-tree-popup-max-height - Popup max height (default --bk-popup-height-sm, at most half the viewport).
 * @cssprop --bk-select-tree-search-gap - Space between the search field and the tree (default --bk-space-1).
 * @cssprop --bk-select-tree-empty-color - Colour of the empty text (default --bk-text-muted).
 * @cssprop --bk-tree-* - The tree tokens apply to the rows of the popup, see `<bk-tree>`.
 * @cssprop --bk-field-* - Shared field tokens, see `<bk-input-text>`.
 * @fires {Event} input - When the user chooses a node, checks or unchecks one, or clears the field.
 * @fires {Event} change - When the user chooses a node, checks or unchecks one, or clears the field.
 */
export class BkSelectTree extends ChoiceField {
  static properties = {
    ...ChoiceField.properties,
    search: { type: Boolean, reflect: true },
    query: { state: true },
  };

  /** A search field above the tree filters the rows by label. */
  declare search: boolean;
  private declare query: string;

  /** The data, read from the children. */
  private nodes: TreeNode[] = [];
  private flat: ListboxOption[] = [];
  /** The branches that are open (by value). They stay open when the popup closes. The search opens all matches. */
  private open = new Set<string>();

  constructor() {
    super();
    this.search = false;
    this.query = "";
  }

  get defaultValue() {
    return this.defaultValues[0] ?? "";
  }

  set defaultValue(v: string) {
    this.defaultValues = v ? [v] : [];
  }

  /** Every node as an option (label and value), in tree order. */
  get allOptions(): ListboxOption[] {
    return this.flat;
  }

  protected get rows(): ListboxOption[] {
    return [];
  }

  protected pickRow() {}

  /** The `selected` nodes of the markup: with `multiple` their leaves, else the first one. */
  protected initialSelection(): string[] {
    const nodes = readTree(lightDom(this));
    const chosen = [...this.querySelectorAll("bk-tree-item[selected]")].map((el) => el.getAttribute("value") ?? el.getAttribute("label") ?? "");
    if (!this.multiple) return chosen.slice(0, 1);
    const out = new Set<string>();
    walk(nodes, (n) => chosen.includes(n.value) && leavesOf(n).forEach((l) => out.add(l.value)));
    return [...out];
  }

  static styles = [...choiceFieldStyles("select-tree"), css`
    .box { position: relative; cursor: pointer; user-select: none; }
    .trigger { flex: 1; min-width: 0; align-self: stretch; display: flex; align-items: center; gap: inherit; outline: none; cursor: inherit; -webkit-tap-highlight-color: transparent; }
    .trigger::before { content: ""; position: absolute; inset: 0; border-radius: inherit; }
    .action, ::slotted([slot="end"]) { position: relative; }
    .affix { cursor: inherit; }
    .value { flex: 1; min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; font-size: var(--_bk-text-field-fs); display: flex; align-items: center; gap: var(--bk-space-inline); }
    .value-text { min-width: 0; overflow: hidden; text-overflow: ellipsis; }
    .placeholder { color: var(--bk-field-placeholder, var(--bk-text-faint)); }
    /* The children are data: they have a role of their own and must not count as content. */
    ::slotted(bk-tree-item) { display: none; }
    .search {
      display: block; box-sizing: border-box; inline-size: 100%; min-block-size: var(--bk-control-sm); margin-block-end: var(--bk-select-tree-search-gap, var(--bk-space-1));
      padding-inline: var(--bk-space-2); font: inherit; font-size: var(--bk-type-small); color: var(--bk-text);
      background: var(--bk-field-bg, var(--bk-surface)); border: var(--bk-border-width) solid var(--bk-field-border, var(--bk-line-strong)); border-radius: var(--bk-radius-sm);
    }
    .search:focus { outline: none; border-color: var(--bk-accent-solid); box-shadow: var(--bk-ring-focus); }
    .empty { padding: var(--bk-space-2) var(--bk-row-pad-inline); color: var(--bk-select-tree-empty-color, var(--bk-text-muted)); font-size: var(--bk-type-small); }
    @media (forced-colors: active) { .search:focus { outline: 2px solid Highlight; } }
  `];

  protected get control() {
    return this.renderRoot?.querySelector<HTMLElement>(".trigger") ?? null;
  }

  private get tree() {
    return this.renderRoot?.querySelector<BkTree>("bk-tree") ?? null;
  }

  connectedCallback() {
    super.connectedCallback();
    this.readNodes();
  }

  private readNodes() {
    this.nodes = readTree(lightDom(this));
    const flat: ListboxOption[] = [];
    walk(this.nodes, (n) => flat.push({ value: n.value, label: n.label, disabled: n.disabled, icon: n.icon }));
    this.flat = flat;
    walk(this.nodes, (n) => n.expanded && this.open.add(n.value));
  }

  protected willUpdate(changed: PropertyValues) {
    if (changed.has("childOptions")) this.readNodes();
    super.willUpdate(changed);
  }

  protected updated(changed: PropertyValues) {
    super.updated(changed);
    if (changed.has("expanded") && this.expanded) {
      // The popup is open: focus goes in, to the search field or the tree.
      const target = this.search ? this.renderRoot.querySelector<HTMLElement>(".search") : this.tree;
      target?.focus();
    }
  }

  /** Opens the popup. */
  showPicker() {
    if (this.isDisabled || this.expanded) return;
    // The branches above a chosen node are open, so it shows.
    const chosen = new Set(this.selection);
    walk(this.nodes, (n, parents) => chosen.has(n.value) && parents.forEach((p) => this.open.add(p.value)));
    this.query = "";
    this.expanded = true;
  }

  private closeToTrigger() {
    this.close();
    this.control?.focus();
  }

  /* ---------- value ---------- */

  /** The nodes the box names: a branch whose leaves are all chosen represents them. */
  private chosenLabels(): string[] {
    const chosen = new Set(this.selection);
    const out: string[] = [];
    const visit = (n: TreeNode) => {
      const leaves = leavesOf(n);
      if (n.children.length && leaves.length && leaves.every((l) => chosen.has(l.value))) out.push(n.label);
      else if (n.children.length) n.children.forEach(visit);
      else if (chosen.has(n.value)) out.push(n.label);
    };
    this.nodes.forEach(visit);
    // Values without a node (set from outside) stay visible by their value.
    const known = new Set(this.flat.map((o) => o.value));
    for (const v of this.selection) if (!known.has(v)) out.push(v);
    return out;
  }

  private onSelect(e: Event) {
    const { item } = (e as CustomEvent<TreeSelectDetail>).detail;
    if (!this.multiple) {
      // The tree must not mark the node itself: the field owns the value and renders it back.
      e.preventDefault();
      this.commit([item.value ?? item.label]);
      this.closeToTrigger();
      return;
    }
    // Multiple: the tree has set the check boxes; take over the leaves below the node it changed.
    const leaves = [item, ...item.querySelectorAll<BkTreeItem>("bk-tree-item")].filter((i) => !i.isBranch && !i.disabled);
    const values = leaves.map((i) => i.value ?? i.label);
    const on = leaves.length > 0 && leaves.every((i) => i.selected);
    const rest = this.selection.filter((v) => !values.includes(v));
    this.commit(on ? [...rest, ...values] : rest);
  }

  /** The user opened or closed a branch: remember it (the event does not bubble, so the capture phase receives it). */
  private onToggle = (e: Event) => {
    const item = e.target as BkTreeItem;
    if (!(item instanceof Element) || item.localName !== "bk-tree-item" || this.query) return;
    const key = item.value ?? item.label;
    if (item.expanded) this.open.add(key);
    else this.open.delete(key);
  };

  /* ---------- keyboard ---------- */

  private onKeydown(e: KeyboardEvent) {
    if (this.isDisabled) return;
    if (!this.expanded) {
      if (["ArrowDown", "Enter", " "].includes(e.key)) {
        e.preventDefault();
        this.showPicker();
      }
    }
  }

  private onPopupKeydown(e: KeyboardEvent) {
    if (e.key === "Escape") {
      if (e.defaultPrevented) return;
      e.preventDefault(); // a surrounding dialog sees `defaultPrevented` and stays open
      this.closeToTrigger();
      return;
    }
    const inSearch = (e.target as Element).classList?.contains("search");
    if (inSearch && e.key === "ArrowDown") {
      e.preventDefault();
      this.tree?.focus();
      return;
    }
    if (e.key === "Tab" && !(inSearch && !e.shiftKey) && !(!inSearch && e.shiftKey && this.search)) {
      // Leaving the tree: the popup closes and the Tab goes on from the box.
      this.close();
      this.control?.focus();
    }
  }

  /** Whether the popup was open when the pointer went down: the press light-dismisses it before the click. */
  private wasOpen: boolean | null = null;

  private onBoxClick() {
    const was = this.wasOpen ?? this.expanded;
    this.wasOpen = null;
    if (this.isDisabled) return;
    was ? this.closeToTrigger() : this.showPicker();
  }

  /* ---------- rendering ---------- */

  private visible(): { nodes: TreeNode[]; open: (n: TreeNode) => boolean } {
    const q = this.query.trim();
    if (!q) return { nodes: this.nodes, open: (n) => this.open.has(n.value) };
    const locale = this.i18n.locale;
    const filter = (nodes: TreeNode[], parentHit: boolean): TreeNode[] => nodes.flatMap((n) => {
      const hit = parentHit || matchesText(n.label, q, locale);
      const kids = filter(n.children, hit);
      return hit || kids.length ? [{ ...n, children: hit && !kids.length ? n.children : kids }] : [];
    });
    return { nodes: filter(this.nodes, false), open: () => true };
  }

  private renderNode(n: TreeNode, open: (n: TreeNode) => boolean): unknown {
    const branch = n.children.length > 0;
    const kids = n.children.map((c) => this.renderNode(c, open));
    // With check boxes the tree derives the state of a branch from its leaves.
    if (this.multiple && branch) {
      return html`<bk-tree-item .value=${n.value} .label=${n.label} .icon=${n.icon} ?disabled=${n.disabled} .expanded=${live(open(n))}>${kids}</bk-tree-item>`;
    }
    return html`<bk-tree-item .value=${n.value} .label=${n.label} .icon=${n.icon} ?disabled=${n.disabled}
        .expanded=${live(branch && open(n))} .selected=${live(this.selection.includes(n.value))}>${kids}</bk-tree-item>`;
  }

  private renderValue() {
    if (!this.selection.length) return html`<span class="placeholder">${this.placeholder ?? " "}</span>`;
    if (this.multiple) {
      const text = new Intl.ListFormat(this.i18n.locale, { type: "unit", style: "short" }).format(this.chosenLabels());
      return html`<span class="value-text">${text}</span>`;
    }
    const sel = this.flat.find((o) => o.value === this.value);
    return html`${sel?.icon ? html`<bk-icon class="lead" name=${sel.icon}></bk-icon>` : nothing}<span class="value-text">${sel?.label ?? this.value}</span>`;
  }

  render() {
    const invalid = this.showInvalid;
    const popupId = `${this.key}-popup`;
    const name = this.label ? undefined : this.forwardedName;
    const { nodes, open } = this.visible();
    const treeName = this.label || name || this.i18n.t("options");
    return html`<div class="field-root" @click=${(e: Event) => (e.target as Element).matches?.("label") && this.control?.focus()}
        @focusout=${(e: FocusEvent) => this.expanded && this.focusLeft(e) && this.close()}>
      ${this.renderField(html`<div class="${this.boxClass}${this.expanded ? " open" : ""}" part="box">
          <div class="trigger" part="trigger" id="control" role="combobox" tabindex=${this.isDisabled ? "-1" : "0"}
              aria-haspopup="tree" aria-expanded=${this.expanded ? "true" : "false"} aria-controls=${popupId}
              aria-labelledby=${ifDefined(this.label ? "label value" : undefined)} aria-label=${ifDefined(name)}
              aria-describedby=${ifDefined(this.descriptionIds())} aria-required=${this.required ? "true" : "false"}
              aria-invalid=${invalid ? "true" : "false"} aria-disabled=${this.isDisabled ? "true" : "false"}
              @pointerdown=${() => (this.wasOpen = this.expanded)} @click=${this.onBoxClick} @keydown=${this.onKeydown}>
            ${this.renderStart()}
            ${this.renderPrefix()}
            <span class="value" part="value" id="value">${this.renderValue()}</span>
            ${this.renderSuffix()}
          </div>
          ${this.renderClear()}
          ${this.renderEnd()}
          <bk-icon class="chevron" part="chevron" name="chevron-down"></bk-icon>
        </div>`)}
      <div popover="auto" part="popup" id=${popupId} @toggle=${this.onPopupToggle} @keydown=${this.onPopupKeydown}>
        ${this.search ? html`<input class="search" part="search" type="search" autocomplete="off" aria-label=${this.i18n.t("listSearchLabel")}
          placeholder=${this.i18n.t("listSearchPlaceholder")} .value=${live(this.query)} @input=${(e: Event) => (this.query = (e.target as HTMLInputElement).value)} />` : nothing}
        <bk-tree part="tree" selection=${this.multiple ? "multiple" : "single"} aria-label=${treeName}
            @select=${this.onSelect} @toggle=${{ handleEvent: this.onToggle, capture: true }}>
          ${repeat(nodes, (n) => n.value, (n) => this.renderNode(n, open))}
        </bk-tree>
        ${this.query && !nodes.length ? html`<div class="empty" part="empty" role="status">${this.i18n.t("listSearchNone")}</div>` : nothing}
      </div>
      <slot></slot>
    </div>`;
  }
}

define("bk-select-tree", BkSelectTree);

declare global {
  interface HTMLElementTagNameMap { "bk-select-tree": BkSelectTree; }
}
