import { g as e, n as t, p as n, t as r, u as i } from "./chunks/define-ck1XlDEh.js";
import { t as a } from "./chunks/if-defined-C6fyPKcp.js";
import { t as o } from "./chunks/live-BhcJcWFg.js";
import { t as s } from "./chunks/repeat-JK2VdsKc.js";
import { n as c, t as l } from "./chunks/choice-field-B12IdzSn.js";
import { r as u } from "./chunks/options-CgplMZ7X.js";
import "./chunks/bk-icon-BY8i2KiX.js";
import "./bk-tree.js";
import "./bk-tree-item.js";
// dist/components/bk-select-tree.js
function d(e) {
	let t = [];
	for (let n of e?.children ?? []) {
		if (n.localName !== "bk-tree-item") continue;
		let e = n.getAttribute("label") ?? n.label ?? "";
		t.push({
			value: n.getAttribute("value") ?? n.value ?? e,
			label: e,
			icon: n.getAttribute("icon") ?? void 0,
			disabled: n.hasAttribute("disabled"),
			expanded: n.hasAttribute("expanded"),
			children: d(n)
		});
	}
	return t;
}
var f = (e, t, n = []) => {
	for (let r of e) t(r, n), f(r.children, t, [...n, r]);
}, p = (e) => e.children.length ? e.children.flatMap(p) : e.disabled ? [] : [e], m = class extends l {
	static properties = {
		...l.properties,
		search: {
			type: Boolean,
			reflect: !0
		},
		query: { state: !0 }
	};
	nodes = [];
	flat = [];
	open = /* @__PURE__ */ new Set();
	constructor() {
		super(), this.search = !1, this.query = "";
	}
	get defaultValue() {
		return this.defaultValues[0] ?? "";
	}
	set defaultValue(e) {
		this.defaultValues = e ? [e] : [];
	}
	get allOptions() {
		return this.flat;
	}
	get rows() {
		return [];
	}
	pickRow() {}
	initialSelection() {
		let e = d(t(this)), n = [...this.querySelectorAll("bk-tree-item[selected]")].map((e) => e.getAttribute("value") ?? e.getAttribute("label") ?? "");
		if (!this.multiple) return n.slice(0, 1);
		let r = /* @__PURE__ */ new Set();
		return f(e, (e) => n.includes(e.value) && p(e).forEach((e) => r.add(e.value))), [...r];
	}
	static styles = [...c("select-tree"), e`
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
		super.connectedCallback(), this.readNodes();
	}
	readNodes() {
		this.nodes = d(t(this));
		let e = [];
		f(this.nodes, (t) => e.push({
			value: t.value,
			label: t.label,
			disabled: t.disabled,
			icon: t.icon
		})), this.flat = e, f(this.nodes, (e) => e.expanded && this.open.add(e.value));
	}
	willUpdate(e) {
		e.has("childOptions") && this.readNodes(), super.willUpdate(e);
	}
	updated(e) {
		super.updated(e), e.has("expanded") && this.expanded && (this.search ? this.renderRoot.querySelector(".search") : this.tree)?.focus();
	}
	showPicker() {
		if (this.isDisabled || this.expanded) return;
		let e = new Set(this.selection);
		f(this.nodes, (t, n) => e.has(t.value) && n.forEach((e) => this.open.add(e.value))), this.query = "", this.expanded = !0;
	}
	closeToTrigger() {
		this.close(), this.control?.focus();
	}
	chosenLabels() {
		let e = new Set(this.selection), t = [], n = (r) => {
			let i = p(r);
			r.children.length && i.length && i.every((t) => e.has(t.value)) ? t.push(r.label) : r.children.length ? r.children.forEach(n) : e.has(r.value) && t.push(r.label);
		};
		this.nodes.forEach(n);
		let r = new Set(this.flat.map((e) => e.value));
		for (let e of this.selection) r.has(e) || t.push(e);
		return t;
	}
	onSelect(e) {
		let { item: t } = e.detail;
		if (!this.multiple) {
			e.preventDefault(), this.commit([t.value ?? t.label]), this.closeToTrigger();
			return;
		}
		let n = [t, ...t.querySelectorAll("bk-tree-item")].filter((e) => !e.isBranch && !e.disabled), r = n.map((e) => e.value ?? e.label), i = n.length > 0 && n.every((e) => e.selected), a = this.selection.filter((e) => !r.includes(e));
		this.commit(i ? [...a, ...r] : a);
	}
	onToggle = (e) => {
		let t = e.target;
		if (!(t instanceof Element) || t.localName !== "bk-tree-item" || this.query) return;
		let n = t.value ?? t.label;
		t.expanded ? this.open.add(n) : this.open.delete(n);
	};
	onKeydown(e) {
		this.isDisabled || this.expanded || [
			"ArrowDown",
			"Enter",
			" "
		].includes(e.key) && (e.preventDefault(), this.showPicker());
	}
	onPopupKeydown(e) {
		if (e.key === "Escape") {
			e.preventDefault(), e.stopPropagation(), this.closeToTrigger();
			return;
		}
		let t = e.target.classList?.contains("search");
		t && e.key === "ArrowDown" ? (e.preventDefault(), this.tree?.focus()) : e.key !== "Tab" || t && !e.shiftKey || !t && e.shiftKey && this.search || (this.close(), this.control?.focus());
	}
	wasOpen = null;
	onBoxClick() {
		let e = this.wasOpen ?? this.expanded;
		this.wasOpen = null, this.isDisabled || (e ? this.closeToTrigger() : this.showPicker());
	}
	visible() {
		let e = this.query.trim();
		if (!e) return {
			nodes: this.nodes,
			open: (e) => this.open.has(e.value)
		};
		let t = this.i18n.locale, n = (r, i) => r.flatMap((r) => {
			let a = i || u(r.label, e, t), o = n(r.children, a);
			return a || o.length ? [{
				...r,
				children: a && !o.length ? r.children : o
			}] : [];
		});
		return {
			nodes: n(this.nodes, !1),
			open: () => !0
		};
	}
	renderNode(e, t) {
		let r = e.children.length > 0, i = e.children.map((e) => this.renderNode(e, t));
		return this.multiple && r ? n`<bk-tree-item .value=${e.value} .label=${e.label} .icon=${e.icon} ?disabled=${e.disabled} .expanded=${o(t(e))}>${i}</bk-tree-item>` : n`<bk-tree-item .value=${e.value} .label=${e.label} .icon=${e.icon} ?disabled=${e.disabled}
        .expanded=${o(r && t(e))} .selected=${o(this.selection.includes(e.value))}>${i}</bk-tree-item>`;
	}
	renderValue() {
		if (!this.selection.length) return n`<span class="placeholder">${this.placeholder ?? " "}</span>`;
		if (this.multiple) {
			let e = new Intl.ListFormat(this.i18n.locale, {
				type: "unit",
				style: "short"
			}).format(this.chosenLabels());
			return n`<span class="value-text">${e}</span>`;
		}
		let e = this.flat.find((e) => e.value === this.value);
		return n`${e?.icon ? n`<bk-icon class="lead" name=${e.icon}></bk-icon>` : i}<span class="value-text">${e?.label ?? this.value}</span>`;
	}
	render() {
		let e = this.showInvalid, t = `${this.key}-popup`, r = this.label ? void 0 : this.forwardedName, { nodes: c, open: l } = this.visible(), u = this.label || r || this.i18n.t("options");
		return n`<div @click=${(e) => e.target.matches?.("label") && this.control?.focus()}
        @focusout=${(e) => this.expanded && this.focusLeft(e) && this.close()}>
      ${this.renderField(n`<div class="${this.boxClass}${this.expanded ? " open" : ""}" part="box">
          <div class="trigger" part="trigger" id="control" role="combobox" tabindex=${this.isDisabled ? "-1" : "0"}
              aria-haspopup="tree" aria-expanded=${this.expanded ? "true" : "false"} aria-controls=${t}
              aria-labelledby=${a(this.label ? "label value" : void 0)} aria-label=${a(r)}
              aria-describedby=${a(this.descriptionIds())} aria-required=${this.required ? "true" : "false"}
              aria-invalid=${e ? "true" : "false"} aria-disabled=${this.isDisabled ? "true" : "false"}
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
      <div popover="auto" part="popup" id=${t} @toggle=${this.onPopupToggle} @keydown=${this.onPopupKeydown}>
        ${this.search ? n`<input class="search" part="search" type="search" autocomplete="off" aria-label=${this.i18n.t("listSearchLabel")}
          placeholder=${this.i18n.t("listSearchPlaceholder")} .value=${o(this.query)} @input=${(e) => this.query = e.target.value} />` : i}
        <bk-tree part="tree" selection=${this.multiple ? "multiple" : "single"} aria-label=${u}
            @select=${this.onSelect} @toggle=${{
			handleEvent: this.onToggle,
			capture: !0
		}}>
          ${s(c, (e) => e.value, (e) => this.renderNode(e, l))}
        </bk-tree>
        ${this.query && !c.length ? n`<div class="empty" part="empty" role="status">${this.i18n.t("listSearchNone")}</div>` : i}
      </div>
      <slot></slot>
    </div>`;
	}
};
r("bk-select-tree", m);
export { m as BkSelectTree };
