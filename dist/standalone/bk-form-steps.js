import "./chunks/tokens-B-dk20vn.js";
import "./chunks/scroll-BpNiWY0n.js";
import "./chunks/focus-clear-mgLfNIXq.js";
import "./chunks/viewport-Bv__tJQx.js";
import "./chunks/if-defined-Jy3ojgpy.js";
import "./chunks/link--LWXu_Hm.js";
import "./chunks/loading-Dq5VQUWD.js";
import "./chunks/anchor-C2IuVVOp.js";
import "./chunks/registry-BWY8tU_Q.js";
import "./chunks/bk-icon-DfJsbqp7.js";
import "./bk-spinner.js";
import "./chunks/resolve-length-HQYLQhYW.js";
import "./chunks/shortcuts-DSDQJ3EG.js";
import "./bk-kbd.js";
import "./bk-tooltip.js";
import "./chunks/submit-BFiXnMTZ.js";
import "./chunks/rolldown-runtime-BMBA7GOT.js";
import "./chunks/label-DmUQDmlB.js";
import "./chunks/host-vars-DdccxEVF.js";
import "./chunks/block-pepxl00k.js";
import "./chunks/check-CGQetfNS.js";
import "./chunks/chevron-down-EqO1rUOU.js";
import "./chunks/close-Bk0WdZF6.js";
import "./chunks/description-f66FNSjr.js";
import "./chunks/error-CTe8j4Kh.js";
import "./chunks/link-BZjnN06h.js";
import "./chunks/remove-DYF_4AwL.js";
import "./bk-steps-item.js";
import { a as e, n as t, t as n, u } from "./chunks/lit-CE6ENMV5.js";
import { c, l, t as o } from "./chunks/i18n-CkStqZHT.js";
import { i, t as s } from "./chunks/define-Bsyxro1s.js";
import { n as a } from "./chunks/events-CslF_ewR.js";
import { t as r } from "./chunks/slots-Czs52KPS.js";
import { t as d } from "./chunks/state-CaskPMOf.js";
import { C as f, t as p } from "./chunks/styles-BzahBZEO.js";
import "./bk-bar.js";
import "./bk-button.js";
import "./bk-steps.js";
// dist/i18n/parts/load/components/bk-form-steps.js
l("en", "components/bk-form-steps", {
	progress: "Progress",
	stepBack: "Back",
	stepNext: "Next",
	stepProgress: "Step {current} of {total}",
	stepSubmit: "Submit"
}), c("components/bk-form-steps", { de: () => import("./chunks/bk-form-steps-DY6pWEKM.js") });
var m = class extends n {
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
	slots = new r(this);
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
		u`
    :host { display: flex; flex-direction: column; gap: var(--bk-space-flow); min-width: 0; }
    .progress { font-size: var(--bk-type-small); color: var(--bk-text-muted); }
    slot[name="progress"] { display: block; }
  `
	];
	get steps() {
		return [...i(this)?.querySelectorAll("form [data-step]") ?? []];
	}
	get form() {
		return i(this)?.querySelector("form") ?? null;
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
		this.steps.forEach((n, u) => {
			let c = n.getAttribute("data-when"), l = !!c && !(
			// dist/components/bk-form-steps.js
			function(e, t) {
				let n = /^\s*([^=!\s]+)\s*(!?=)\s*(.*?)\s*$/.exec(e);
				if (!n) return !0;
				let u = t.getAll(n[1]).some((e) => String(e) === n[3]);
				return n[2] === "=" ? u : !u;
			})(c, new FormData(e));
			l && t.push(u), l && !n.hasAttribute("disabled") ? (n.setAttribute("disabled", ""), this.disabledByUs.add(n)) : !l && this.disabledByUs.has(n) && (n.removeAttribute("disabled"), this.disabledByUs.delete(n));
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
		return e === this.current || e < 0 || e >= this.steps.length || !a(this, "step", {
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
		let n = this.steps[this.current], u = (n ? [...n.querySelectorAll("bk-radio, bk-checkbox")].filter((e) => !e.disabled) : [])[Number(e.key) - 1];
		u && (e.preventDefault(), u.click());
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
		}), (i(this)?.querySelector(":scope > [slot='progress']"))?.querySelectorAll("bk-steps-item").forEach((e, t) => {
			e.hidden = this.skipped.includes(t), e.state = t < this.current ? "done" : t === this.current ? "current" : "pending";
		});
	}
	render() {
		let n = this.flow, u = Math.max(0, n.indexOf(this.current)) + 1, c = this.current >= this.lastIndex, l = this.current <= (n[0] ?? 0), o = this.i18n.t("stepProgress", {
			current: u,
			total: n.length || 1
		}), i = this.slots.has("progress");
		return e`<slot name="progress"></slot>
      <div class="progress ${i ? "sr-only" : ""}" part="progress" role="status">${o}</div>
      <slot></slot>
      <bk-bar part="nav">
        ${l ? t : e`<bk-button part="back" @click=${() => this.back()}>${this.backLabel || this.i18n.t("stepBack")}</bk-button>`}
        <bk-button part="next" slot="end" variant="solid" tone="accent" @click=${() => this.next()}>${c ? this.submitLabel || this.i18n.t("stepSubmit") : this.nextLabel || this.i18n.t("stepNext")}</bk-button>
      </bk-bar>`;
	}
};
s("bk-form-steps", m);
export { m as BkFormSteps };
