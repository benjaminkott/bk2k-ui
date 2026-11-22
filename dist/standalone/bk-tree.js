import { a as e, f as t, l as n, t as r } from "./chunks/define-DuHOzgPA.js";
import { n as i } from "./chunks/events-DQ4e9cPN.js";
import { t as a } from "./chunks/state-AHewhyNZ.js";
import { t as o } from "./chunks/styles-DGcyDZbc.js";
import { t as s } from "./chunks/typeahead-CTUSPo-a.js";
import { BkTreeItem as c } from "./bk-tree-item.js";
// dist/components/bk-tree.js
var l = class extends e {
	static properties = {
		density: { reflect: !0 },
		persistKey: { attribute: "persist-key" }
	};
	active = null;
	typeahead = new s();
	observer = new MutationObserver(() => {
		this.restore(), this.syncFocus();
	});
	authored = /* @__PURE__ */ new WeakMap();
	restored = /* @__PURE__ */ new WeakSet();
	stored = new a(this, () => this.persistKey && `tree:${this.persistKey}`, { onChange: () => {
		this.restored = /* @__PURE__ */ new WeakSet(), this.restore();
	} });
	constructor() {
		super(), this.density = "default", this.addEventListener("keydown", this.onKeydown), this.addEventListener("focusin", this.onFocusIn), this.addEventListener("toggle", this.onToggle, { capture: !0 });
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
				"disabled"
			]
		}), queueMicrotask(() => {
			this.restore(), this.syncFocus();
		});
	}
	disconnectedCallback() {
		super.disconnectedCallback(), this.observer.disconnect();
	}
	static styles = [o, t`
    :host { display: block; --_tree-row-pad: var(--bk-row-pad-default); }
    :host([density="compact"]) { --_tree-row-pad: var(--bk-row-pad-compact); }
    :host([density="comfortable"]) { --_tree-row-pad: var(--bk-row-pad-comfortable); }
  `];
	get items() {
		return [...this.querySelectorAll("bk-tree-item")].filter((e) => e instanceof c && e.closest("bk-tree") === this);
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
	focus(e) {
		this.syncFocus(), this.active?.focus(e);
	}
	choose(e) {
		if (e.disabled) return !0;
		if (!i(this, "select", { item: e }, !0)) return !1;
		for (let t of this.items) t.selected = t === e;
		return !0;
	}
	restore() {
		if (!this.persistKey) return;
		let e = this.stored.value;
		for (let t of this.items) this.restored.has(t) || (this.restored.add(t), this.authored.has(t) || this.authored.set(t, t.expanded), t.expanded = e ? e.includes(t.persistId) : this.authored.get(t));
	}
	onToggle = (e) => {
		let t = e.target;
		this.persistKey && t instanceof c && t.closest("bk-tree") === this && this.stored.set(this.items.filter((e) => e.isBranch && e.expanded).map((e) => e.persistId));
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
		t instanceof c && t.closest("bk-tree") === this && t !== this.active && (this.active = t, this.syncFocus());
	};
	onKeydown = (e) => {
		let t = e.target;
		if (!(t instanceof c) || t.closest("bk-tree") !== this) return;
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
	render() {
		return n`<slot></slot>`;
	}
};
r("bk-tree", l);
export { l as BkTree };
