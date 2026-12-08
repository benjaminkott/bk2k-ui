import "./chunks/tokens-BXQvk0pX.js";
import { a as e, n as t, t as n, u as r } from "./chunks/lit-D8x-qXgH.js";
import { a as i, t as a } from "./chunks/define-BZgD7KXX.js";
import { c as o, l as s, t as c } from "./chunks/i18n-BcvrIcOe.js";
import { r as l } from "./chunks/field-DkBkSgJI.js";
import { t as u } from "./chunks/slots-C1eSMgXG.js";
import { s as d, t as f } from "./chunks/styles-DzVYD2W_.js";
// dist/i18n/parts/load/components/bk-fieldset.js
s("en", "components/bk-fieldset", { required: "required" }), o("components/bk-fieldset", { de: () => import("./chunks/bk-fieldset-Dh1a81FJ.js") });
// dist/components/bk-fieldset.js
var p = /* @__PURE__ */ new Set([
	"button",
	"input",
	"select",
	"textarea"
]);
function m(e) {
	return p.has(e.localName) ? !0 : !!(e.localName.includes("-") ? customElements.get(e.localName) : void 0)?.formAssociated;
}
var h = class a extends n {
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
	i18n = new c(this);
	slots = new u(this);
	claimed = /* @__PURE__ */ new Set();
	observer = i(() => {
		for (let e of this.claimed) this.contains(e) || (e.removeAttribute("disabled"), this.claimed.delete(e));
		this.disabled && this.disableControls();
	});
	constructor() {
		super(), this.legend = "", this.hint = "", this.error = "", this.required = !1, this.disabled = !1;
	}
	static styles = [
		f,
		d,
		r`
    :host { display: block; }
    /* A grid: the legend and the actions share the first row. A floated legend is a grid item, and it stays the first
       legend of the fieldset, so it still names the group. */
    fieldset {
      margin: 0; padding: 0; border: 0; min-inline-size: 0;
      display: grid; grid-template-columns: minmax(0, 1fr) auto; column-gap: var(--bk-space-cluster);
    }
    fieldset > * { grid-column: 1 / -1; }
    fieldset > legend { float: inline-start; grid-column: 1; grid-row: 1; align-self: center; }
    fieldset > .actions { grid-column: 2; grid-row: 1; display: flex; align-items: center; gap: var(--bk-space-cluster); }
    .actions ::slotted(*) { margin-block: min(0px, calc((1lh - var(--bk-control-sm)) / 2)); }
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
		for (let e of this.querySelectorAll("*")) m(e) ? e.hasAttribute("disabled") || (e.setAttribute("disabled", ""), this.claimed.add(e)) : e.localName.includes("-") && !customElements.get(e.localName) && !this.waiting.has(e.localName) && (this.waiting.add(e.localName), customElements.whenDefined(e.localName).then(() => {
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
      <legend part="legend" ?hidden=${!n}><slot name="legend">${this.legend}</slot>${this.required ? l(this.i18n.t("required")) : t}</legend>
      <div class="actions" part="actions" ?hidden=${!this.slots.has("actions")}><slot name="actions"></slot></div>
      ${i}
      <div class="body ${n || a ? "" : "first"}" part="body"><slot></slot></div>
    </fieldset>`;
	}
};
a("bk-fieldset", h);
export { h as BkFieldset };
