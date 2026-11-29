import { o as e, p as t, t as n, u as r } from "./chunks/define-DLAUWXzs.js";
import { n as i } from "./chunks/events-DQ4e9cPN.js";
import { t as a } from "./chunks/state-XYmTmnOw.js";
import { t as o } from "./chunks/styles-cWiQpthe.js";
import { t as s } from "./chunks/typeahead-CTUSPo-a.js";
import { t as c } from "./chunks/virtual-C2iVTozY.js";
import { BkTreeItem as l } from "./bk-tree-item.js";
import "./bk-skeleton.js";
// dist/components/bk-tree.js
var u = class extends e {
	static properties = {
		density: { reflect: !0 },
		selection: { reflect: !0 },
		loading: {
			type: Boolean,
			reflect: !0
		},
		persistKey: { attribute: "persist-key" }
	};
	active = null;
	typeahead = new s();
	observer = new MutationObserver(() => {
		this.restore(), this.syncItems(), this.syncFocus(), this.requestUpdate();
	});
	known = /* @__PURE__ */ new WeakSet();
	authored = /* @__PURE__ */ new WeakMap();
	restored = /* @__PURE__ */ new WeakSet();
	stored = new a(this, () => this.persistKey && `tree:${this.persistKey}`, { onChange: () => {
		this.restored = /* @__PURE__ */ new WeakSet(), this.restore();
	} });
	constructor() {
		super(), this.density = "default", this.selection = "single", this.loading = !1, new c(this, {
			sentinel: () => this.renderRoot?.querySelector(".sentinel") ?? null,
			loading: () => this.loading,
			count: () => this.items.length
		}), this.addEventListener("keydown", this.onKeydown), this.addEventListener("focusin", this.onFocusIn), this.addEventListener("toggle", this.onToggle, { capture: !0 });
	}
	connectedCallback() {
		super.connectedCallback(), this.hasAttribute("role") || this.setAttribute("role", "tree"), this.observer.observe(this, {
			childList: !0,
			subtree: !0,
			attributes: !0,
			attributeFilter: [
				"expanded",
				"selected",
				"current",
				"disabled",
				"has-children"
			]
		}), queueMicrotask(() => {
			this.restore(), this.syncItems(), this.syncFocus();
		});
	}
	disconnectedCallback() {
		super.disconnectedCallback(), this.observer.disconnect();
	}
	static styles = [o, t`
    :host { display: block; --_tree-row-pad: var(--bk-row-pad-default); }
    :host([density="compact"]) { --_tree-row-pad: var(--bk-row-pad-compact); }
    :host([density="comfortable"]) { --_tree-row-pad: var(--bk-row-pad-comfortable); }
    .loading-row {
      display: flex; align-items: center; min-block-size: var(--bk-tree-item-height, max(var(--bk-space-6), calc(var(--bk-icon-sm) + 2 * var(--_tree-row-pad))));
      padding-inline: var(--bk-tree-item-padding, var(--bk-row-pad-inline));
    }
    .loading-row bk-skeleton { flex: 1; --bk-skeleton-width: var(--bk-tree-loading-width, 60%); }
    /* It covers the last stretch of the tree: the tree loads more when that stretch comes into view. */
    .sentinel {
      block-size: var(--bk-tree-loadmore-distance, var(--bk-space-16)); margin-block-start: calc(-1 * var(--bk-tree-loadmore-distance, var(--bk-space-16)));
      pointer-events: none;
    }
  `];
	get items() {
		return [...this.querySelectorAll("bk-tree-item")].filter((e) => e instanceof l && e.closest("bk-tree") === this);
	}
	get visibleItems() {
		return this.items.filter((e) => {
			for (let t = e.parentItem; t; t = t.parentItem) if (!t.expanded) return !1;
			return !0;
		});
	}
	get selectedItem() {
		return this.items.find((e) => e.selected) ?? null;
	}
	get selectedItems() {
		return this.items.filter((e) => e.selected);
	}
	focus(e) {
		this.syncFocus(), this.active?.focus(e);
	}
	choose(e) {
		if (e.disabled) return !0;
		if (this.selection !== "multiple") {
			if (!i(this, "select", {
				item: e,
				items: [e]
			}, !0)) return !1;
			for (let t of this.items) t.selected = t === e;
			return !0;
		}
		let t = !(e.selected && !e.mixed), n = [e, ...e.querySelectorAll("bk-tree-item")].filter((t) => t instanceof l && (t === e || !t.disabled)), r = new Map(this.items.map((e) => [e, [e.selected, e.mixed]]));
		for (let e of n) e.selected = t;
		if (this.syncChecks(), !i(this, "select", {
			item: e,
			items: this.selectedItems
		}, !0)) {
			for (let [e, [t, n]] of r) e.selected = t, e.mixed = n;
			return !1;
		}
		return !0;
	}
	willUpdate(e) {
		super.willUpdate(e), e.has("selection") && this.syncItems();
	}
	syncItems() {
		let e = this.items, t = this.selection === "multiple", n = /* @__PURE__ */ new Map();
		for (let r of e) {
			let e = r.parentItem ?? this;
			n.has(e) || n.set(e, []), n.get(e).push(r), r.checkable !== t && (r.checkable = t), !t && r.mixed && (r.mixed = !1);
		}
		for (let e of n.values()) e.forEach((t, n) => t.setPlace(n + 1, e.length));
		if (t) {
			for (let t of e) {
				if (this.known.has(t)) continue;
				this.known.add(t);
				let e = t.parentItem;
				e?.selected && !e.mixed && !t.disabled && (t.selected = !0);
			}
			this.syncChecks();
		} else for (let t of e) this.known.add(t);
	}
	syncChecks() {
		let e = this.items;
		for (let t = e.length - 1; t >= 0; t--) {
			let n = e[t], r = n.childItems.filter((e) => !e.disabled);
			if (!r.length) {
				n.mixed &&= !1;
				continue;
			}
			let i = r.every((e) => e.selected && !e.mixed), a = r.some((e) => e.selected || e.mixed);
			n.selected !== i && (n.selected = i), n.mixed !== (!i && a) && (n.mixed = !i && a);
		}
	}
	restore() {
		if (!this.persistKey) return;
		let e = this.stored.value;
		for (let t of this.items) this.restored.has(t) || (this.restored.add(t), this.authored.has(t) || this.authored.set(t, t.expanded), t.expanded = e ? e.includes(t.persistId) : this.authored.get(t));
	}
	onToggle = (e) => {
		let t = e.target;
		this.persistKey && t instanceof l && t.closest("bk-tree") === this && this.stored.set(this.items.filter((e) => e.isBranch && e.expanded).map((e) => e.persistId));
	};
	syncFocus() {
		let e = this.visibleItems.filter((e) => !e.disabled);
		if (this.active && !e.includes(this.active)) {
			let t = this.active.parentItem;
			for (; t && !e.includes(t);) t = t.parentItem;
			this.active = t;
		}
		let t = e.find((e) => e.selected) ?? e.find((e) => e.current), n = this.active ?? t ?? e[0] ?? null;
		this.active = n;
		for (let e of this.items) {
			let t = e === n ? 0 : -1;
			e.tabIndex !== t && (e.tabIndex = t);
		}
	}
	move(e) {
		e && (this.active = e, this.syncFocus(), e.focus());
	}
	onFocusIn = (e) => {
		let t = e.target;
		t instanceof l && t.closest("bk-tree") === this && t !== this.active && (this.active = t, this.syncFocus());
	};
	onKeydown = (e) => {
		let t = e.target;
		if (!(t instanceof l) || t.closest("bk-tree") !== this) return;
		let n = this.visibleItems.filter((e) => !e.disabled || e === t), r = n.indexOf(t), i = this.matches(":dir(rtl)");
		switch (e.key === " " && this.typeahead.active ? "" : e.key === "ArrowRight" ? i ? "Left" : "Right" : e.key === "ArrowLeft" ? i ? "Right" : "Left" : e.key) {
			case "ArrowDown":
				this.move(n[r + 1]);
				break;
			case "ArrowUp":
				this.move(n[r - 1]);
				break;
			case "Home":
				this.move(n[0]);
				break;
			case "End":
				this.move(n[n.length - 1]);
				break;
			case "Right":
				if (!t.isBranch) break;
				t.expanded ? this.move(t.childItems.find((e) => !e.disabled)) : t.toggle(!0);
				break;
			case "Left":
				t.isBranch && t.expanded ? t.toggle(!1) : this.move(t.parentItem ?? void 0);
				break;
			case "Enter":
				t.disabled || t.activate();
				break;
			case " ":
				t.disabled || this.choose(t);
				break;
			case "*": {
				let e = t.parentItem?.childItems ?? this.items.filter((e) => !e.parentItem);
				for (let t of e) t.toggle(!0);
				break;
			}
			default: {
				if (!s.accepts(e)) return;
				let t = n.map((e) => e.label), i = this.typeahead.find(e.key, t, r, (e) => !n[e].disabled);
				i >= 0 && this.move(n[i]);
				break;
			}
		}
		e.preventDefault();
	};
	updated(e) {
		super.updated(e), e.has("loading") && (this.loading ? this.setAttribute("aria-busy", "true") : this.removeAttribute("aria-busy")), e.has("selection") && (this.selection === "multiple" ? this.setAttribute("aria-multiselectable", "true") : this.removeAttribute("aria-multiselectable"));
	}
	render() {
		return r`<slot></slot>
      ${this.loading ? r`<div class="loading-row" part="loading" aria-hidden="true"><bk-skeleton></bk-skeleton></div>` : ""}
      <div class="sentinel" aria-hidden="true"></div>`;
	}
};
n("bk-tree", u);
export { u as BkTree };
