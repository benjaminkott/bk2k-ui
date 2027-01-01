import "./chunks/look-DOEVNJBy.js";
import "./chunks/rolldown-runtime-BMBA7GOT.js";
import "./chunks/focus-clear-B2hYm39u.js";
import "./chunks/viewport-Bv__tJQx.js";
import "./chunks/icons-shared-p8-lX0Ir.js";
import "./bk-steps-item.js";
import { K as e, W as t, Y as n, Z as r, _ as i, c, ct as o, it as s, t as a, tt as l, z as u } from "./chunks/base-s3v2ML2a.js";
import { _ as d } from "./chunks/state-C5jUTwtS.js";
import { A as f } from "./chunks/parts-Dij-JSZL.js";
import "./bk-bar.js";
import "./chunks/common-_JV9Pund.js";
import "./bk-steps.js";
// dist/i18n/parts/en/components/bk-form-steps.js
c("en", "components/bk-form-steps", {
	progress: "Progress",
	stepBack: "Back",
	stepNext: "Next",
	stepProgress: "Step {current} of {total}",
	stepSubmit: "Submit"
});
var p = class extends n {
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
	i18n = new a(this);
	slots = new t(this);
	disabledByUs = /* @__PURE__ */ new WeakSet();
	stored = new f(this, () => this.persistKey && `form-steps:${this.persistKey}`, { onChange: (e) => {
		e !== void 0 && e !== this.current && (this.current = e);
	} });
	restored = "";
	constructor() {
		super(), this.current = 0, this.shortcuts = !1, this.backLabel = "", this.nextLabel = "", this.submitLabel = "", this.skipped = [];
		let e = () => setTimeout(() => this.refresh(), 0);
		this.addEventListener("input", e), this.addEventListener("change", e), this.addEventListener("invalid", this.onInvalid, !0), this.addEventListener("submit", this.onSubmit, !0), this.addEventListener("keydown", this.onKeydown);
	}
	static styles = [
		i,
		u,
		o`
    :host { display: flex; flex-direction: column; gap: var(--bk-space-flow); min-width: 0; }
    .progress { font-size: var(--bk-type-small); color: var(--bk-text-muted); }
    slot[name="progress"] { display: block; }
  `
	];
	get steps() {
		return [...r(this)?.querySelectorAll("form [data-step]") ?? []];
	}
	get form() {
		return r(this)?.querySelector("form") ?? null;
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
			let i = n.getAttribute("data-when"), c = !!i && !(
			// dist/components/bk-form-steps.js
			function(e, t) {
				let n = /^\s*([^=!\s]+)\s*(!?=)\s*(.*?)\s*$/.exec(e);
				if (!n) return !0;
				let r = t.getAll(n[1]).some((e) => String(e) === n[3]);
				return n[2] === "=" ? r : !r;
			})(i, new FormData(e));
			c && t.push(r), c && !n.hasAttribute("disabled") ? (n.setAttribute("disabled", ""), this.disabledByUs.add(n)) : !c && this.disabledByUs.has(n) && (n.removeAttribute("disabled"), this.disabledByUs.delete(n));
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
		return e === this.current || e < 0 || e >= this.steps.length || !d(this, "step", {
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
		}), (r(this)?.querySelector(":scope > [slot='progress']"))?.querySelectorAll("bk-steps-item").forEach((e, t) => {
			e.hidden = this.skipped.includes(t), e.state = t < this.current ? "done" : t === this.current ? "current" : "pending";
		});
	}
	render() {
		let e = this.flow, t = Math.max(0, e.indexOf(this.current)) + 1, n = this.current >= this.lastIndex, r = this.current <= (e[0] ?? 0), i = this.i18n.t("stepProgress", {
			current: t,
			total: e.length || 1
		}), c = this.slots.has("progress");
		return s`<slot name="progress"></slot>
      <div class="progress ${c ? "sr-only" : ""}" part="progress" role="status">${i}</div>
      <slot></slot>
      <bk-bar part="nav">
        ${r ? l : s`<bk-button part="back" @click=${() => this.back()}>${this.backLabel || this.i18n.t("stepBack")}</bk-button>`}
        <bk-button part="next" slot="end" variant="solid" tone="accent" @click=${() => this.next()}>${n ? this.submitLabel || this.i18n.t("stepSubmit") : this.nextLabel || this.i18n.t("stepNext")}</bk-button>
      </bk-bar>`;
	}
};
e("bk-form-steps", p);
export { p as BkFormSteps };
