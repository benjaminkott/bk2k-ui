import "./chunks/directive-CwRgozUW.js";
import "./chunks/announcer-6tMlCOq1.js";
import "./chunks/tokens-DG-CTQUZ.js";
import "./chunks/define-DLf_4gxE.js";
import "./chunks/events-CslF_ewR.js";
import "./chunks/rolldown-runtime-BMBA7GOT.js";
import "./chunks/registry-BTiSxoP0.js";
import "./chunks/check-circle-DYcaKS5n.js";
import "./chunks/error-BWRRZUg8.js";
import "./chunks/info-DxwIeCXS.js";
import "./chunks/notifications-BeOyqamh.js";
import "./chunks/message-T-CB1ZA7.js";
import "./chunks/slots-KIBWtW6G.js";
import "./chunks/state-D6tbJjnn.js";
import "./chunks/styles-R5Ao6OjN.js";
import "./chunks/bk-icon-4h4PQF9W.js";
import "./chunks/if-defined-z_20pBRr.js";
import "./chunks/link-B4wBIz9J.js";
import "./chunks/loading-B37QBUkv.js";
import "./chunks/anchor-CNX3nt2F.js";
import "./bk-spinner.js";
import "./chunks/resolve-length-CoBb_GtV.js";
import "./chunks/shortcuts-D7-yA44n.js";
import "./bk-kbd.js";
import "./bk-tooltip.js";
import "./chunks/submit-BjBGB8OW.js";
import "./chunks/label-cokyRPHN.js";
import "./chunks/own-text-mpZVnMyX.js";
import "./chunks/directive-helpers-BWELZlCh.js";
import "./chunks/live-CgLyfc6z.js";
import "./chunks/field-DkBkSgJI.js";
import "./chunks/form-control-D2cms1F3.js";
import "./chunks/text-field-cJ-b2mq0.js";
import "./chunks/search-Cm9mOqRy.js";
import "./chunks/visibility-DFNni3bx.js";
import "./chunks/visibility-off-urFZQ4oB.js";
import "./chunks/command-DsBfHD9-.js";
import "./chunks/scope-UAEmtow1.js";
import "./chunks/description-DXoJ8atg.js";
import "./chunks/drag-indicator--UOafVoi.js";
import { a as e, n as t, r as n } from "./chunks/lit-D8x-qXgH.js";
import { t as r } from "./chunks/style-map-BMvn17E7.js";
import { c as i, f as a, l as o, r as s } from "./chunks/i18n-C25ICsGB.js";
import "./bk-alert.js";
import "./bk-button.js";
import "./bk-icon-tile.js";
import "./chunks/bk-input-text-BjuTgHfb.js";
import "./bk-stack.js";
import "./chunks/bk-dialog-DMEg-N40.js";
import "./chunks/close-CcDDKPf9.js";
import "./chunks/warning-BxRrPipZ.js";
// dist/i18n/parts/load/components/confirm.js
o("en", "components/confirm", {
	actionFailed: "Cannot complete the action.",
	cancel: "Cancel",
	close: "Close",
	confirm: "Confirm",
	valueRequired: "Enter a value."
}), i("components/confirm", { de: () => import("./chunks/confirm-BklqmSvt.js") });
// dist/components/confirm.js
function c(n) {
	let r = n.icon ?? (n.danger ? "warning" : void 0);
	return r ? e`<bk-icon-tile slot="start" icon=${r} tone=${n.danger ? "danger" : "neutral"}></bk-icon-tile>` : t;
}
function l(n) {
	if (!n) return t;
	let i = n.trim().split(/\n\s*\n/);
	return e`<bk-stack>${i.map((t) => e`<p style=${r({ margin: "0" })}>${t.split("\n").map((t, n) => n ? e`<br>${t}` : t)}</p>`)}</bk-stack>`;
}
function u(r) {
	let i = document.createElement("div"), o = s(document.body);
	document.body.append(i);
	let u = !1, d = "", f = () => e`<bk-dialog size="sm" heading=${r.heading} ?alert=${r.danger} .dismissible=${!u}>
      ${c(r)}${l(r.message)}
      ${d ? e`<bk-alert tone="danger" variant="soft">${d}</bk-alert>` : t}
      <bk-button slot="footer" data-close value="cancel" ?disabled=${u} ?autofocus=${r.danger}>${r.cancelLabel ?? a(o, "cancel")}</bk-button>
      <bk-button slot="footer" ?data-close=${!r.action} value="confirm" ?loading=${u} @click=${r.action ? m : void 0} ?autofocus=${!r.danger} variant="solid" tone=${r.danger ? "danger" : "accent"}>${r.confirmLabel ?? a(o, "confirm")}</bk-button>
    </bk-dialog>`, p = () => n(f(), i), m = async () => {
		if (!u) {
			u = !0, d = "", p();
			try {
				await r.action(), u = !1, p(), h.close("confirm");
			} catch (e) {
				u = !1, d = e instanceof Error && e.message || typeof e == "string" && e || a(o, "actionFailed"), p();
			}
		}
	};
	p();
	let h = i.firstElementChild;
	return new Promise((e) => {
		h.addEventListener("close", (t) => {
			e(t.detail.returnValue === "confirm"), setTimeout(() => i.remove(), 300);
		}, { once: !0 }), h.show();
	});
}
function d(r) {
	let i = document.createElement("div"), o = s(document.body);
	document.body.append(i), n(e`<bk-dialog size="md" heading=${r.heading} ?alert=${r.danger}>
      ${c(r)}${l(r.message)}
      <bk-button slot="footer" data-close value="cancel" ?autofocus=${r.danger}>${r.cancelLabel ?? a(o, "cancel")}</bk-button>
      ${r.choices.map((n) => e`<bk-button slot="footer" data-close value=${`choice:${n.value}`} icon=${n.icon ?? t}>${n.label}</bk-button>`)}
      <bk-button slot="footer" data-close value="confirm" ?autofocus=${!r.danger} variant="solid" tone=${r.danger ? "danger" : "accent"}>${r.confirmLabel ?? a(o, "confirm")}</bk-button>
    </bk-dialog>`, i);
	let u = i.firstElementChild;
	return new Promise((e) => {
		u.addEventListener("close", (t) => {
			let n = t.detail.returnValue ?? "";
			e(n === "confirm" ? "confirm" : n.startsWith("choice:") ? n.slice(7) : null), setTimeout(() => i.remove(), 300);
		}, { once: !0 }), u.show();
	});
}
var f = 0;
function p(r) {
	let i = document.createElement("div"), o = s(document.body), u = `bk-prompt-${++f}`, d;
	document.body.append(i);
	let p = () => r.trim === !1 ? d.value : d.value.trim();
	n(e`<bk-dialog size="sm" heading=${r.heading}>
      ${c(r)}
      <bk-stack>
        ${l(r.message)}
        <form id=${u} @submit=${(e) => {
		e.preventDefault();
		let t = p(), n = r.required !== !1 && !t.trim() ? a(s(d), "valueRequired") : r.validate?.(t) || "";
		n ? (d.setCustomValidity(n), d.reportValidity()) : i.firstElementChild.close("confirm");
	}}>
          <bk-input-text name="value" label=${r.label} hint=${r.hint ?? t} placeholder=${r.placeholder ?? t}
            .value=${r.value ?? ""} ?required=${r.required !== !1} autofocus @input=${() => d.setCustomValidity("")}></bk-input-text>
        </form>
      </bk-stack>
      <bk-button slot="footer" data-close value="cancel">${r.cancelLabel ?? a(o, "cancel")}</bk-button>
      <bk-button slot="footer" type="submit" form=${u} variant="solid" tone="accent">${r.confirmLabel ?? a(o, "confirm")}</bk-button>
    </bk-dialog>`, i);
	let m = i.firstElementChild;
	return d = i.querySelector("bk-input-text"), new Promise((e) => {
		m.addEventListener("close", (t) => {
			e(t.detail.returnValue === "confirm" ? p() : null), setTimeout(() => i.remove(), 300);
		}, { once: !0 }), m.show(), requestAnimationFrame(() => d.select());
	});
}
export { d as chooseDialog, u as confirmDialog, p as promptDialog };
