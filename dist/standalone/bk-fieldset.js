import "./chunks/tokens-B-dk20vn.js";
import { a as e, n, u } from "./chunks/lit-CE6ENMV5.js";
import { i, s, t } from "./chunks/define-DhPnT8na.js";
import { c, t as o } from "./chunks/i18n-CZhU98gG.js";
import { r } from "./chunks/field-DvN_kc6t.js";
import { n as l } from "./chunks/slots-C2tjcZWf.js";
import { c as a, t as d } from "./chunks/styles-BzahBZEO.js";
// dist/i18n/parts/en/components/bk-fieldset.js
c("en", "components/bk-fieldset", { required: "required" });
// dist/components/bk-fieldset.js
var f = /* @__PURE__ */ new Set([
	"button",
	"input",
	"select",
	"textarea"
]);
function p(e) {
	return f.has(e.localName) ? !0 : !!(e.localName.includes("-") ? customElements.get(e.localName) : void 0)?.formAssociated;
}
var m = class t extends i {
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
	slots = new l(this);
	claimed = /* @__PURE__ */ new Set();
	observer = s(() => {
		for (let e of this.claimed) this.contains(e) || (e.removeAttribute("disabled"), this.claimed.delete(e));
		this.disabled && this.disableControls();
	});
	constructor() {
		super(), this.legend = "", this.hint = "", this.error = "", this.required = !1, this.disabled = !1;
	}
	static styles = [
		d,
		a,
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
		for (let e of this.querySelectorAll("*")) p(e) ? e.hasAttribute("disabled") || (e.setAttribute("disabled", ""), this.claimed.add(e)) : e.localName.includes("-") && !customElements.get(e.localName) && !this.waiting.has(e.localName) && (this.waiting.add(e.localName), customElements.whenDefined(e.localName).then(() => {
			this.waiting.delete(e.localName), this.disabled && this.isConnected && this.disableControls();
		}));
	}
	enableControls() {
		for (let e of this.claimed) {
			let n = e.parentElement?.closest("bk-fieldset[disabled]");
			n instanceof t && n !== this ? n.claimed.add(e) : e.removeAttribute("disabled");
		}
		this.claimed.clear();
	}
	render() {
		let u = !!this.legend || this.slots.has("legend"), i = !this.error && (!!this.hint || this.slots.has("hint")), s = e`${this.error ? e`<div class="error" part="error" id="message">${this.error}</div>` : n}
      <div class="hint" part="hint" id=${i ? "message" : "hint"} ?hidden=${!i}><slot name="hint">${this.hint}</slot></div>`, t = !!this.error || i;
		return e`<fieldset part="base" ?disabled=${this.disabled}
        aria-label=${u ? n : this.getAttribute("aria-label") ?? n}
        aria-describedby=${t ? "message" : n}>
      <legend part="legend" ?hidden=${!u}><slot name="legend">${this.legend}</slot>${this.required ? r(this.i18n.t("required")) : n}</legend>
      <div class="actions" part="actions" ?hidden=${!this.slots.has("actions")}><slot name="actions"></slot></div>
      ${s}
      <div class="body ${u || t ? "" : "first"}" part="body"><slot></slot></div>
    </fieldset>`;
	}
};
t("bk-fieldset", m);
export { m as BkFieldset };
