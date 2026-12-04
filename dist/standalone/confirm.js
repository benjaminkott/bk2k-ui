import { a as e, n as t, r as n } from "./chunks/lit-CWIsG8Ds.js";
import { a as r, n as i } from "./chunks/i18n-CHlNIJFG.js";
import "./bk-button.js";
import "./bk-icon-tile.js";
import "./chunks/bk-input-text-0ivpAcXD.js";
import "./bk-stack.js";
import "./chunks/bk-dialog-DEfW_9PR.js";
import "./chunks/close-CcDDKPf9.js";
import "./chunks/warning-BxRrPipZ.js";
// dist/components/confirm.js
function a(n) {
	let r = n.icon ?? (n.danger ? "warning" : void 0);
	return r ? e`<bk-icon-tile slot="start" icon=${r} tone=${n.danger ? "danger" : "neutral"}></bk-icon-tile>` : t;
}
function o(n) {
	if (!n) return t;
	let r = n.trim().split(/\n\s*\n/);
	return e`<bk-stack>${r.map((t) => e`<p style="margin:0">${t.split("\n").map((t, n) => n ? e`<br>${t}` : t)}</p>`)}</bk-stack>`;
}
function s(t) {
	let s = document.createElement("div"), c = i(document.body);
	document.body.append(s), n(e`<bk-dialog size="sm" heading=${t.heading} ?alert=${t.danger}>
      ${a(t)}${o(t.message)}
      <bk-button slot="footer" data-close value="cancel" ?autofocus=${t.danger}>${t.cancelLabel ?? r(c, "cancel")}</bk-button>
      <bk-button slot="footer" data-close value="confirm" ?autofocus=${!t.danger} variant="solid" tone=${t.danger ? "danger" : "accent"}>${t.confirmLabel ?? r(c, "confirm")}</bk-button>
    </bk-dialog>`, s);
	let l = s.firstElementChild;
	return new Promise((e) => {
		l.addEventListener("close", (t) => {
			e(t.detail.returnValue === "confirm"), setTimeout(() => s.remove(), 300);
		}, { once: !0 }), l.show();
	});
}
function c(s) {
	let c = document.createElement("div"), l = i(document.body);
	document.body.append(c), n(e`<bk-dialog size="md" heading=${s.heading} ?alert=${s.danger}>
      ${a(s)}${o(s.message)}
      <bk-button slot="footer" data-close value="cancel" ?autofocus=${s.danger}>${s.cancelLabel ?? r(l, "cancel")}</bk-button>
      ${s.choices.map((n) => e`<bk-button slot="footer" data-close value=${`choice:${n.value}`} icon=${n.icon ?? t}>${n.label}</bk-button>`)}
      <bk-button slot="footer" data-close value="confirm" ?autofocus=${!s.danger} variant="solid" tone=${s.danger ? "danger" : "accent"}>${s.confirmLabel ?? r(l, "confirm")}</bk-button>
    </bk-dialog>`, c);
	let u = c.firstElementChild;
	return new Promise((e) => {
		u.addEventListener("close", (t) => {
			let n = t.detail.returnValue ?? "";
			e(n === "confirm" ? "confirm" : n.startsWith("choice:") ? n.slice(7) : null), setTimeout(() => c.remove(), 300);
		}, { once: !0 }), u.show();
	});
}
var l = 0;
function u(s) {
	let c = document.createElement("div"), u = i(document.body), d = `bk-prompt-${++l}`;
	document.body.append(c), n(e`<bk-dialog size="sm" heading=${s.heading}>
      ${a(s)}
      <bk-stack>
        ${o(s.message)}
        <form id=${d} @submit=${(e) => {
		e.preventDefault(), c.firstElementChild.close("confirm");
	}}>
          <bk-input-text name="value" label=${s.label} hint=${s.hint ?? t} placeholder=${s.placeholder ?? t}
            .value=${s.value ?? ""} ?required=${s.required !== !1} autofocus></bk-input-text>
        </form>
      </bk-stack>
      <bk-button slot="footer" data-close value="cancel">${s.cancelLabel ?? r(u, "cancel")}</bk-button>
      <bk-button slot="footer" type="submit" form=${d} variant="solid" tone="accent">${s.confirmLabel ?? r(u, "confirm")}</bk-button>
    </bk-dialog>`, c);
	let f = c.firstElementChild, p = c.querySelector("bk-input-text");
	return new Promise((e) => {
		f.addEventListener("close", (t) => {
			e(t.detail.returnValue === "confirm" ? p.value : null), setTimeout(() => c.remove(), 300);
		}, { once: !0 }), f.show(), requestAnimationFrame(() => p.select?.());
	});
}
export { c as chooseDialog, s as confirmDialog, u as promptDialog };
