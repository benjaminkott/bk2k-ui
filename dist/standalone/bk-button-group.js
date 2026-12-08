import "./chunks/tokens-oFJsUuMP.js";
import "./chunks/slots-DualW99_.js";
import "./chunks/if-defined-z_20pBRr.js";
import "./chunks/link-B4wBIz9J.js";
import "./chunks/loading-B37QBUkv.js";
import "./chunks/anchor-CNX3nt2F.js";
import "./chunks/registry-BTiSxoP0.js";
import "./chunks/bk-icon-zb0NIjWy.js";
import "./bk-spinner.js";
import "./chunks/resolve-length-CoBb_GtV.js";
import "./chunks/shortcuts-D7-yA44n.js";
import "./bk-kbd.js";
import "./bk-tooltip.js";
import "./chunks/submit-BjBGB8OW.js";
import "./chunks/rolldown-runtime-BMBA7GOT.js";
import "./chunks/label-cokyRPHN.js";
import { a as e, u as t } from "./chunks/lit-D8x-qXgH.js";
import { a as n, t as r } from "./chunks/define-CbD8c8_C.js";
import { c as i, f as a, l as o, r as s } from "./chunks/i18n-C25ICsGB.js";
import { t as c } from "./chunks/events-CslF_ewR.js";
import { t as l } from "./chunks/form-control-BDxAaLxz.js";
import { t as u } from "./chunks/styles-R5Ao6OjN.js";
import "./bk-button.js";
// dist/i18n/parts/load/components/bk-button-group.js
o("en", "components/bk-button-group", { selectOption: "Select one of these options." }), i("components/bk-button-group", { de: () => import("./chunks/bk-button-group-yXJbmJay.js") });
// dist/components/bk-button-group.js
var d = class extends l {
	static properties = {
		...l.properties,
		label: {},
		orientation: {
			reflect: !0,
			useDefault: !0
		},
		selection: {
			reflect: !0,
			useDefault: !0
		},
		value: {},
		values: { attribute: !1 }
	};
	defaults;
	disabledByGroup = /* @__PURE__ */ new Set();
	observer = n(() => this.requestUpdate());
	constructor() {
		super(), this.orientation = "horizontal", this.selection = "none", this.value = "", this.values = [], this.addEventListener("click", this.onClick), this.addEventListener("keydown", this.onKeydown);
	}
	connectedCallback() {
		super.connectedCallback(), this.observer.observe(this, {
			childList: !0,
			subtree: !0,
			attributes: !0,
			attributeFilter: [
				"value",
				"disabled",
				"pressed",
				"hidden"
			]
		});
	}
	disconnectedCallback() {
		super.disconnectedCallback(), this.observer.disconnect();
	}
	static styles = [u, t`
    :host {
      display: inline-flex; vertical-align: middle; max-width: 100%;
      --_bk-button-group-r: var(--bk-button-group-radius, var(--bk-button-radius, var(--bk-radius-control, var(--bk-radius-md))));
      --_bk-button-group-overlap: var(--bk-button-group-overlap, var(--bk-border-width));
    }
    :host([hidden]) { display: none; }
    .group { display: inline-flex; max-width: 100%; }
    :host([orientation="vertical"]) .group { flex-direction: column; }
    /* Corners: a button takes its radius from the variable, which carries all four corners. */
    ::slotted(*) { --_bk-button-group-radius: 0; position: relative; display: inline-flex; }
    ::slotted(:first-child) { --_bk-button-group-radius: var(--_bk-button-group-r) 0 0 var(--_bk-button-group-r); }
    ::slotted(:last-child) { --_bk-button-group-radius: 0 var(--_bk-button-group-r) var(--_bk-button-group-r) 0; }
    ::slotted(:only-child) { --_bk-button-group-radius: var(--_bk-button-group-r); }
    :host(:dir(rtl)) ::slotted(:first-child) { --_bk-button-group-radius: 0 var(--_bk-button-group-r) var(--_bk-button-group-r) 0; }
    :host(:dir(rtl)) ::slotted(:last-child) { --_bk-button-group-radius: var(--_bk-button-group-r) 0 0 var(--_bk-button-group-r); }
    :host([orientation="vertical"]) ::slotted(:first-child) { --_bk-button-group-radius: var(--_bk-button-group-r) var(--_bk-button-group-r) 0 0; }
    :host([orientation="vertical"]) ::slotted(:last-child) { --_bk-button-group-radius: 0 0 var(--_bk-button-group-r) var(--_bk-button-group-r); }
    :host([orientation="vertical"]) ::slotted(:only-child) { --_bk-button-group-radius: var(--_bk-button-group-r); }
    /* Neighbours share one border. */
    ::slotted(:not(:first-child)) { margin-inline-start: calc(-1 * var(--_bk-button-group-overlap)); }
    :host([orientation="vertical"]) ::slotted(:not(:first-child)) { margin-inline-start: 0; margin-block-start: calc(-1 * var(--_bk-button-group-overlap)); }
    /* The border of the hovered, focused or pressed button lies over its neighbours. */
    ::slotted(:hover), ::slotted(:focus-within), ::slotted([pressed]:not([pressed="false"])) { z-index: 1; }
    :host([disabled]) .group { opacity: var(--bk-disabled-opacity); }
  `];
	get control() {
		return this.renderRoot?.querySelector(".group") ?? null;
	}
	get toggles() {
		return [...this.children].filter((e) => e.localName === "bk-button" && !e.href);
	}
	get toggling() {
		return this.selection === "single" || this.selection === "multiple";
	}
	valueOf(e) {
		return e.value || e.getAttribute("value") || e.textContent?.replace(/\s+/g, " ").trim() || e.label || "";
	}
	get pressedValues() {
		return this.selection === "single" ? this.value ? [this.value] : [] : this.selection === "multiple" ? this.values : [];
	}
	formValue() {
		let e = this.pressedValues;
		if (!this.name || !e.length) return null;
		let t = new FormData();
		for (let n of e) t.append(this.name, n);
		return t;
	}
	formState(e) {
		return e instanceof FormData ? JSON.stringify(this.pressedValues) : void 0;
	}
	resetValue() {
		let e = this.defaults ?? [];
		this.value = e[0] ?? "", this.values = [...e];
	}
	restoreValue(e) {
		try {
			let t = JSON.parse(e);
			Array.isArray(t) && (this.value = String(t[0] ?? ""), this.values = t.map(String));
		} catch {}
	}
	computeValidity() {
		return this.required && this.toggling && !this.pressedValues.length ? {
			flags: { valueMissing: !0 },
			message: a(s(this), "selectOption")
		} : {
			flags: {},
			message: ""
		};
	}
	willUpdate(e) {
		if (super.willUpdate(e), this.toggling) {
			if (this.defaults === void 0) {
				let e = this.toggles.filter((e) => e.pressed).map((e) => this.valueOf(e));
				this.selection === "single" && this.value ? this.values = [this.value] : this.selection === "multiple" && this.values.length ? this.value = this.values[0] : e.length && (this.values = this.selection === "single" ? e.slice(0, 1) : e, this.value = e[0]), this.defaults = [...this.pressedValues];
			} else e.has("value") && this.selection === "single" ? this.values = this.value ? [this.value] : [] : e.has("values") && this.selection === "multiple" && (this.value = this.values[0] ?? "");
		}
	}
	updated(e) {
		super.updated(e), this.syncButtons();
	}
	syncButtons() {
		let e = this.control;
		e && (this.label ? e.setAttribute("aria-label", this.label) : e.removeAttribute("aria-label"));
		let t = this.toggles;
		if (!this.toggling) {
			for (let e of t) e.removeAttribute("tabindex");
			return;
		}
		let n = this.pressedValues, r = this.isDisabled;
		for (let e of t) e.pressed = n.includes(this.valueOf(e)), r && !e.disabled ? (e.disabled = !0, this.disabledByGroup.add(e)) : !r && this.disabledByGroup.has(e) && (e.disabled = !1, this.disabledByGroup.delete(e));
		let i = t.filter((e) => !e.disabled), a = i.find((e) => e.pressed) ?? i[0];
		for (let e of t) e.tabIndex = e === a ? 0 : -1;
	}
	buttonFrom(e) {
		return this.toggles.find((t) => e.composedPath().includes(t));
	}
	onClick = (e) => {
		if (!this.toggling || this.isDisabled) return;
		let t = this.buttonFrom(e);
		if (!t || t.inactive) return;
		let n = this.valueOf(t);
		if (this.selection === "single") {
			if (this.value === n) return;
			this.value = n, this.values = [n];
		} else this.values = this.values.includes(n) ? this.values.filter((e) => e !== n) : [...this.values, n], this.value = this.values[0] ?? "";
		c(this, "input"), c(this, "change");
	};
	onKeydown = (e) => {
		if (!this.toggling || e.defaultPrevented) return;
		let t = this.buttonFrom(e);
		if (!t) return;
		let n = this.orientation === "vertical", r = this.matches(":dir(rtl)"), i = n ? "ArrowUp" : r ? "ArrowRight" : "ArrowLeft", a = n ? "ArrowDown" : r ? "ArrowLeft" : "ArrowRight", o = this.toggles.filter((e) => !e.disabled), s = o.indexOf(t), c;
		switch (e.key) {
			case i:
				c = o[(s - 1 + o.length) % o.length];
				break;
			case a:
				c = o[(s + 1) % o.length];
				break;
			case "Home":
				c = o[0];
				break;
			case "End":
				c = o.at(-1);
				break;
			default: return;
		}
		if (e.preventDefault(), c) {
			for (let e of this.toggles) e.tabIndex = e === c ? 0 : -1;
			c.focus();
		}
	};
	render() {
		return e`<div class="group" part="group" role="group"><slot @slotchange=${() => this.requestUpdate()}></slot></div>`;
	}
};
r("bk-button-group", d);
export { d as BkButtonGroup };
