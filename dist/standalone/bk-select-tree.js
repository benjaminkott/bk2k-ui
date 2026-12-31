import "./chunks/directive-CwRgozUW.js";
import "./chunks/directive-helpers-D1DWc3JQ.js";
import "./chunks/same-data-Cn9XjJGn.js";
import "./chunks/resolve-length-CwcuUiH_.js";
import "./chunks/tokens-B-dk20vn.js";
import "./chunks/anchor-D-2u6MTc.js";
import "./chunks/events-CslF_ewR.js";
import "./chunks/style-map-BYZZXTL2.js";
import "./chunks/styles-BzahBZEO.js";
import "./chunks/host-vars-DdccxEVF.js";
import "./chunks/slots-BPZzc_Aq.js";
import "./chunks/hue-BGQ_SqsS.js";
import "./chunks/registry-BWY8tU_Q.js";
import "./chunks/rolldown-runtime-BMBA7GOT.js";
import "./chunks/info-oLiVyFm8.js";
import "./chunks/warning-BcdURHAe.js";
import "./bk-status-dot.js";
import "./chunks/check-CGQetfNS.js";
import "./chunks/image-zgX7Vxhn.js";
import "./chunks/person-HLMahhIH.js";
import "./chunks/remove-DYF_4AwL.js";
import "./chunks/schedule-DXn2cRCi.js";
import "./bk-avatar.js";
import "./chunks/layout-C9YVmIWa.js";
import "./chunks/loading-DJ3qrupp.js";
import "./bk-skeleton.js";
import "./chunks/description-f66FNSjr.js";
import "./chunks/label-DmUQDmlB.js";
import "./chunks/sheet-CWfzZdsI.js";
import "./chunks/field-DvN_kc6t.js";
import "./chunks/form-control-6Z_JN_KC.js";
import "./chunks/close-Bk0WdZF6.js";
import "./chunks/text-field-CxZr2V37.js";
import "./chunks/scroll-hck0Kpe9.js";
import "./chunks/virtual-BfyoFUao.js";
import "./chunks/announcer-ChnNRclB.js";
import "./chunks/drag-DfZO4OpH.js";
import "./chunks/shortcuts-CDgliryp.js";
import "./chunks/state-C-udOcvX.js";
import "./chunks/typeahead-CTUSPo-a.js";
import "./chunks/link--LWXu_Hm.js";
import "./chunks/toggle-control-s5xu-GE_.js";
import "./bk-spinner.js";
import "./chunks/chevron-right-C5EFg70Y.js";
import { a as e, n as t, u as n } from "./chunks/lit-CE6ENMV5.js";
import { t as r } from "./chunks/if-defined-Jy3ojgpy.js";
import { t as i } from "./chunks/live-ISisUpQe.js";
import { t as a } from "./chunks/repeat-DbhVnEkP.js";
import { n as d, t as s } from "./chunks/choice-field-Ngj7hN0x.js";
import { o, t as l } from "./chunks/define-DGRS8iyw.js";
import "./chunks/options-wMAaBD6z.js";
import "./chunks/bk-icon-CJ2S_vwM.js";
import { r as u } from "./chunks/match-DS3rgT72.js";
import "./bk-tree.js";
import "./bk-tree-item.js";
import "./chunks/chevron-down-EqO1rUOU.js";
import "./chunks/search-JvoKTUkt.js";
import { c } from "./chunks/i18n-B_REup1t.js";
// dist/i18n/parts/en/components/bk-select-tree.js
c("en", "components/bk-select-tree", {
	listSearchLabel: "Search",
	listSearchNone: "No options found",
	listSearchPlaceholder: "Search",
	options: "Options"
});
// dist/components/bk-select-tree.js
function f(e) {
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
			children: f(n)
		});
	}
	return t;
}
var p = (e, t, n = []) => {
	for (let r of e) t(r, n), p(r.children, t, [...n, r]);
}, m = (e) => e.children.length ? e.children.flatMap(m) : e.disabled ? [] : [e], h = class extends s {
	static properties = {
		...s.properties,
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
		let e = f(o(this)), t = [...this.querySelectorAll("bk-tree-item[selected]")].map((e) => e.getAttribute("value") ?? e.getAttribute("label") ?? "");
		if (!this.multiple) return t.slice(0, 1);
		let n = /* @__PURE__ */ new Set();
		return p(e, (e) => t.includes(e.value) && m(e).forEach((e) => n.add(e.value))), [...n];
	}
	static styles = [...d("select-tree"), n`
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
		this.nodes = f(o(this));
		let e = [];
		p(this.nodes, (t) => e.push({
			value: t.value,
			label: t.label,
			disabled: t.disabled,
			icon: t.icon
		})), this.flat = e, p(this.nodes, (e) => e.expanded && this.open.add(e.value));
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
		p(this.nodes, (t, n) => e.has(t.value) && n.forEach((e) => this.open.add(e.value))), this.query = "", this.expanded = !0;
	}
	closeToTrigger() {
		this.close(), this.control?.focus();
	}
	chosenLabels() {
		let e = new Set(this.selection), t = [], n = (r) => {
			let i = m(r);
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
			if (e.defaultPrevented) return;
			e.preventDefault(), this.closeToTrigger();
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
			let a = i || u(r.label, e, t), d = n(r.children, a);
			return a || d.length ? [{
				...r,
				children: a && !d.length ? r.children : d
			}] : [];
		});
		return {
			nodes: n(this.nodes, !1),
			open: () => !0
		};
	}
	renderNode(t, n) {
		let r = t.children.length > 0, a = t.children.map((e) => this.renderNode(e, n));
		return this.multiple && r ? e`<bk-tree-item .value=${t.value} .label=${t.label} .icon=${t.icon} ?disabled=${t.disabled} .expanded=${i(n(t))}>${a}</bk-tree-item>` : e`<bk-tree-item .value=${t.value} .label=${t.label} .icon=${t.icon} ?disabled=${t.disabled}
        .expanded=${i(r && n(t))} .selected=${i(this.selection.includes(t.value))}>${a}</bk-tree-item>`;
	}
	renderValue() {
		if (!this.selection.length) return e`<span class="placeholder">${this.placeholder ?? " "}</span>`;
		if (this.multiple) {
			let t = new Intl.ListFormat(this.i18n.locale, {
				type: "unit",
				style: "short"
			}).format(this.chosenLabels());
			return e`<span class="value-text">${t}</span>`;
		}
		let n = this.flat.find((e) => e.value === this.value);
		return e`${n?.icon ? e`<bk-icon class="lead" name=${n.icon}></bk-icon>` : t}<span class="value-text">${n?.label ?? this.value}</span>`;
	}
	render() {
		let n = this.showInvalid, d = `${this.key}-popup`, s = this.label ? void 0 : this.forwardedName, { nodes: o, open: l } = this.visible(), u = this.label || s || this.i18n.t("options");
		return e`<div class="field-root" @click=${(e) => e.target.matches?.("label") && this.control?.focus()}
        @focusout=${(e) => this.expanded && this.focusLeft(e) && this.close()}>
      ${this.renderField(e`<div class="${this.boxClass}${this.expanded ? " open" : ""}" part="box">
          <div class="trigger" part="trigger" id="control" role="combobox" tabindex=${this.isDisabled ? "-1" : "0"}
              aria-haspopup="tree" aria-expanded=${this.expanded ? "true" : "false"} aria-controls=${d}
              aria-labelledby=${r(this.label ? "label value" : void 0)} aria-label=${r(s)}
              aria-describedby=${r(this.descriptionIds())} aria-required=${this.required ? "true" : "false"}
              aria-invalid=${n ? "true" : "false"} aria-disabled=${this.isDisabled ? "true" : "false"}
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
      <div popover="auto" part="popup" id=${d} @toggle=${this.onPopupToggle} @keydown=${this.onPopupKeydown}>
        ${this.search ? e`<input class="search" part="search" type="search" autocomplete="off" aria-label=${this.i18n.t("listSearchLabel")}
          placeholder=${this.i18n.t("listSearchPlaceholder")} .value=${i(this.query)} @input=${(e) => this.query = e.target.value} />` : t}
        <bk-tree part="tree" selection=${this.multiple ? "multiple" : "single"} aria-label=${u}
            @select=${this.onSelect} @toggle=${{
			handleEvent: this.onToggle,
			capture: !0
		}}>
          ${a(o, (e) => e.value, (e) => this.renderNode(e, l))}
        </bk-tree>
        ${this.query && !o.length ? e`<div class="empty" part="empty" role="status">${this.i18n.t("listSearchNone")}</div>` : t}
      </div>
      <slot></slot>
    </div>`;
	}
};
l("bk-select-tree", h);
export { h as BkSelectTree };
