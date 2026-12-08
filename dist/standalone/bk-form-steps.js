import "./chunks/tokens-oFJsUuMP.js";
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
import "./chunks/host-vars-DTKbhBPu.js";
import "./chunks/block-BnkC6tdx.js";
import "./chunks/check-BkWcIJJJ.js";
import "./chunks/chevron-down-CpVEjEyi.js";
import "./chunks/close-CcDDKPf9.js";
import "./chunks/description-DXoJ8atg.js";
import "./chunks/error-BWRRZUg8.js";
import "./chunks/link-CIun9N24.js";
import "./chunks/remove-3A4Fpn3J.js";
import "./bk-steps-item.js";
import { a as e, n as t, t as n, u as r } from "./chunks/lit-D8x-qXgH.js";
import { c as i, l as a, t as o } from "./chunks/i18n-C25ICsGB.js";
import { i as s, t as c } from "./chunks/define-CbD8c8_C.js";
import { n as l } from "./chunks/events-CslF_ewR.js";
import { t as u } from "./chunks/slots-DualW99_.js";
import { t as d } from "./chunks/state-D6tbJjnn.js";
import { C as f, t as p } from "./chunks/styles-R5Ao6OjN.js";
import "./bk-bar.js";
import "./bk-button.js";
import "./bk-steps.js";
// dist/i18n/parts/load/components/bk-form-steps.js
a("en", "components/bk-form-steps", {
	progress: "Progress",
	stepBack: "Back",
	stepNext: "Next",
	stepProgress: "Step {current} of {total}",
	stepSubmit: "Submit"
}), i("components/bk-form-steps", { de: () => import("./chunks/bk-form-steps-B8t7APKs.js") });
// dist/components/bk-form-steps.js
function m(e, t) {
	let n = /^\s*([^=!\s]+)\s*(!?=)\s*(.*?)\s*$/.exec(e);
	if (!n) return !0;
	let r = t.getAll(n[1]).some((e) => String(e) === n[3]);
	return n[2] === "=" ? r : !r;
}
var h = class extends n {
	static properties = {
		current: {
			type: Number,
			reflect: !0,
			useDefault: !0
		},
		persistKey: { attribute: "persist-key" },
		shortcuts: {
			type: Boolean,
			reflect: !0
		},
		backLabel: { attribute: "back-label" },
		nextLabel: { attribute: "next-label" },
		submitLabel: { attribute: "submit-label" },
		skipped: { state: !0 }
	};
	i18n = new o(this);
	slots = new u(this);
	disabledByUs = /* @__PURE__ */ new WeakSet();
	stored = new d(this, () => this.persistKey && `form-steps:${this.persistKey}`, { onChange: (e) => {
		e !== void 0 && e !== this.current && (this.current = e);
	} });
	restored = "";
	constructor() {
		super(), this.current = 0, this.shortcuts = !1, this.backLabel = "", this.nextLabel = "", this.submitLabel = "", this.skipped = [];
		let e = () => setTimeout(() => this.refresh(), 0);
		this.addEventListener("input", e), this.addEventListener("change", e), this.addEventListener("invalid", this.onInvalid, !0), this.addEventListener("submit", this.onSubmit, !0), this.addEventListener("keydown", this.onKeydown);
	}
	static styles = [
		p,
		f,
		r`
    :host { display: flex; flex-direction: column; gap: var(--bk-space-flow); min-width: 0; }
    .progress { font-size: var(--bk-type-small); color: var(--bk-text-muted); }
    slot[name="progress"] { display: block; }
  `
	];
	get steps() {
		return [...s(this)?.querySelectorAll("form [data-step]") ?? []];
	}
	get form() {
		return s(this)?.querySelector("form") ?? null;
	}
	get flow() {
		let e = this.steps.length;
		return Array.from({ length: e }, (e, t) => t).filter((e) => !this.skipped.includes(e));
	}
	get lastIndex() {
		return this.flow.at(-1) ?? 0;
	}
	refresh() {
		let e = this.form;
		if (!e) return;
		let t = [];
		this.steps.forEach((n, r) => {
			let i = n.getAttribute("data-when"), a = !!i && !m(i, new FormData(e));
			a && t.push(r), a && !n.hasAttribute("disabled") ? (n.setAttribute("disabled", ""), this.disabledByUs.add(n)) : !a && this.disabledByUs.has(n) && (n.removeAttribute("disabled"), this.disabledByUs.delete(n));
		}), t.join() !== this.skipped.join() && (this.skipped = t);
	}
	controlsOf(e) {
		return [...this.form?.elements ?? []].filter((t) => e.contains(t));
	}
	validate(e) {
		let t = this.steps[e];
		if (!t) return !0;
		for (let e of this.controlsOf(t)) if (!e.disabled && e.reportValidity && !e.reportValidity()) return !1;
		return !0;
	}
	go(e, t) {
		return e === this.current || e < 0 || e >= this.steps.length || !l(this, "step", {
			from: this.current,
			to: e,
			direction: t
		}, !0) ? !1 : (this.current = e, this.updateComplete.then(() => this.focusStep()), !0);
	}
	next() {
		if (this.refresh(), !this.validate(this.current)) return !1;
		let e = this.flow.find((e) => e > this.current);
		return e === void 0 ? (this.form?.requestSubmit(), !0) : this.go(e, "next");
	}
	back() {
		let e = [...this.flow].reverse().find((e) => e < this.current);
		return e !== void 0 && this.go(e, "back");
	}
	goTo(e) {
		return this.go(e, "goto");
	}
	focusStep() {
		let e = this.steps[this.current];
		(e && this.controlsOf(e).find((e) => !e.disabled && e.localName !== "button"))?.focus();
	}
	onSubmit = (e) => {
		this.current >= this.lastIndex || (e.preventDefault(), e.stopImmediatePropagation(), this.next());
	};
	onInvalid = (e) => {
		let t = this.steps.findIndex((t) => t.contains(e.target));
		t >= 0 && t !== this.current && (this.current = t, this.updateComplete.then(() => e.target.focus()));
	};
	onKeydown = (e) => {
		if (!this.shortcuts || e.altKey || e.ctrlKey || e.metaKey || e.shiftKey || !/^[1-9]$/.test(e.key)) return;
		let t = e.composedPath()[0];
		if (t?.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(t?.tagName ?? "")) return;
		let n = this.steps[this.current], r = (n ? [...n.querySelectorAll("bk-radio, bk-checkbox")].filter((e) => !e.disabled) : [])[Number(e.key) - 1];
		r && (e.preventDefault(), r.click());
	};
	connectedCallback() {
		super.connectedCallback(), queueMicrotask(() => this.refresh());
	}
	willUpdate(e) {
		if (this.persistKey && this.persistKey !== this.restored) {
			this.restored = this.persistKey;
			let e = this.stored.value;
			typeof e == "number" && e !== this.current && (this.current = e);
		}
		e.has("current") && this.hasUpdated && this.persistKey && this.stored.set(this.current);
	}
	updated(e) {
		super.updated(e);
		let t = this.steps;
		t.length && this.current >= t.length && (this.current = t.length - 1), t.forEach((e, t) => {
			let n = t !== this.current;
			e.hidden !== n && (e.hidden = n), e.toggleAttribute("inert", n);
		}), (s(this)?.querySelector(":scope > [slot='progress']"))?.querySelectorAll("bk-steps-item").forEach((e, t) => {
			e.hidden = this.skipped.includes(t), e.state = t < this.current ? "done" : t === this.current ? "current" : "pending";
		});
	}
	render() {
		let n = this.flow, r = Math.max(0, n.indexOf(this.current)) + 1, i = this.current >= this.lastIndex, a = this.current <= (n[0] ?? 0), o = this.i18n.t("stepProgress", {
			current: r,
			total: n.length || 1
		}), s = this.slots.has("progress");
		return e`<slot name="progress"></slot>
      <div class="progress ${s ? "sr-only" : ""}" part="progress" role="status">${o}</div>
      <slot></slot>
      <bk-bar part="nav">
        ${a ? t : e`<bk-button part="back" @click=${() => this.back()}>${this.backLabel || this.i18n.t("stepBack")}</bk-button>`}
        <bk-button part="next" slot="end" variant="solid" tone="accent" @click=${() => this.next()}>${i ? this.submitLabel || this.i18n.t("stepSubmit") : this.nextLabel || this.i18n.t("stepNext")}</bk-button>
      </bk-bar>`;
	}
};
c("bk-form-steps", h);
export { h as BkFormSteps };
