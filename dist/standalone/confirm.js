import { a as e, n as t, r as n } from "./chunks/lit-CWIsG8Ds.js";
import { t as r } from "./chunks/style-map-DYRK0EXY.js";
import { a as i, n as a } from "./chunks/i18n-CEhOMRwM.js";
import "./bk-button.js";
import "./bk-icon-tile.js";
import "./chunks/bk-input-text-HXkxIR0S.js";
import "./bk-stack.js";
import "./chunks/bk-dialog-CmX5AEiP.js";
import "./chunks/close-CcDDKPf9.js";
import "./chunks/warning-BxRrPipZ.js";
// dist/components/confirm.js
function o(n) {
	let r = n.icon ?? (n.danger ? "warning" : void 0);
	return r ? e`<bk-icon-tile slot="start" icon=${r} tone=${n.danger ? "danger" : "neutral"}></bk-icon-tile>` : t;
}
function s(n) {
	if (!n) return t;
	let i = n.trim().split(/\n\s*\n/);
	return e`<bk-stack>${i.map((t) => e`<p style=${r({ margin: "0" })}>${t.split("\n").map((t, n) => n ? e`<br>${t}` : t)}</p>`)}</bk-stack>`;
}
function c(t) {
	let r = document.createElement("div"), c = a(document.body);
	document.body.append(r), n(e`<bk-dialog size="sm" heading=${t.heading} ?alert=${t.danger}>
      ${o(t)}${s(t.message)}
      <bk-button slot="footer" data-close value="cancel" ?autofocus=${t.danger}>${t.cancelLabel ?? i(c, "cancel")}</bk-button>
      <bk-button slot="footer" data-close value="confirm" ?autofocus=${!t.danger} variant="solid" tone=${t.danger ? "danger" : "accent"}>${t.confirmLabel ?? i(c, "confirm")}</bk-button>
    </bk-dialog>`, r);
	let l = r.firstElementChild;
	return new Promise((e) => {
		l.addEventListener("close", (t) => {
			e(t.detail.returnValue === "confirm"), setTimeout(() => r.remove(), 300);
		}, { once: !0 }), l.show();
	});
}
function l(r) {
	let c = document.createElement("div"), l = a(document.body);
	document.body.append(c), n(e`<bk-dialog size="md" heading=${r.heading} ?alert=${r.danger}>
      ${o(r)}${s(r.message)}
      <bk-button slot="footer" data-close value="cancel" ?autofocus=${r.danger}>${r.cancelLabel ?? i(l, "cancel")}</bk-button>
      ${r.choices.map((n) => e`<bk-button slot="footer" data-close value=${`choice:${n.value}`} icon=${n.icon ?? t}>${n.label}</bk-button>`)}
      <bk-button slot="footer" data-close value="confirm" ?autofocus=${!r.danger} variant="solid" tone=${r.danger ? "danger" : "accent"}>${r.confirmLabel ?? i(l, "confirm")}</bk-button>
    </bk-dialog>`, c);
	let u = c.firstElementChild;
	return new Promise((e) => {
		u.addEventListener("close", (t) => {
			let n = t.detail.returnValue ?? "";
			e(n === "confirm" ? "confirm" : n.startsWith("choice:") ? n.slice(7) : null), setTimeout(() => c.remove(), 300);
		}, { once: !0 }), u.show();
	});
}
var u = 0;
function d(r) {
	let c = document.createElement("div"), l = a(document.body), d = `bk-prompt-${++u}`, f;
	document.body.append(c);
	let p = () => r.trim === !1 ? f.value : f.value.trim();
	n(e`<bk-dialog size="sm" heading=${r.heading}>
      ${o(r)}
      <bk-stack>
        ${s(r.message)}
        <form id=${d} @submit=${(e) => {
		e.preventDefault();
		let t = p(), n = r.required !== !1 && !t.trim() ? i(a(f), "valueRequired") : r.validate?.(t) || "";
		n ? (f.setCustomValidity(n), f.reportValidity()) : c.firstElementChild.close("confirm");
	}}>
          <bk-input-text name="value" label=${r.label} hint=${r.hint ?? t} placeholder=${r.placeholder ?? t}
            .value=${r.value ?? ""} ?required=${r.required !== !1} autofocus @input=${() => f.setCustomValidity("")}></bk-input-text>
        </form>
      </bk-stack>
      <bk-button slot="footer" data-close value="cancel">${r.cancelLabel ?? i(l, "cancel")}</bk-button>
      <bk-button slot="footer" type="submit" form=${d} variant="solid" tone="accent">${r.confirmLabel ?? i(l, "confirm")}</bk-button>
    </bk-dialog>`, c);
	let m = c.firstElementChild;
	return f = c.querySelector("bk-input-text"), new Promise((e) => {
		m.addEventListener("close", (t) => {
			e(t.detail.returnValue === "confirm" ? p() : null), setTimeout(() => c.remove(), 300);
		}, { once: !0 }), m.show(), requestAnimationFrame(() => f.select());
	});
}
export { l as chooseDialog, c as confirmDialog, d as promptDialog };
