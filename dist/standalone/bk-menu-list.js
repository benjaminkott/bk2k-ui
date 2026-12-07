import "./chunks/tokens-bv_cwaDR.js";
import "./chunks/if-defined-z_20pBRr.js";
import "./chunks/link-B4wBIz9J.js";
import "./chunks/anchor-CNX3nt2F.js";
import "./chunks/slots-CMcjrBqF.js";
import "./chunks/shortcuts-CYSs3Tkf.js";
import "./chunks/registry-BTiSxoP0.js";
import "./chunks/bk-icon-EHqYTWca.js";
import "./bk-kbd.js";
import "./chunks/own-text-mpZVnMyX.js";
import "./chunks/rolldown-runtime-BMBA7GOT.js";
import "./chunks/check-BkWcIJJJ.js";
import "./chunks/chevron-right-CxqvZ6TS.js";
import "./chunks/close-CcDDKPf9.js";
import "./chunks/description-DXoJ8atg.js";
import "./chunks/external-AspOV3Hn.js";
import "./chunks/label-cokyRPHN.js";
import "./chunks/menu-BTWBQt5u.js";
import { a as e, t, u as n } from "./chunks/lit-D8x-qXgH.js";
import { t as r } from "./chunks/define-Bn9pvQ8I.js";
import { n as i } from "./chunks/events-CslF_ewR.js";
import { c as a, l as o, t as s } from "./chunks/i18n-BcvrIcOe.js";
import { t as c } from "./chunks/styles-DasXxGNe.js";
import { t as l } from "./chunks/typeahead-CTUSPo-a.js";
import { BkMenuItem as u } from "./bk-menu-item.js";
import "./bk-menu-divider.js";
import "./bk-menu-label.js";
// dist/i18n/parts/load/components/bk-menu-list.js
o("en", "components/bk-menu-list", {
	menu: "Menu",
	remove: "Remove"
}), a("components/bk-menu-list", { de: () => import("./chunks/bk-menu-list-BuCoKUii.js") });
// dist/components/bk-menu-list.js
function d(e, t) {
	if (e instanceof u) {
		t.push(e);
		return;
	}
	let n = e.parentElement?.closest("bk-menu, bk-menu-list") ?? null;
	for (let r of e.querySelectorAll("bk-menu-item")) (r.parentElement?.closest("bk-menu, bk-menu-list") ?? null) === n && t.push(r);
}
var f = class extends t {
	static properties = {
		label: {},
		variant: {
			reflect: !0,
			useDefault: !0
		}
	};
	internals;
	i18n = new s(this);
	typeahead = new l();
	current = null;
	constructor() {
		super(), this.label = "", this.variant = "list", this.internals = this.attachInternals(), this.internals.role = "menu", this.internals.ariaOrientation = "vertical", this.addEventListener("keydown", (e) => this.handleKeydown(e)), this.addEventListener("click", (e) => this.onClick(e)), this.addEventListener("focusin", (e) => {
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
	static styles = [c, n`
    :host {
      display: grid; gap: var(--bk-menu-list-gap, var(--bk-row-spacing)); min-width: 0;
      --_bk-menu-row-pad: var(--bk-menu-row-pad, var(--bk-row-pad));
    }
    :host([variant="tiles"]) { grid-template-columns: repeat(var(--bk-menu-tile-columns, 4), max-content); justify-content: start; }
  `];
	get items() {
		let e = this.renderRoot?.querySelector("slot"), t = e ? e.assignedElements({ flatten: !0 }) : [...this.children], n = [];
		for (let e of t) d(e, n);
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
		this.syncTiles();
	}
	syncTiles() {
		let e = this.variant === "tiles";
		for (let t of this.items) t.tile = e;
	}
	firstUpdated() {
		this.syncTabStop();
	}
	itemFromEvent(e) {
		let t = e.composedPath().find((e) => e instanceof u);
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
		let r = this.itemFromEvent(e), i = r ? t.indexOf(r) : -1, a = (e) => t[e]?.focus();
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
			a(i < 0 ? 0 : Math.min(n - 1, Math.max(0, i + o)));
		} else switch (e.key) {
			case "ArrowDown":
				e.preventDefault(), a(i < 0 ? 0 : (i + 1) % n);
				break;
			case "ArrowUp":
				e.preventDefault(), a(i < 0 ? n - 1 : (i - 1 + n) % n);
				break;
			case "Home":
			case "PageUp":
				e.preventDefault(), a(0);
				break;
			case "End":
			case "PageDown":
				e.preventDefault(), a(n - 1);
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
			default: l.accepts(e) && (e.preventDefault(), this.jumpTo(e.key, t, i));
		}
	}
	jumpTo(e, t, n) {
		let r = this.typeahead.find(e, t.map((e) => e.text), n);
		r >= 0 && t[r].focus();
	}
	onClick(e) {
		let t = this.itemFromEvent(e);
		if (t && !t.disabled) {
			if (t.hasSubmenu) t.openSubmenu(e.detail === 0 ? "first" : "none");
			else {
				if (t.type === "checkbox") t.checked = !t.checked;
				else if (t.type === "radio") for (let e of this.items) e.type === "radio" && e.name === t.name && (e.checked = e === t);
				i(this, "select", {
					value: t.effectiveValue,
					item: t
				}, !0);
			}
		}
	}
	render() {
		return e`<slot @slotchange=${() => {
			this.syncTabStop(), this.syncTiles();
		}}></slot>`;
	}
};
r("bk-menu-list", f);
export { f as BkMenuList };
