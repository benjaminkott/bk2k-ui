import "./chunks/tokens-B-dk20vn.js";
import "./chunks/announcer-ChnNRclB.js";
import "./chunks/events-CslF_ewR.js";
import "./chunks/rolldown-runtime-BMBA7GOT.js";
import "./chunks/registry-BWY8tU_Q.js";
import "./chunks/check-circle-BkiyQkao.js";
import "./chunks/error-CTe8j4Kh.js";
import "./chunks/info-oLiVyFm8.js";
import "./chunks/notifications-CWHZqF6N.js";
import "./chunks/warning-BcdURHAe.js";
import "./chunks/message-CcHFTzYm.js";
import "./chunks/state-C-udOcvX.js";
import "./chunks/bk-icon-CJ2S_vwM.js";
import "./chunks/if-defined-Jy3ojgpy.js";
import "./chunks/link--LWXu_Hm.js";
import "./chunks/layout-C9YVmIWa.js";
import "./chunks/loading-DJ3qrupp.js";
import "./chunks/resolve-length-CwcuUiH_.js";
import "./chunks/anchor-D-2u6MTc.js";
import "./bk-spinner.js";
import "./chunks/shortcuts-CDgliryp.js";
import "./bk-kbd.js";
import "./bk-tooltip.js";
import "./chunks/submit-BFiXnMTZ.js";
import "./chunks/label-DmUQDmlB.js";
import "./bk-button.js";
import "./chunks/own-text-mpZVnMyX.js";
import "./chunks/close-Bk0WdZF6.js";
import { a as e, u as t } from "./chunks/lit-CE6ENMV5.js";
import { i, t as r } from "./chunks/define-DGRS8iyw.js";
import { c, t as a } from "./chunks/i18n-B_REup1t.js";
import { n } from "./chunks/slots-BPZzc_Aq.js";
import { t as s } from "./chunks/styles-BzahBZEO.js";
import "./bk-alert.js";
// dist/i18n/parts/en/components/bk-error-summary.js
c("en", "components/bk-error-summary", {
	errorSummaryEntry: "{label}: {message}",
	errorSummaryHeading: "There is a problem",
	loading: "Loading…"
});
// dist/components/bk-error-summary.js
var o = !1, l = !1;
function u(e) {
	if (typeof e.label == "string" && e.label) return e.label;
	let t = e.labels?.[0];
	if (t) {
		let e = t.cloneNode(!0);
		e.querySelectorAll("[aria-hidden='true']").forEach((e) => e.remove());
		let i = e.textContent?.replace(/\s*\*\s*$/, "").trim();
		if (i) return i;
	}
	return e.getAttribute("aria-label") || e.name || "";
}
var d = class extends i {
	static properties = {
		htmlFor: { attribute: "for" },
		heading: {},
		level: { type: Number },
		entries: { state: !0 }
	};
	i18n = new a(this);
	slots = new n(this);
	internals;
	watched = null;
	pending = 0;
	focusPending = !1;
	attempt = !1;
	attemptTimer = 0;
	wrapped = [];
	constructor() {
		super(), this.internals = this.attachInternals(), this.internals.role = "group", this.htmlFor = "", this.heading = "", this.level = 2, this.entries = [];
	}
	static styles = [s, t`
    :host { display: block; outline: none; }
    :host(:state(empty)) { display: none; }
    :host(:focus-visible:state(key-focus)) bk-alert::part(base) { outline: var(--bk-focus-ring); outline-offset: var(--bk-focus-offset); }
    ul { display: grid; gap: var(--bk-error-summary-gap, var(--bk-space-1)); margin: 0; padding-inline-start: var(--bk-space-4); }
    ul:empty { display: none; }
    a {
      color: var(--bk-error-summary-link-fg, var(--bk-danger-text));
      text-decoration: underline; text-underline-offset: 0.15em; border-radius: var(--bk-radius-xs);
    }
    @media (hover: hover) { a:hover { text-decoration-thickness: 2px; } }
    a:focus-visible { outline: var(--bk-focus-ring); outline-offset: var(--bk-focus-offset); }
  `];
	get form() {
		if (this.htmlFor) {
			let e = this.getRootNode().getElementById?.(this.htmlFor);
			return e instanceof HTMLFormElement ? e : null;
		}
		return this.closest("form");
	}
	connectedCallback() {
		super.connectedCallback(), l || (l = !0, document.addEventListener("keydown", () => o = !0, !0), document.addEventListener("pointerdown", () => o = !1, !0)), this.watch(), !this.watched && document.readyState === "loading" && document.addEventListener("DOMContentLoaded", () => this.watch(), { once: !0 });
	}
	disconnectedCallback() {
		super.disconnectedCallback(), this.unwatch();
	}
	report() {
		return this.entries = this.collect(), this.entries.length;
	}
	clear() {
		this.entries = [];
	}
	willUpdate(e) {
		e.has("htmlFor") && this.isConnected && this.watch();
		let t = this.heading || this.i18n.t("errorSummaryHeading");
		this.internals.ariaLabel = t, !this.entries.length && !this.slots.has("") ? this.internals.states.add("empty") : this.internals.states.delete("empty");
	}
	focus(e) {
		this.hasAttribute("tabindex") || (this.setAttribute("tabindex", "-1"), this.addEventListener("blur", () => this.removeAttribute("tabindex"), { once: !0 })), super.focus(e);
	}
	updated() {
		this.focusPending && (this.focusPending = !1, this.entries.length && (o ? this.internals.states.add("key-focus") : this.internals.states.delete("key-focus"), this.focus({
			preventScroll: !0,
			focusVisible: o
		}), this.scrollIntoView({ block: "nearest" })));
	}
	watch() {
		let e = this.form;
		if (e !== this.watched && (this.unwatch(), this.watched = e, e)) {
			e.addEventListener("invalid", this.onInvalid, !0), e.addEventListener("click", this.onClick, !0), e.addEventListener("keydown", this.onKeydown, !0), e.addEventListener("input", this.onEdit), e.addEventListener("change", this.onEdit), e.addEventListener("submit", this.onSubmit), e.addEventListener("reset", this.onReset);
			for (let t of ["requestSubmit", "reportValidity"]) {
				if (Object.prototype.hasOwnProperty.call(e, t)) continue;
				let i = HTMLFormElement.prototype[t];
				Object.defineProperty(e, t, {
					configurable: !0,
					writable: !0,
					value: (...t) => {
						let r = this.attempt;
						this.attempt = !0;
						try {
							return i.apply(e, t);
						} finally {
							this.attempt = r;
						}
					}
				}), this.wrapped.push(t);
			}
		}
	}
	unwatch() {
		let e = this.watched;
		if (e) {
			e.removeEventListener("invalid", this.onInvalid, !0), e.removeEventListener("click", this.onClick, !0), e.removeEventListener("keydown", this.onKeydown, !0), e.removeEventListener("input", this.onEdit), e.removeEventListener("change", this.onEdit), e.removeEventListener("submit", this.onSubmit), e.removeEventListener("reset", this.onReset);
			for (let t of this.wrapped) delete e[t];
			this.wrapped = [], this.watched = null;
		}
	}
	collect() {
		let e = this.watched ?? this.form;
		if (!e) return [];
		let t = /* @__PURE__ */ new Set(), i = [];
		for (let r of e.elements) if (r.willValidate && r.validity?.valid === !1) {
			if (r.type === "radio" && r.name) {
				if (t.has(r.name)) continue;
				t.add(r.name);
			}
			i.push({
				field: r,
				label: u(r),
				message: r.validationMessage
			});
		}
		return i;
	}
	later(e) {
		clearTimeout(this.pending), this.pending = window.setTimeout(e);
	}
	markAttempt() {
		this.attempt = !0, clearTimeout(this.attemptTimer), this.attemptTimer = window.setTimeout(() => this.attempt = !1);
	}
	onClick = (e) => {
		for (let t of e.composedPath()) {
			if (t === this.watched || !(t instanceof HTMLElement)) break;
			let e = t instanceof HTMLInputElement || t instanceof HTMLButtonElement ? t.type : t.getAttribute("type");
			if (e === "submit" || e === "image" && t instanceof HTMLInputElement) {
				this.markAttempt();
				return;
			}
		}
	};
	onKeydown = (e) => {
		if (e.key !== "Enter" || e.isComposing) return;
		let t = e.composedPath()[0];
		t instanceof HTMLTextAreaElement || t instanceof HTMLElement && t.isContentEditable || this.markAttempt();
	};
	onInvalid = (e) => {
		this.attempt ? (e.preventDefault(), this.later(() => {
			this.entries = this.collect(), this.focusPending = !0;
		})) : this.onEdit();
	};
	onEdit = () => {
		this.entries.length && this.later(() => this.entries = this.collect());
	};
	onSubmit = () => {
		clearTimeout(this.pending), this.entries = [];
	};
	onReset = () => {
		clearTimeout(this.pending), this.entries = [];
	};
	go(e, t) {
		e.preventDefault(), t.focus();
	}
	render() {
		let t = this.heading || this.i18n.t("errorSummaryHeading");
		return e`<bk-alert part="alert" tone="danger" heading=${t} level=${this.level}>
      <ul part="list">${this.entries.map((t) => e`<li><a part="link" href=${t.field.id ? `#${t.field.id}` : "#"}
        @click=${(e) => this.go(e, t.field)}>${t.label ? this.i18n.t("errorSummaryEntry", {
			label: t.label,
			message: t.message
		}) : t.message}</a></li>`)}</ul>
      <slot></slot>
    </bk-alert>`;
	}
};
r("bk-error-summary", d);
export { d as BkErrorSummary };
