import { css, html, nothing } from "lit";
import { ifDefined } from "lit/directives/if-defined.js";
import { live } from "lit/directives/live.js";
import { repeat } from "lit/directives/repeat.js";
import { ChoiceField, choiceFieldStyles } from "../internal/choice-field.js";
import { define } from "../internal/define.js";
import { matchesText } from "../internal/options.js";
import "./bk-icon.js";
import "./bk-tree.js";
import "./bk-tree-item.js";
import { lightDom } from "../internal/server.js";
import "../icons/set/chevron-down.js";
import "../icons/set/search.js";
import "#bk/i18n/parts/en/components/bk-select-tree.js";
import "#bk/i18n/parts/de/components/bk-select-tree.js";
import "#bk/i18n/parts/load/components/bk-select-tree.js";
function readTree(host) {
  const out = [];
  for (const el of host?.children ?? []) {
    if (el.localName !== "bk-tree-item")
      continue;
    const label = el.getAttribute("label") ?? el.label ?? "";
    out.push({
      value: el.getAttribute("value") ?? el.value ?? label,
      label,
      icon: el.getAttribute("icon") ?? void 0,
      disabled: el.hasAttribute("disabled"),
      expanded: el.hasAttribute("expanded"),
      children: readTree(el)
    });
  }
  return out;
}
const walk = (nodes, fn, parents = []) => {
  for (const n of nodes) {
    fn(n, parents);
    walk(n.children, fn, [...parents, n]);
  }
};
const leavesOf = (n) => n.children.length ? n.children.flatMap(leavesOf) : n.disabled ? [] : [n];
class BkSelectTree extends ChoiceField {
  static properties = {
    ...ChoiceField.properties,
    search: { type: Boolean, reflect: true },
    query: { state: true }
  };
  /** The data, read from the children. */
  nodes = [];
  flat = [];
  /** The branches that are open (by value). They stay open when the popup closes. The search opens all matches. */
  open = /* @__PURE__ */ new Set();
  constructor() {
    super();
    this.search = false;
    this.query = "";
  }
  get defaultValue() {
    return this.defaultValues[0] ?? "";
  }
  set defaultValue(v) {
    this.defaultValues = v ? [v] : [];
  }
  /** Every node as an option (label and value), in tree order. */
  get allOptions() {
    return this.flat;
  }
  get rows() {
    return [];
  }
  pickRow() {
  }
  /** The `selected` nodes of the markup: with `multiple` their leaves, else the first one. */
  initialSelection() {
    const nodes = readTree(lightDom(this));
    const chosen = [...this.querySelectorAll("bk-tree-item[selected]")].map((el) => el.getAttribute("value") ?? el.getAttribute("label") ?? "");
    if (!this.multiple)
      return chosen.slice(0, 1);
    const out = /* @__PURE__ */ new Set();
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
  get control() {
    return this.renderRoot?.querySelector(".trigger") ?? null;
  }
  get tree() {
    return this.renderRoot?.querySelector("bk-tree") ?? null;
  }
  connectedCallback() {
    super.connectedCallback();
    this.readNodes();
  }
  readNodes() {
    this.nodes = readTree(lightDom(this));
    const flat = [];
    walk(this.nodes, (n) => flat.push({ value: n.value, label: n.label, disabled: n.disabled, icon: n.icon }));
    this.flat = flat;
    walk(this.nodes, (n) => n.expanded && this.open.add(n.value));
  }
  willUpdate(changed) {
    if (changed.has("childOptions"))
      this.readNodes();
    super.willUpdate(changed);
  }
  updated(changed) {
    super.updated(changed);
    if (changed.has("expanded") && this.expanded) {
      const target = this.search ? this.renderRoot.querySelector(".search") : this.tree;
      target?.focus();
    }
  }
  /** Opens the popup. */
  showPicker() {
    if (this.isDisabled || this.expanded)
      return;
    const chosen = new Set(this.selection);
    walk(this.nodes, (n, parents) => chosen.has(n.value) && parents.forEach((p) => this.open.add(p.value)));
    this.query = "";
    this.expanded = true;
  }
  closeToTrigger() {
    this.close();
    this.control?.focus();
  }
  /* ---------- value ---------- */
  /** The nodes the box names: a branch whose leaves are all chosen represents them. */
  chosenLabels() {
    const chosen = new Set(this.selection);
    const out = [];
    const visit = (n) => {
      const leaves = leavesOf(n);
      if (n.children.length && leaves.length && leaves.every((l) => chosen.has(l.value)))
        out.push(n.label);
      else if (n.children.length)
        n.children.forEach(visit);
      else if (chosen.has(n.value))
        out.push(n.label);
    };
    this.nodes.forEach(visit);
    const known = new Set(this.flat.map((o) => o.value));
    for (const v of this.selection)
      if (!known.has(v))
        out.push(v);
    return out;
  }
  onSelect(e) {
    const { item } = e.detail;
    if (!this.multiple) {
      e.preventDefault();
      this.commit([item.value ?? item.label]);
      this.closeToTrigger();
      return;
    }
    const leaves = [item, ...item.querySelectorAll("bk-tree-item")].filter((i) => !i.isBranch && !i.disabled);
    const values = leaves.map((i) => i.value ?? i.label);
    const on = leaves.length > 0 && leaves.every((i) => i.selected);
    const rest = this.selection.filter((v) => !values.includes(v));
    this.commit(on ? [...rest, ...values] : rest);
  }
  /** The user opened or closed a branch: remember it (the event does not bubble, so the capture phase receives it). */
  onToggle = (e) => {
    const item = e.target;
    if (!(item instanceof Element) || item.localName !== "bk-tree-item" || this.query)
      return;
    const key = item.value ?? item.label;
    if (item.expanded)
      this.open.add(key);
    else
      this.open.delete(key);
  };
  /* ---------- keyboard ---------- */
  onKeydown(e) {
    if (this.isDisabled)
      return;
    if (!this.expanded) {
      if (["ArrowDown", "Enter", " "].includes(e.key)) {
        e.preventDefault();
        this.showPicker();
      }
    }
  }
  onPopupKeydown(e) {
    if (e.key === "Escape") {
      if (e.defaultPrevented)
        return;
      e.preventDefault();
      this.closeToTrigger();
      return;
    }
    const inSearch = e.target.classList?.contains("search");
    if (inSearch && e.key === "ArrowDown") {
      e.preventDefault();
      this.tree?.focus();
      return;
    }
    if (e.key === "Tab" && !(inSearch && !e.shiftKey) && !(!inSearch && e.shiftKey && this.search)) {
      this.close();
      this.control?.focus();
    }
  }
  /** Whether the popup was open when the pointer went down: the press light-dismisses it before the click. */
  wasOpen = null;
  onBoxClick() {
    const was = this.wasOpen ?? this.expanded;
    this.wasOpen = null;
    if (this.isDisabled)
      return;
    was ? this.closeToTrigger() : this.showPicker();
  }
  /* ---------- rendering ---------- */
  visible() {
    const q = this.query.trim();
    if (!q)
      return { nodes: this.nodes, open: (n) => this.open.has(n.value) };
    const locale = this.i18n.locale;
    const filter = (nodes, parentHit) => nodes.flatMap((n) => {
      const hit = parentHit || matchesText(n.label, q, locale);
      const kids = filter(n.children, hit);
      return hit || kids.length ? [{ ...n, children: hit && !kids.length ? n.children : kids }] : [];
    });
    return { nodes: filter(this.nodes, false), open: () => true };
  }
  renderNode(n, open) {
    const branch = n.children.length > 0;
    const kids = n.children.map((c) => this.renderNode(c, open));
    if (this.multiple && branch) {
      return html`<bk-tree-item .value=${n.value} .label=${n.label} .icon=${n.icon} ?disabled=${n.disabled} .expanded=${live(open(n))}>${kids}</bk-tree-item>`;
    }
    return html`<bk-tree-item .value=${n.value} .label=${n.label} .icon=${n.icon} ?disabled=${n.disabled}
        .expanded=${live(branch && open(n))} .selected=${live(this.selection.includes(n.value))}>${kids}</bk-tree-item>`;
  }
  renderValue() {
    if (!this.selection.length)
      return html`<span class="placeholder">${this.placeholder ?? " "}</span>`;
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
    const name = this.label ? void 0 : this.forwardedName;
    const { nodes, open } = this.visible();
    const treeName = this.label || name || this.i18n.t("options");
    return html`<div class="field-root" @click=${(e) => e.target.matches?.("label") && this.control?.focus()}
        @focusout=${(e) => this.expanded && this.focusLeft(e) && this.close()}>
      ${this.renderField(html`<div class="${this.boxClass}${this.expanded ? " open" : ""}" part="box">
          <div class="trigger" part="trigger" id="control" role="combobox" tabindex=${this.isDisabled ? "-1" : "0"}
              aria-haspopup="tree" aria-expanded=${this.expanded ? "true" : "false"} aria-controls=${popupId}
              aria-labelledby=${ifDefined(this.label ? "label value" : void 0)} aria-label=${ifDefined(name)}
              aria-describedby=${ifDefined(this.descriptionIds())} aria-required=${this.required ? "true" : "false"}
              aria-invalid=${invalid ? "true" : "false"} aria-disabled=${this.isDisabled ? "true" : "false"}
              @pointerdown=${() => this.wasOpen = this.expanded} @click=${this.onBoxClick} @keydown=${this.onKeydown}>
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
          placeholder=${this.i18n.t("listSearchPlaceholder")} .value=${live(this.query)} @input=${(e) => this.query = e.target.value} />` : nothing}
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
export {
  BkSelectTree
};
//# sourceMappingURL=bk-select-tree.js.map
