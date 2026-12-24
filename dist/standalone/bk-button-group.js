import "./chunks/tokens-Chigt90c.js";
import "./chunks/slots-BZFhndBA.js";
import "./chunks/if-defined-Jy3ojgpy.js";
import "./chunks/link--LWXu_Hm.js";
import "./chunks/loading-Dq5VQUWD.js";
import "./chunks/anchor-C2IuVVOp.js";
import "./chunks/registry-BWY8tU_Q.js";
import "./chunks/bk-icon-oxJRSr-w.js";
import "./bk-spinner.js";
import "./chunks/resolve-length-3aSRGntl.js";
import "./chunks/shortcuts-CE-5UvY5.js";
import "./bk-kbd.js";
import "./bk-tooltip.js";
import "./chunks/submit-BjBGB8OW.js";
import "./chunks/rolldown-runtime-BMBA7GOT.js";
import "./chunks/label-DmUQDmlB.js";
import { a as e, u } from "./chunks/lit-CE6ENMV5.js";
import { a, t } from "./chunks/define-BakTEp2d.js";
import { c, f as n, l, r } from "./chunks/i18n-D3y5_9G0.js";
import { t as i } from "./chunks/events-CslF_ewR.js";
import { t as o } from "./chunks/form-control-C7OO2BV_.js";
import { t as s } from "./chunks/styles-X0gPQvC3.js";
import "./bk-button.js";
// dist/i18n/parts/load/components/bk-button-group.js
l("en", "components/bk-button-group", { selectOption: "Select one of these options." }), c("components/bk-button-group", { de: () => import("./chunks/bk-button-group-DwFRjohm.js") });
// dist/components/bk-button-group.js
var d = class extends o {
	static properties = {
		...o.properties,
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
	observer = a(() => this.requestUpdate());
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
	static styles = [s, u`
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
		let u = new FormData();
		for (let a of e) u.append(this.name, a);
		return u;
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
			let u = JSON.parse(e);
			Array.isArray(u) && (this.value = String(u[0] ?? ""), this.values = u.map(String));
		} catch {}
	}
	computeValidity() {
		return this.required && this.toggling && !this.pressedValues.length ? {
			flags: { valueMissing: !0 },
			message: n(r(this), "selectOption")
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
		let u = this.toggles;
		if (!this.toggling) {
			for (let e of u) e.removeAttribute("tabindex");
			return;
		}
		let a = this.pressedValues, t = this.isDisabled;
		for (let e of u) e.pressed = a.includes(this.valueOf(e)), t && !e.disabled ? (e.disabled = !0, this.disabledByGroup.add(e)) : !t && this.disabledByGroup.has(e) && (e.disabled = !1, this.disabledByGroup.delete(e));
		let c = u.filter((e) => !e.disabled), n = c.find((e) => e.pressed) ?? c[0];
		for (let e of u) e.tabIndex = e === n ? 0 : -1;
	}
	buttonFrom(e) {
		return this.toggles.find((u) => e.composedPath().includes(u));
	}
	onClick = (e) => {
		if (!this.toggling || this.isDisabled) return;
		let u = this.buttonFrom(e);
		if (!u || u.inactive) return;
		let a = this.valueOf(u);
		if (this.selection === "single") {
			if (this.value === a) return;
			this.value = a, this.values = [a];
		} else this.values = this.values.includes(a) ? this.values.filter((e) => e !== a) : [...this.values, a], this.value = this.values[0] ?? "";
		i(this, "input"), i(this, "change");
	};
	onKeydown = (e) => {
		if (!this.toggling || e.defaultPrevented) return;
		let u = this.buttonFrom(e);
		if (!u) return;
		let a = this.orientation === "vertical", t = this.matches(":dir(rtl)"), c = a ? "ArrowUp" : t ? "ArrowRight" : "ArrowLeft", n = a ? "ArrowDown" : t ? "ArrowLeft" : "ArrowRight", l = this.toggles.filter((e) => !e.disabled), r = l.indexOf(u), i;
		switch (e.key) {
			case c:
				i = l[(r - 1 + l.length) % l.length];
				break;
			case n:
				i = l[(r + 1) % l.length];
				break;
			case "Home":
				i = l[0];
				break;
			case "End":
				i = l.at(-1);
				break;
			default: return;
		}
		if (e.preventDefault(), i) {
			for (let e of this.toggles) e.tabIndex = e === i ? 0 : -1;
			i.focus();
		}
	};
	render() {
		return e`<div class="group" part="group" role="group"><slot @slotchange=${() => this.requestUpdate()}></slot></div>`;
	}
};
t("bk-button-group", d);
export { d as BkButtonGroup };
