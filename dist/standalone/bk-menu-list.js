import "./chunks/tokens-Chigt90c.js";
import "./chunks/if-defined-Jy3ojgpy.js";
import "./chunks/link--LWXu_Hm.js";
import "./chunks/anchor-C2IuVVOp.js";
import "./chunks/slots-BZFhndBA.js";
import "./chunks/shortcuts-CE-5UvY5.js";
import "./chunks/registry-BWY8tU_Q.js";
import "./chunks/bk-icon-oxJRSr-w.js";
import "./bk-kbd.js";
import "./chunks/own-text-mpZVnMyX.js";
import "./chunks/rolldown-runtime-BMBA7GOT.js";
import "./chunks/check-CGQetfNS.js";
import "./chunks/chevron-right-C5EFg70Y.js";
import "./chunks/close-Bk0WdZF6.js";
import "./chunks/description-f66FNSjr.js";
import "./chunks/external-Cdc4yXet.js";
import "./chunks/label-DmUQDmlB.js";
import "./chunks/menu-BZBIsRxP.js";
import { a as e, t, u as n } from "./chunks/lit-CE6ENMV5.js";
import { a, t as i } from "./chunks/define-BakTEp2d.js";
import { n as r } from "./chunks/events-CslF_ewR.js";
import { c, l, t as o } from "./chunks/i18n-D3y5_9G0.js";
import { t as s } from "./chunks/styles-X0gPQvC3.js";
import { t as u } from "./chunks/typeahead-CTUSPo-a.js";
import { BkMenuItem as d } from "./bk-menu-item.js";
import "./bk-menu-divider.js";
import "./bk-menu-label.js";
// dist/i18n/parts/load/components/bk-menu-list.js
l("en", "components/bk-menu-list", {
	menu: "Menu",
	remove: "Remove"
}), c("components/bk-menu-list", { de: () => import("./chunks/bk-menu-list-CUoKAd0E.js") });
// dist/components/bk-menu-list.js
function f(e, t) {
	if (e instanceof d) {
		t.push(e);
		return;
	}
	let n = e.parentElement?.closest("bk-menu, bk-menu-list") ?? null;
	for (let a of e.querySelectorAll("bk-menu-item")) (a.parentElement?.closest("bk-menu, bk-menu-list") ?? null) === n && t.push(a);
}
var p = class extends t {
	static properties = {
		label: {},
		variant: {
			reflect: !0,
			useDefault: !0
		}
	};
	internals;
	i18n = new o(this);
	typeahead = new u();
	current = null;
	itemsObserver = a(() => this.requestUpdate());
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
		super(), this.label = "", this.variant = "list", this.internals = this.attachInternals(), this.internals.role = "menu", this.internals.ariaOrientation = "vertical", this.addEventListener("keydown", (e) => this.handleKeydown(e)), this.addEventListener("click", (e) => this.onClick(e)), this.addEventListener("focusin", (e) => {
			let t = this.itemFromEvent(e);
			t && this.setTabStop(t);
		}), this.addEventListener("remove", (e) => this.onRemove(e), !0);
	}
	onRemove(e) {
		let t = this.itemFromEvent(e);
		if (!t || !t.matches(":focus-within")) return;
		let n = this.enabledItems, a = n.indexOf(t);
		(n[a + 1] ?? n[a - 1])?.focus();
	}
	static styles = [s, n`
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
		let n = this.enabledItems, a = e === "first" ? n[0] : e === "last" ? n.at(-1) : n[e];
		return a?.focus(t), !!a;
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
		let a = this.itemFromEvent(e), i = a ? t.indexOf(a) : -1, r = (e) => t[e]?.focus();
		if (this.variant === "tiles" && [
			"ArrowLeft",
			"ArrowRight",
			"ArrowUp",
			"ArrowDown"
		].includes(e.key)) {
			e.preventDefault();
			let t = Math.max(1, getComputedStyle(this).gridTemplateColumns.split(" ").length), a = getComputedStyle(this).direction === "rtl", c = {
				ArrowRight: a ? -1 : 1,
				ArrowLeft: a ? 1 : -1,
				ArrowDown: t,
				ArrowUp: -t
			}[e.key];
			r(i < 0 ? 0 : Math.min(n - 1, Math.max(0, i + c)));
		} else switch (e.key) {
			case "ArrowDown":
				e.preventDefault(), r(i < 0 ? 0 : (i + 1) % n);
				break;
			case "ArrowUp":
				e.preventDefault(), r(i < 0 ? n - 1 : (i - 1 + n) % n);
				break;
			case "Home":
			case "PageUp":
				e.preventDefault(), r(0);
				break;
			case "End":
			case "PageDown":
				e.preventDefault(), r(n - 1);
				break;
			case "Enter":
			case " ":
				if (e.key === " " && this.typeahead.active) {
					e.preventDefault(), this.jumpTo(" ", t, i);
					break;
				}
				if (!a || i < 0) return;
				e.preventDefault(), a.click();
				break;
			default: u.accepts(e) && (e.preventDefault(), this.jumpTo(e.key, t, i));
		}
	}
	jumpTo(e, t, n) {
		let a = this.typeahead.find(e, t.map((e) => e.text), n);
		a >= 0 && t[a].focus();
	}
	onClick(e) {
		let t = this.itemFromEvent(e);
		if (t && !t.disabled) {
			if (t.hasSubmenu) t.openSubmenu(e.detail === 0 ? "first" : "none");
			else {
				if (t.type === "checkbox") t.checked = !t.checked;
				else if (t.type === "radio") for (let e of this.items) e.type === "radio" && e.name === t.name && (e.checked = e === t);
				r(this, "select", {
					value: t.effectiveValue,
					item: t
				}, !0);
			}
		}
	}
	render() {
		return e`<slot @slotchange=${() => {
			this.syncTabStop(), this.syncTiles(), this.requestUpdate();
		}}></slot>`;
	}
};
i("bk-menu-list", p);
export { p as BkMenuList };
