import "./chunks/tokens-B-dk20vn.js";
import "./chunks/layout-C9YVmIWa.js";
import "./chunks/scroll-hck0Kpe9.js";
import "./chunks/focus-clear-9gR5UF9s.js";
import "./chunks/viewport-Bv__tJQx.js";
import "./chunks/if-defined-Jy3ojgpy.js";
import "./chunks/link--LWXu_Hm.js";
import "./chunks/loading-DJ3qrupp.js";
import "./chunks/resolve-length-CwcuUiH_.js";
import "./chunks/anchor-Dv7Zhfv4.js";
import "./chunks/registry-BWY8tU_Q.js";
import "./chunks/bk-icon-B8wE5OBX.js";
import "./bk-spinner.js";
import "./chunks/shortcuts-ZyR_YE_q.js";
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
import { a as e, n as t, u as n } from "./chunks/lit-CE6ENMV5.js";
import { i, o, t as a } from "./chunks/define-DhPnT8na.js";
import { c, t as s } from "./chunks/i18n-CZhU98gG.js";
import { n as r } from "./chunks/events-CslF_ewR.js";
import { n as l } from "./chunks/slots-C2tjcZWf.js";
import { t as u } from "./chunks/state-C-udOcvX.js";
import { C as d, t as f } from "./chunks/styles-BzahBZEO.js";
import "./bk-bar.js";
import "./bk-button.js";
import "./bk-steps.js";
// dist/i18n/parts/en/components/bk-form-steps.js
c("en", "components/bk-form-steps", {
	progress: "Progress",
	stepBack: "Back",
	stepNext: "Next",
	stepProgress: "Step {current} of {total}",
	stepSubmit: "Submit"
});
var p = class extends i {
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
	i18n = new s(this);
	slots = new l(this);
	disabledByUs = /* @__PURE__ */ new WeakSet();
	stored = new u(this, () => this.persistKey && `form-steps:${this.persistKey}`, { onChange: (e) => {
		e !== void 0 && e !== this.current && (this.current = e);
	} });
	restored = "";
	constructor() {
		super(), this.current = 0, this.shortcuts = !1, this.backLabel = "", this.nextLabel = "", this.submitLabel = "", this.skipped = [];
		let e = () => setTimeout(() => this.refresh(), 0);
		this.addEventListener("input", e), this.addEventListener("change", e), this.addEventListener("invalid", this.onInvalid, !0), this.addEventListener("submit", this.onSubmit, !0), this.addEventListener("keydown", this.onKeydown);
	}
	static styles = [
		f,
		d,
		n`
    :host { display: flex; flex-direction: column; gap: var(--bk-space-flow); min-width: 0; }
    .progress { font-size: var(--bk-type-small); color: var(--bk-text-muted); }
    slot[name="progress"] { display: block; }
  `
	];
	get steps() {
		return [...o(this)?.querySelectorAll("form [data-step]") ?? []];
	}
	get form() {
		return o(this)?.querySelector("form") ?? null;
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
		this.steps.forEach((n, i) => {
			let o = n.getAttribute("data-when"), a = !!o && !(
			// dist/components/bk-form-steps.js
			function(e, t) {
				let n = /^\s*([^=!\s]+)\s*(!?=)\s*(.*?)\s*$/.exec(e);
				if (!n) return !0;
				let i = t.getAll(n[1]).some((e) => String(e) === n[3]);
				return n[2] === "=" ? i : !i;
			})(o, new FormData(e));
			a && t.push(i), a && !n.hasAttribute("disabled") ? (n.setAttribute("disabled", ""), this.disabledByUs.add(n)) : !a && this.disabledByUs.has(n) && (n.removeAttribute("disabled"), this.disabledByUs.delete(n));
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
		return e === this.current || e < 0 || e >= this.steps.length || !r(this, "step", {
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
		let n = this.steps[this.current], i = (n ? [...n.querySelectorAll("bk-radio, bk-checkbox")].filter((e) => !e.disabled) : [])[Number(e.key) - 1];
		i && (e.preventDefault(), i.click());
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
		}), (o(this)?.querySelector(":scope > [slot='progress']"))?.querySelectorAll("bk-steps-item").forEach((e, t) => {
			e.hidden = this.skipped.includes(t), e.state = t < this.current ? "done" : t === this.current ? "current" : "pending";
		});
	}
	render() {
		let n = this.flow, i = Math.max(0, n.indexOf(this.current)) + 1, o = this.current >= this.lastIndex, a = this.current <= (n[0] ?? 0), c = this.i18n.t("stepProgress", {
			current: i,
			total: n.length || 1
		}), s = this.slots.has("progress");
		return e`<slot name="progress"></slot>
      <div class="progress ${s ? "sr-only" : ""}" part="progress" role="status">${c}</div>
      <slot></slot>
      <bk-bar part="nav">
        ${a ? t : e`<bk-button part="back" @click=${() => this.back()}>${this.backLabel || this.i18n.t("stepBack")}</bk-button>`}
        <bk-button part="next" slot="end" variant="solid" tone="accent" @click=${() => this.next()}>${o ? this.submitLabel || this.i18n.t("stepSubmit") : this.nextLabel || this.i18n.t("stepNext")}</bk-button>
      </bk-bar>`;
	}
};
a("bk-form-steps", p);
export { p as BkFormSteps };
