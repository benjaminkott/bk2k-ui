import "./chunks/tokens-yUStV4Ic.js";
import { a as e, n, t, u } from "./chunks/lit-CE6ENMV5.js";
import { a, t as i } from "./chunks/define-bCbYtSG7.js";
import { c, l, t as o } from "./chunks/i18n-D3y5_9G0.js";
import { r } from "./chunks/field-DvN_kc6t.js";
import { t as s } from "./chunks/slots-DwXlEYGR.js";
import { c as d, t as f } from "./chunks/styles-X0gPQvC3.js";
// dist/i18n/parts/load/components/bk-fieldset.js
l("en", "components/bk-fieldset", { required: "required" }), c("components/bk-fieldset", { de: () => import("./chunks/bk-fieldset-DrYqLqfJ.js") });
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
var h = class i extends t {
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
	slots = new s(this);
	claimed = /* @__PURE__ */ new Set();
	observer = a(() => {
		for (let e of this.claimed) this.contains(e) || (e.removeAttribute("disabled"), this.claimed.delete(e));
		this.disabled && this.disableControls();
	});
	constructor() {
		super(), this.legend = "", this.hint = "", this.error = "", this.required = !1, this.disabled = !1;
	}
	static styles = [
		f,
		d,
		u`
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
			let n = e.parentElement?.closest("bk-fieldset[disabled]");
			n instanceof i && n !== this ? n.claimed.add(e) : e.removeAttribute("disabled");
		}
		this.claimed.clear();
	}
	render() {
		let t = !!this.legend || this.slots.has("legend"), u = !this.error && (!!this.hint || this.slots.has("hint")), a = e`${this.error ? e`<div class="error" part="error" id="message">${this.error}</div>` : n}
      <div class="hint" part="hint" id=${u ? "message" : "hint"} ?hidden=${!u}><slot name="hint">${this.hint}</slot></div>`, i = !!this.error || u;
		return e`<fieldset part="base" ?disabled=${this.disabled}
        aria-label=${t ? n : this.getAttribute("aria-label") ?? n}
        aria-describedby=${i ? "message" : n}>
      <legend part="legend" ?hidden=${!t}><slot name="legend">${this.legend}</slot>${this.required ? r(this.i18n.t("required")) : n}</legend>
      <div class="actions" part="actions" ?hidden=${!this.slots.has("actions")}><slot name="actions"></slot></div>
      ${a}
      <div class="body ${t || i ? "" : "first"}" part="body"><slot></slot></div>
    </fieldset>`;
	}
};
i("bk-fieldset", h);
export { h as BkFieldset };
