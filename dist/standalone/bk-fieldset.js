import { o as e, p as t, s as n, t as r, u as i } from "./chunks/define-DLAUWXzs.js";
import { t as a } from "./chunks/i18n-Da_0Hx4k.js";
import { r as o } from "./chunks/field-BqvKDpiy.js";
import { t as s } from "./chunks/slots-CS9tU4ID.js";
import { s as c, t as l } from "./chunks/styles-cWiQpthe.js";
// dist/components/bk-fieldset.js
var u = /* @__PURE__ */ new Set([
	"button",
	"input",
	"select",
	"textarea"
]);
function d(e) {
	return u.has(e.localName) ? !0 : !!(e.localName.includes("-") ? customElements.get(e.localName) : void 0)?.formAssociated;
}
var f = class r extends e {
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
	i18n = new a(this);
	slots = new s(this);
	claimed = /* @__PURE__ */ new Set();
	observer = new MutationObserver(() => {
		for (let e of this.claimed) this.contains(e) || (e.removeAttribute("disabled"), this.claimed.delete(e));
		this.disabled && this.disableControls();
	});
	constructor() {
		super(), this.legend = "", this.hint = "", this.error = "", this.required = !1, this.disabled = !1;
	}
	static styles = [
		l,
		c,
		t`
    :host { display: block; }
    fieldset { margin: 0; padding: 0; border: 0; min-inline-size: 0; }
    legend {
      padding: 0;
      font-size: var(--bk-fieldset-legend-font-size, var(--bk-type-body));
      font-weight: var(--bk-fieldset-legend-font-weight, var(--bk-weight-semibold));
      color: var(--bk-fieldset-legend-fg, var(--bk-text)); line-height: var(--bk-leading-tight);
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
		for (let e of this.querySelectorAll("*")) d(e) ? e.hasAttribute("disabled") || (e.setAttribute("disabled", ""), this.claimed.add(e)) : e.localName.includes("-") && !customElements.get(e.localName) && !this.waiting.has(e.localName) && (this.waiting.add(e.localName), customElements.whenDefined(e.localName).then(() => {
			this.waiting.delete(e.localName), this.disabled && this.isConnected && this.disableControls();
		}));
	}
	enableControls() {
		for (let e of this.claimed) {
			let t = e.parentElement?.closest("bk-fieldset[disabled]");
			t instanceof r && t !== this ? t.claimed.add(e) : e.removeAttribute("disabled");
		}
		this.claimed.clear();
	}
	render() {
		let e = !!this.legend || this.slots.has("legend"), t = this.error ? i`<div class="error" part="error" id="message">${this.error}</div>` : this.hint ? i`<div class="hint" part="hint" id="message">${this.hint}</div>` : n;
		return i`<fieldset part="base" ?disabled=${this.disabled}
        aria-label=${e ? n : this.getAttribute("aria-label") ?? n}
        aria-describedby=${t === n ? n : "message"}>
      <legend part="legend" ?hidden=${!e}><slot name="legend">${this.legend}</slot>${this.required ? o(this.i18n.t("required")) : n}</legend>
      ${t}
      <div class="body ${e || t !== n ? "" : "first"}" part="body"><slot></slot></div>
    </fieldset>`;
	}
};
r("bk-fieldset", f);
export { f as BkFieldset };
