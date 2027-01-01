import "./chunks/look-DOEVNJBy.js";
import "./chunks/rolldown-runtime-BMBA7GOT.js";
import "./chunks/common-CB91Ehn2.js";
import "./chunks/parts-Ck7O1K0a.js";
import "./chunks/icons-shared-CPoecUeC.js";
import { K as e, Q as t, U as n, Y as r, _ as i, c, ct as o, it as s, t as a } from "./chunks/base-BmP-RTiA.js";
import { _ as l } from "./chunks/state-C5jUTwtS.js";
import { t as u } from "./chunks/typeahead-CTUSPo-a.js";
import { BkMenuItem as d } from "./bk-menu-item.js";
import "./bk-menu-divider.js";
import "./bk-menu-label.js";
// dist/i18n/parts/en/components/bk-menu-list.js
c("en", "components/bk-menu-list", {
	menu: "Menu",
	remove: "Remove"
});
// dist/components/bk-menu-list.js
function f(e, t) {
	if (e instanceof d) {
		t.push(e);
		return;
	}
	let n = e.parentElement?.closest("bk-menu, bk-menu-list") ?? null;
	for (let r of e.querySelectorAll("bk-menu-item")) (r.parentElement?.closest("bk-menu, bk-menu-list") ?? null) === n && t.push(r);
}
var p = class extends r {
	static properties = {
		label: {},
		variant: {
			reflect: !0,
			useDefault: !0
		}
	};
	internals;
	i18n = new a(this);
	typeahead = new u();
	current = null;
	itemsObserver = t(() => this.requestUpdate());
	connectedCallback() {
		super.connectedCallback(), this.itemsObserver.observe(this, {
			childList: !0,
			subtree: !0,
			attributes: !0,
			attributeFilter: ["disabled", "hidden"]
		}), this.requestUpdate();
	}
	disconnectedCallback() {
		super.disconnectedCallback(), this.itemsObserver.disconnect();
	}
	constructor() {
		super(), this.label = "", this.variant = "list", this.internals = this.attachInternals(), this.internals.role = "menu", this.internals.ariaOrientation = "vertical", this.addEventListener("keydown", (e) => this.handleKeydown(e)), this.addEventListener("click", (e) => {
			this.clicked = this.itemFromEvent(e);
		}, { capture: !0 }), this.addEventListener("click", (e) => this.onClick(e)), this.addEventListener("focusin", (e) => {
			let t = this.itemFromEvent(e);
			t && this.setTabStop(t);
		}), this.addEventListener("remove", (e) => this.onRemove(e), !0);
	}
	onRemove(e) {
		let t = this.itemFromEvent(e);
		if (!t || !t.matches(":focus-within")) return;
		let n = this.enabledItems, r = n.indexOf(t);
		(n[r + 1] ?? n[r - 1])?.focus();
	}
	children$ = new n(this);
	static styles = [i, o`
    :host {
      display: grid; gap: var(--bk-menu-list-gap, var(--bk-row-spacing)); min-width: 0;
      --_bk-menu-row-pad: var(--bk-menu-row-pad, var(--bk-row-pad));
    }
    :host([variant="tiles"]) { grid-template-columns: repeat(var(--bk-menu-tile-columns, 4), max-content); justify-content: start; }
  `];
	get items() {
		let e = this.renderRoot?.querySelector("slot"), t = e ? e.assignedElements({ flatten: !0 }) : [...this.children], n = [];
		for (let e of t) f(e, n);
		return n;
	}
	get enabledItems() {
		return this.items.filter((e) => !e.disabled && !e.hidden);
	}
	focusItem(e, t) {
		let n = this.enabledItems, r = e === "first" ? n[0] : e === "last" ? n.at(-1) : n[e];
		return r?.focus(t), !!r;
	}
	willUpdate() {
		this.internals.ariaLabel = this.label || this.i18n.t("menu"), this.internals.ariaOrientation = this.variant === "tiles" ? null : "vertical";
	}
	updated() {
		this.syncTiles(), this.syncTabStop(), this.itemsObserver.disconnect(), this.itemsObserver.observe(this, {
			childList: !0,
			subtree: !0,
			attributes: !0,
			attributeFilter: ["disabled", "hidden"]
		});
		for (let e of this.items) this.itemsObserver.observe(e, {
			attributes: !0,
			attributeFilter: ["disabled", "hidden"]
		});
	}
	syncTiles() {
		let e = this.variant === "tiles";
		for (let t of this.items) t.tile = e;
	}
	firstUpdated() {
		this.syncTabStop();
	}
	itemFromEvent(e) {
		let t = e.composedPath().find((e) => e instanceof d);
		return t && this.items.includes(t) ? t : void 0;
	}
	setTabStop(e) {
		this.current = e;
		for (let t of this.items) t.tabStop = t === e;
	}
	syncTabStop() {
		let e = this.enabledItems;
		this.setTabStop(this.current && e.includes(this.current) ? this.current : e[0] ?? null);
	}
	handleKeydown(e) {
		if (e.defaultPrevented) return;
		let t = this.enabledItems, n = t.length;
		if (!n) return;
		let r = this.itemFromEvent(e), i = r ? t.indexOf(r) : -1, c = (e) => t[e]?.focus();
		if (this.variant === "tiles" && [
			"ArrowLeft",
			"ArrowRight",
			"ArrowUp",
			"ArrowDown"
		].includes(e.key)) {
			e.preventDefault();
			let t = Math.max(1, getComputedStyle(this).gridTemplateColumns.split(" ").length), r = getComputedStyle(this).direction === "rtl", o = {
				ArrowRight: r ? -1 : 1,
				ArrowLeft: r ? 1 : -1,
				ArrowDown: t,
				ArrowUp: -t
			}[e.key];
			c(i < 0 ? 0 : Math.min(n - 1, Math.max(0, i + o)));
		} else switch (e.key) {
			case "ArrowDown":
				e.preventDefault(), c(i < 0 ? 0 : (i + 1) % n);
				break;
			case "ArrowUp":
				e.preventDefault(), c(i < 0 ? n - 1 : (i - 1 + n) % n);
				break;
			case "Home":
			case "PageUp":
				e.preventDefault(), c(0);
				break;
			case "End":
			case "PageDown":
				e.preventDefault(), c(n - 1);
				break;
			case "Enter":
			case " ":
				if (e.key === " " && this.typeahead.active) {
					e.preventDefault(), this.jumpTo(" ", t, i);
					break;
				}
				if (!r || i < 0) return;
				e.preventDefault(), r.click();
				break;
			default: u.accepts(e) && (e.preventDefault(), this.jumpTo(e.key, t, i));
		}
	}
	jumpTo(e, t, n) {
		let r = this.typeahead.find(e, t.map((e) => e.text), n);
		r >= 0 && t[r].focus();
	}
	clicked;
	onClick(e) {
		let t = this.clicked;
		if (this.clicked = void 0, t && !t.disabled) {
			if (t.hasSubmenu) t.openSubmenu(e.detail === 0 ? "first" : "none");
			else {
				if (t.type === "checkbox") t.checked = !t.checked;
				else if (t.type === "radio") for (let e of this.items) e.type === "radio" && e.name === t.name && (e.checked = e === t);
				l(this, "select", {
					value: t.effectiveValue,
					item: t
				}, !0);
			}
		}
	}
	render() {
		return s`<slot @slotchange=${() => {
			this.children$.changed && this.requestUpdate();
		}}></slot>`;
	}
};
e("bk-menu-list", p);
export { p as BkMenuList };
