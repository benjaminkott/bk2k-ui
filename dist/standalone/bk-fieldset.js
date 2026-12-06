import { a as e, n as t, t as n, u as r } from "./chunks/lit-D8x-qXgH.js";
import { a as i, t as a } from "./chunks/define-BITyXiYW.js";
import { t as o } from "./chunks/i18n-DFfGgd3d.js";
import { r as s } from "./chunks/field-DkBkSgJI.js";
import { t as c } from "./chunks/slots-BHTtBbPo.js";
import { s as l, t as u } from "./chunks/styles-CaeyhYDA.js";
// dist/components/bk-fieldset.js
var d = /* @__PURE__ */ new Set([
	"button",
	"input",
	"select",
	"textarea"
]);
function f(e) {
	return d.has(e.localName) ? !0 : !!(e.localName.includes("-") ? customElements.get(e.localName) : void 0)?.formAssociated;
}
var p = class a extends n {
	static properties = {
		legend: {},
		hint: {},
		error: {},
		required: {
			type: Boolean,
			reflect: !0
		},
		disabled: {
			type: Boolean,
			reflect: !0
		}
	};
	i18n = new o(this);
	slots = new c(this);
	claimed = /* @__PURE__ */ new Set();
	observer = i(() => {
		for (let e of this.claimed) this.contains(e) || (e.removeAttribute("disabled"), this.claimed.delete(e));
		this.disabled && this.disableControls();
	});
	constructor() {
		super(), this.legend = "", this.hint = "", this.error = "", this.required = !1, this.disabled = !1;
	}
	static styles = [
		u,
		l,
		r`
    :host { display: block; }
    fieldset { margin: 0; padding: 0; border: 0; min-inline-size: 0; }
    legend {
      padding: 0;
      font-size: var(--bk-fieldset-legend-font-size, var(--bk-type-body));
      font-weight: var(--bk-fieldset-legend-font-weight, var(--bk-weight-semibold));
      color: var(--bk-fieldset-legend-fg, var(--bk-text)); line-height: var(--bk-line-height-tight);
    }
    .hint, .error { margin-block-start: var(--bk-space-1); }
    .body {
      display: flex; flex-direction: column; gap: var(--bk-fieldset-gap, var(--bk-space-flow));
      margin-block-start: var(--bk-fieldset-head-gap, var(--bk-space-3));
    }
    .body.first { margin-block-start: 0; }
  `
	];
	connectedCallback() {
		super.connectedCallback(), this.observer.observe(this, {
			childList: !0,
			subtree: !0
		});
	}
	disconnectedCallback() {
		super.disconnectedCallback(), this.observer.disconnect();
	}
	updated(e) {
		e.has("disabled") && (this.disabled || e.get("disabled")) && (this.disabled ? this.disableControls() : this.enableControls());
	}
	waiting = /* @__PURE__ */ new Set();
	disableControls() {
		for (let e of this.querySelectorAll("*")) f(e) ? e.hasAttribute("disabled") || (e.setAttribute("disabled", ""), this.claimed.add(e)) : e.localName.includes("-") && !customElements.get(e.localName) && !this.waiting.has(e.localName) && (this.waiting.add(e.localName), customElements.whenDefined(e.localName).then(() => {
			this.waiting.delete(e.localName), this.disabled && this.isConnected && this.disableControls();
		}));
	}
	enableControls() {
		for (let e of this.claimed) {
			let t = e.parentElement?.closest("bk-fieldset[disabled]");
			t instanceof a && t !== this ? t.claimed.add(e) : e.removeAttribute("disabled");
		}
		this.claimed.clear();
	}
	render() {
		let n = !!this.legend || this.slots.has("legend"), r = !this.error && (!!this.hint || this.slots.has("hint")), i = e`${this.error ? e`<div class="error" part="error" id="message">${this.error}</div>` : t}
      <div class="hint" part="hint" id=${r ? "message" : "hint"} ?hidden=${!r}><slot name="hint">${this.hint}</slot></div>`, a = !!this.error || r;
		return e`<fieldset part="base" ?disabled=${this.disabled}
        aria-label=${n ? t : this.getAttribute("aria-label") ?? t}
        aria-describedby=${a ? "message" : t}>
      <legend part="legend" ?hidden=${!n}><slot name="legend">${this.legend}</slot>${this.required ? s(this.i18n.t("required")) : t}</legend>
      ${i}
      <div class="body ${n || a ? "" : "first"}" part="body"><slot></slot></div>
    </fieldset>`;
	}
};
a("bk-fieldset", p);
export { p as BkFieldset };
