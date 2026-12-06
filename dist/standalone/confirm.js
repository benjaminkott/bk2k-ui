import { a as e, n as t, r as n } from "./chunks/lit-D8x-qXgH.js";
import { t as r } from "./chunks/style-map-BMvn17E7.js";
import { o as i, r as a } from "./chunks/i18n-DFfGgd3d.js";
import "./bk-alert.js";
import "./bk-button.js";
import "./bk-icon-tile.js";
import "./chunks/bk-input-text-VSE_2k4q.js";
import "./bk-stack.js";
import "./chunks/bk-dialog-BkClHO7s.js";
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
function c(r) {
	let c = document.createElement("div"), l = a(document.body);
	document.body.append(c);
	let u = !1, d = "", f = () => e`<bk-dialog size="sm" heading=${r.heading} ?alert=${r.danger} .dismissible=${!u}>
      ${o(r)}${s(r.message)}
      ${d ? e`<bk-alert tone="danger" variant="soft">${d}</bk-alert>` : t}
      <bk-button slot="footer" data-close value="cancel" ?disabled=${u} ?autofocus=${r.danger}>${r.cancelLabel ?? i(l, "cancel")}</bk-button>
      <bk-button slot="footer" ?data-close=${!r.action} value="confirm" ?loading=${u} @click=${r.action ? m : void 0} ?autofocus=${!r.danger} variant="solid" tone=${r.danger ? "danger" : "accent"}>${r.confirmLabel ?? i(l, "confirm")}</bk-button>
    </bk-dialog>`, p = () => n(f(), c), m = async () => {
		if (!u) {
			u = !0, d = "", p();
			try {
				await r.action(), u = !1, p(), h.close("confirm");
			} catch (e) {
				u = !1, d = e instanceof Error && e.message || typeof e == "string" && e || i(l, "actionFailed"), p();
			}
		}
	};
	p();
	let h = c.firstElementChild;
	return new Promise((e) => {
		h.addEventListener("close", (t) => {
			e(t.detail.returnValue === "confirm"), setTimeout(() => c.remove(), 300);
		}, { once: !0 }), h.show();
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
