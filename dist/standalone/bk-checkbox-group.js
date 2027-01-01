import "./chunks/look-DOEVNJBy.js";
import "./chunks/rolldown-runtime-BMBA7GOT.js";
import "./chunks/choice-media-uT4aGjhy.js";
import "./chunks/toggle-control-CeOegglg.js";
import "./chunks/icons-shared-p8-lX0Ir.js";
import { K as e, Q as t, Z as n, _, c, ct as o, d, it as s, r, t as l, w as u } from "./chunks/base-s3v2ML2a.js";
import { a, f, r as p } from "./chunks/parts-Dij-JSZL.js";
import { a as m } from "./chunks/common-_JV9Pund.js";
import { g } from "./chunks/state-C5jUTwtS.js";
import { t as h } from "./chunks/grid-step-BLtfN_eZ.js";
import { BkCheckbox as i } from "./bk-checkbox.js";
// dist/i18n/parts/en/components/bk-checkbox-group.js
c("en", "components/bk-checkbox-group", {
	checkAtLeast: {
		by: "min",
		one: "Check at least {min} option.",
		other: "Check at least {min} options."
	},
	checkAtLeastOne: "Check at least one option.",
	checkAtMost: {
		by: "max",
		one: "Check at most {max} option.",
		other: "Check at most {max} options."
	},
	selectAll: "Select all"
});
// dist/components/bk-checkbox-group.js
var v = class extends a {
	static properties = {
		...a.properties,
		optional: {
			type: Boolean,
			reflect: !0
		},
		value: {
			attribute: !1,
			hasChanged: m
		},
		label: {},
		hint: {},
		error: {},
		min: { type: Number },
		max: { type: Number },
		orientation: {
			reflect: !0,
			useDefault: !0
		},
		size: {
			reflect: !0,
			useDefault: !0
		},
		variant: { reflect: !0 },
		readonly: {
			type: Boolean,
			reflect: !0
		},
		selectAll: {
			type: Boolean,
			reflect: !0,
			attribute: "select-all"
		},
		selectAllLabel: { attribute: "select-all-label" }
	};
	defaultValue = [];
	boxes = [];
	pictures = !1;
	initialized = !1;
	observer = t(() => this.requestUpdate());
	i18n = new l(this);
	constructor() {
		super(), this.optional = !1, this.value = [], this.readonly = !1, this.label = "", this.hint = "", this.error = "", this.orientation = "vertical", this.size = "md", this.selectAll = !1, this.selectAllLabel = "", this.addEventListener("input", this.onBoxEvent), this.addEventListener("change", this.onBoxEvent), this.addEventListener("click", this.onClick), this.addEventListener("keydown", this.onKeydown);
	}
	connectedCallback() {
		if (super.connectedCallback(), !this.initialized) {
			this.initialized = !0;
			let e = [...n(this)?.children ?? []].filter((e) => e.localName === "bk-checkbox" && e.hasAttribute("checked")).map((e) => e.getAttribute("value") ?? "on");
			this.value.length || (this.value = e), this.defaultValue = [...this.value];
		}
		this.observer.observe(this, {
			childList: !0,
			subtree: !0,
			attributes: !0,
			attributeFilter: ["value", "disabled"]
		}), this.requestUpdate();
	}
	disconnectedCallback() {
		super.disconnectedCallback(), this.observer.disconnect();
		for (let e of this.boxes) e.setGroupState(null);
	}
	static styles = [
		_,
		u,
		o`
    :host { display: block; }
    .group { display: flex; flex-direction: column; align-items: flex-start; gap: var(--bk-checkbox-group-gap, var(--bk-space-2)); }
    :host([orientation="horizontal"]) .group {
      flex-direction: row; flex-wrap: wrap; align-items: center;
      column-gap: var(--bk-checkbox-group-gap-inline, var(--bk-space-4));
    }
    /* Cards fill the column; side by side they share the row, like the cards of a radio group. */
    :host([variant="card"]) .group { align-items: stretch; }
    :host([orientation="horizontal"][variant="card"]) .group { align-items: stretch; column-gap: var(--bk-checkbox-group-gap-inline, var(--bk-space-2)); }
    :host([orientation="horizontal"][variant="card"]) ::slotted(bk-checkbox) { flex: 1 1 0; min-width: min(100%, 7rem); }
    /* Cards with pictures: a card of a row that is not full keeps the width of its column. */
    :host(:state(media)[orientation="horizontal"][variant="card"]) .group {
      display: grid; grid-template-columns: repeat(auto-fill, minmax(min(100%, var(--bk-checkbox-group-card-min-width, var(--bk-width-xs))), 1fr));
      gap: var(--bk-checkbox-group-gap, var(--bk-space-3)) var(--bk-checkbox-group-gap-inline, var(--bk-space-3));
    }
    :host([size="sm"]) .label { font-size: var(--bk-field-label-size, var(--bk-type-small)); }
    .all-group { display: flex; flex-direction: column; align-items: flex-start; gap: var(--bk-checkbox-group-gap, var(--bk-space-2)); }
    :host(:not([orientation="horizontal"])) .all-group .group { padding-inline-start: var(--bk-checkbox-group-indent, var(--bk-space-6)); }
    :host([variant="card"]) .all-group { align-items: stretch; }
  `
	];
	get allState() {
		let e = this.boxes.filter((e) => !e.disabled), t = e.filter((e) => this.value.includes(e.value)).length;
		return e.length && t === e.length ? "all" : t ? "some" : "none";
	}
	onAll(e) {
		if (e.stopPropagation(), e.type !== "change") return;
		let t = this.boxes.filter((e) => !e.disabled), n = this.allState !== "all";
		this.value = this.boxes.filter((e) => t.includes(e) ? n : this.value.includes(e.value)).map((e) => e.value), g(this, "input"), g(this, "change");
	}
	get control() {
		return this.renderRoot?.querySelector(".group") ?? null;
	}
	formValue() {
		if (!this.name || !this.value.length) return null;
		let e = new FormData();
		for (let t of this.value) e.append(this.name, t);
		return e;
	}
	formState() {
		return JSON.stringify(this.value);
	}
	resetValue() {
		this.value = [...this.defaultValue];
	}
	restoreValue(e) {
		try {
			let t = JSON.parse(e);
			Array.isArray(t) && (this.value = t.map(String));
		} catch {}
	}
	computeValidity() {
		let e = this.value.length, t = r(this), n = this.min ?? +!!this.required;
		return e < n ? n <= 1 ? {
			flags: { valueMissing: !0 },
			message: d(t, "checkAtLeastOne")
		} : {
			flags: { rangeUnderflow: !0 },
			message: d(t, "checkAtLeast", { min: n })
		} : this.max != null && e > this.max ? {
			flags: { rangeOverflow: !0 },
			message: d(t, "checkAtMost", { max: this.max })
		} : {
			flags: {},
			message: ""
		};
	}
	focus(e) {
		this.boxes.find((e) => !e.disabled)?.focus(e);
	}
	willUpdate(e) {
		super.willUpdate(e), this.boxes = [...n(this)?.children ?? []].filter((e) => e instanceof i);
		let t = this.internals;
		t.role = "group", this.pictures = this.boxes.some((e) => !!e.querySelector(":scope > [slot=\"media\"]")), this.pictures ? t.states.add("media") : t.states.delete("media"), t.ariaLabel = this.label || null, t.ariaDescription = this.error || this.validationText || this.fieldHintText(this.hint) || null, t.ariaInvalid = this.invalid || this.error ? "true" : null, t.ariaDisabled = this.isDisabled ? "true" : null, t.ariaReadOnly = this.readonly ? "true" : null;
	}
	updated(e) {
		super.updated(e);
		for (let e of this.renderRoot.querySelectorAll(".label, .hint, .error")) e.setAttribute("aria-hidden", "true");
		let t = {
			disabled: this.isDisabled,
			invalid: this.invalid || !!this.error,
			card: this.variant === "card",
			readonly: this.readonly
		};
		for (let e of this.boxes) e.checked = this.value.includes(e.value), e.size !== this.size && (e.size = this.size), e.setGroupState(t);
	}
	onBoxEvent = (e) => {
		let t = e.target;
		t instanceof i && t.parentElement === this && (e.stopImmediatePropagation(), e.type === "change" && (this.value = this.boxes.filter((e) => e === t ? t.checked : this.value.includes(e.value)).map((e) => e.value), g(this, "input"), g(this, "change")));
	};
	onKeydown = (e) => {
		let t = e.target;
		if (!this.pictures || this.variant !== "card" || this.orientation !== "horizontal" || !(t instanceof i) || t.parentElement !== this || e.ctrlKey || e.metaKey || e.altKey || e.shiftKey) return;
		let n = h(this.boxes.filter((e) => !e.disabled), t, e.key, this.matches(":dir(rtl)"));
		n && (e.preventDefault(), n.focus());
	};
	onClick = (e) => {
		let t = e.composedPath()[0];
		(t === this || t.closest?.(".label")) && this.focus();
	};
	render() {
		let e = this.error || this.validationText;
		return p({
			label: this.label,
			hint: this.fieldHint(this.hint),
			error: e,
			required: this.required || (this.min ?? 0) > 0,
			requiredText: this.requiredText,
			optional: this.optional,
			optionalText: this.optionalText,
			labelFor: "control",
			control: this.selectAll ? s`<div class="all-group">${this.renderAll()}<div class="group" part="group" id="control"><slot></slot></div></div>` : s`<div class="group" part="group" id="control"><slot></slot></div>`
		});
	}
	renderAll() {
		let e = this.allState;
		return s`<bk-checkbox part="select-all" size=${this.size} .checked=${f(e === "all")} .indeterminate=${f(e === "some")}
      ?disabled=${this.isDisabled || this.readonly} @input=${this.onAll} @change=${this.onAll}>${this.selectAllLabel || this.i18n.t("selectAll")}</bk-checkbox>`;
	}
};
e("bk-checkbox-group", v);
export { v as BkCheckboxGroup };
