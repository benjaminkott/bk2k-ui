import { a as e, l as t, n, r, t as i } from "./lit-CWIsG8Ds.js";
import { a, n as o, t as s } from "./i18n-CHlNIJFG.js";
import { t as c } from "./define-Ds9vvTxJ.js";
import "../bk-button.js";
import "../bk-icon-tile.js";
import "./bk-input-text-ChlmL0_n.js";
import "../bk-stack.js";
import "./bk-dialog-Bh7SXbIH.js";
import "./close-CcDDKPf9.js";
import "./warning-BxRrPipZ.js";
// dist/components/confirm.js
function l(t) {
	let r = t.icon ?? (t.danger ? "warning" : void 0);
	return r ? e`<bk-icon-tile slot="start" icon=${r} tone=${t.danger ? "danger" : "neutral"}></bk-icon-tile>` : n;
}
function u(t) {
	if (!t) return n;
	let r = t.trim().split(/\n\s*\n/);
	return e`<bk-stack>${r.map((t) => e`<p style="margin:0">${t.split("\n").map((t, n) => n ? e`<br>${t}` : t)}</p>`)}</bk-stack>`;
}
function d(t) {
	let n = document.createElement("div"), i = o(document.body);
	document.body.append(n), r(e`<bk-dialog size="sm" heading=${t.heading} ?alert=${t.danger}>
      ${l(t)}${u(t.message)}
      <bk-button slot="footer" data-close value="cancel" ?autofocus=${t.danger}>${t.cancelLabel ?? a(i, "cancel")}</bk-button>
      <bk-button slot="footer" data-close value="confirm" ?autofocus=${!t.danger} variant="solid" tone=${t.danger ? "danger" : "accent"}>${t.confirmLabel ?? a(i, "confirm")}</bk-button>
    </bk-dialog>`, n);
	let s = n.firstElementChild;
	return new Promise((e) => {
		s.addEventListener("close", (t) => {
			e(t.detail.returnValue === "confirm"), setTimeout(() => n.remove(), 300);
		}, { once: !0 }), s.show();
	});
}
function f(t) {
	let i = document.createElement("div"), s = o(document.body);
	document.body.append(i), r(e`<bk-dialog size="md" heading=${t.heading} ?alert=${t.danger}>
      ${l(t)}${u(t.message)}
      <bk-button slot="footer" data-close value="cancel" ?autofocus=${t.danger}>${t.cancelLabel ?? a(s, "cancel")}</bk-button>
      ${t.choices.map((t) => e`<bk-button slot="footer" data-close value=${`choice:${t.value}`} icon=${t.icon ?? n}>${t.label}</bk-button>`)}
      <bk-button slot="footer" data-close value="confirm" ?autofocus=${!t.danger} variant="solid" tone=${t.danger ? "danger" : "accent"}>${t.confirmLabel ?? a(s, "confirm")}</bk-button>
    </bk-dialog>`, i);
	let c = i.firstElementChild;
	return new Promise((e) => {
		c.addEventListener("close", (t) => {
			let n = t.detail.returnValue ?? "";
			e(n === "confirm" ? "confirm" : n.startsWith("choice:") ? n.slice(7) : null), setTimeout(() => i.remove(), 300);
		}, { once: !0 }), c.show();
	});
}
var p = 0;
function m(t) {
	let i = document.createElement("div"), s = o(document.body), c = `bk-prompt-${++p}`;
	document.body.append(i), r(e`<bk-dialog size="sm" heading=${t.heading}>
      ${l(t)}
      <bk-stack>
        ${u(t.message)}
        <form id=${c} @submit=${(e) => {
		e.preventDefault(), i.firstElementChild.close("confirm");
	}}>
          <bk-input-text name="value" label=${t.label} hint=${t.hint ?? n} placeholder=${t.placeholder ?? n}
            .value=${t.value ?? ""} ?required=${t.required !== !1} autofocus></bk-input-text>
        </form>
      </bk-stack>
      <bk-button slot="footer" data-close value="cancel">${t.cancelLabel ?? a(s, "cancel")}</bk-button>
      <bk-button slot="footer" type="submit" form=${c} variant="solid" tone="accent">${t.confirmLabel ?? a(s, "confirm")}</bk-button>
    </bk-dialog>`, i);
	let d = i.firstElementChild, f = i.querySelector("bk-input-text");
	return new Promise((e) => {
		d.addEventListener("close", (t) => {
			e(t.detail.returnValue === "confirm" ? f.value : null), setTimeout(() => i.remove(), 300);
		}, { once: !0 }), d.show(), requestAnimationFrame(() => f.select?.());
	});
}
// dist/components/bk-form-guard.js
function h(e) {
	if (e instanceof HTMLInputElement) switch (e.type) {
		case "hidden":
		case "submit":
		case "button":
		case "reset":
		case "image": return !1;
		case "file": return (e.files?.length ?? 0) > 0;
		case "checkbox":
		case "radio": return e.checked !== e.defaultChecked;
		default: return e.value !== e.defaultValue;
	}
	return e instanceof HTMLTextAreaElement ? e.value !== e.defaultValue : e instanceof HTMLSelectElement && [...e.options].some((e) => e.selected !== e.defaultSelected);
}
function g(e) {
	for (let t of e.elements) if (t.localName.includes("-")) {
		if (t.dirty) return !0;
	} else if (h(t)) return !0;
	return !1;
}
function _(e, t = {}) {
	let n = !1, r = !1, i = !1, s = () => !n && g(e), c = () => {
		if (t.confirm) return t.confirm();
		let n = o(e);
		return d({
			heading: a(n, "unsavedHeading"),
			message: a(n, "unsavedMessage"),
			confirmLabel: a(n, "discardChanges"),
			cancelLabel: a(n, "keepEditing"),
			danger: !0
		});
	}, l = (e) => {
		s() && (e.preventDefault(), e.returnValue = "");
	}, u = () => {
		let e = s();
		e && !r ? window.addEventListener("beforeunload", l) : !e && r && window.removeEventListener("beforeunload", l), r = e, e !== i && (i = e, t.onChange?.(e));
	}, f = () => setTimeout(u, 0), p = () => {
		n = !1, r ||= (window.addEventListener("beforeunload", l), !0), f();
	}, m = () => {
		n = !0, f();
	};
	e.addEventListener("input", p), e.addEventListener("change", p), e.addEventListener("submit", m), e.addEventListener("reset", f);
	let h = window.navigation, _ = (e) => {
		let t = e;
		if (!s() || !t.cancelable || t.hashChange || t.downloadRequest !== null || t.navigationType === "traverse" || t.navigationType === "reload") return;
		t.preventDefault();
		let r = t.destination.url, i = t.navigationType === "replace" ? "replace" : "push";
		c().then((e) => {
			e && (n = !0, u(), h?.navigate(r, { history: i }));
		});
	};
	h?.addEventListener("navigate", _);
	let v = e.closest("bk-dialog, bk-drawer"), y = (t) => {
		t.target === v && s() && (t.preventDefault(), c().then((t) => {
			t && (n = !0, e.reset(), u(), v?.close(""));
		}));
	};
	return v?.addEventListener("cancel", y), u(), {
		get dirty() {
			return s();
		},
		markClean() {
			n = !0, u();
		},
		destroy() {
			window.removeEventListener("beforeunload", l), e.removeEventListener("input", p), e.removeEventListener("change", p), e.removeEventListener("submit", m), e.removeEventListener("reset", f), h?.removeEventListener("navigate", _), v?.removeEventListener("cancel", y);
		}
	};
}
var v = class extends i {
	static properties = {
		dirty: {
			type: Boolean,
			reflect: !0
		},
		heading: {},
		message: {},
		discardLabel: { attribute: "discard-label" },
		keepLabel: { attribute: "keep-label" },
		disabled: {
			type: Boolean,
			reflect: !0
		}
	};
	i18n = new s(this);
	handle;
	watched;
	constructor() {
		super(), this.dirty = !1, this.heading = "", this.message = "", this.discardLabel = "", this.keepLabel = "", this.disabled = !1;
	}
	static styles = t`:host { display: contents; } :host([hidden]) { display: none; }`;
	get form() {
		return this.querySelector("form");
	}
	markClean() {
		this.handle?.markClean();
	}
	disconnectedCallback() {
		super.disconnectedCallback(), this.release();
	}
	release() {
		this.handle?.destroy(), this.handle = void 0, this.watched = void 0;
	}
	attach() {
		let e = this.disabled ? null : this.form;
		e !== this.watched && (this.release(), e && (this.watched = e, this.handle = _(e, {
			onChange: (e) => {
				this.dirty = e;
			},
			confirm: () => d({
				heading: this.heading || this.i18n.t("unsavedHeading"),
				message: this.message || this.i18n.t("unsavedMessage"),
				confirmLabel: this.discardLabel || this.i18n.t("discardChanges"),
				cancelLabel: this.keepLabel || this.i18n.t("keepEditing"),
				danger: !0
			})
		})));
	}
	updated(e) {
		super.updated(e), this.attach();
	}
	render() {
		return e`<slot @slotchange=${() => this.attach()}></slot>`;
	}
};
c("bk-form-guard", v);
export { d as a, f as i, g as n, m as o, _ as r, v as t };
