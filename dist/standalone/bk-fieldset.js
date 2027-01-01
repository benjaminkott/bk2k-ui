import "./chunks/look-DOEVNJBy.js";
import "./chunks/state-C5jUTwtS.js";
import "./chunks/rolldown-runtime-BMBA7GOT.js";
import "./chunks/common-B4VP6NqQ.js";
import { K as e, Q as a, W as n, Y as r, _ as d, c, ct as o, it as s, t, tt as l, w as u } from "./chunks/base-DaKMC_vQ.js";
import { i } from "./chunks/parts-BT-EPJbj.js";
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
var m = class e extends r {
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
	i18n = new t(this);
	slots = new n(this);
	claimed = /* @__PURE__ */ new Set();
	observer = a(() => {
		for (let e of this.claimed) this.contains(e) || (e.removeAttribute("disabled"), this.claimed.delete(e));
		this.disabled && this.disableControls();
	});
	constructor() {
		super(), this.legend = "", this.hint = "", this.error = "", this.required = !1, this.disabled = !1;
	}
	static styles = [
		d,
		u,
		o`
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
		for (let a of this.claimed) {
			let n = a.parentElement?.closest("bk-fieldset[disabled]");
			n instanceof e && n !== this ? n.claimed.add(a) : a.removeAttribute("disabled");
		}
		this.claimed.clear();
	}
	render() {
		let e = !!this.legend || this.slots.has("legend"), a = !this.error && (!!this.hint || this.slots.has("hint")), n = s`${this.error ? s`<div class="error" part="error" id="message">${this.error}</div>` : l}
      <div class="hint" part="hint" id=${a ? "message" : "hint"} ?hidden=${!a}><slot name="hint">${this.hint}</slot></div>`, r = !!this.error || a;
		return s`<fieldset part="base" ?disabled=${this.disabled}
        aria-label=${e ? l : this.getAttribute("aria-label") ?? l}
        aria-describedby=${r ? "message" : l}>
      <legend part="legend" ?hidden=${!e}><slot name="legend">${this.legend}</slot>${this.required ? i(this.i18n.t("required")) : l}</legend>
      <div class="actions" part="actions" ?hidden=${!this.slots.has("actions")}><slot name="actions"></slot></div>
      ${n}
      <div class="body ${e || r ? "" : "first"}" part="body"><slot></slot></div>
    </fieldset>`;
	}
};
e("bk-fieldset", m);
export { m as BkFieldset };
