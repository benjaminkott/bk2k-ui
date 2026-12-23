import "./chunks/directive-CwRgozUW.js";
import "./chunks/announcer-6tMlCOq1.js";
import "./chunks/tokens-CMJc0nX-.js";
import "./chunks/define-C0eNrWwq.js";
import "./chunks/events-CslF_ewR.js";
import "./chunks/rolldown-runtime-BMBA7GOT.js";
import "./chunks/registry-CABGb7ur.js";
import "./chunks/check-circle-k0QIGYbC.js";
import "./chunks/error-VFmU_dyR.js";
import "./chunks/info-Cb2yzy2W.js";
import "./chunks/notifications-CDYCfPBF.js";
import "./chunks/message-BVL5kx6B.js";
import "./chunks/slots-BtFY2vtW.js";
import "./chunks/state-Dlor7ZAx.js";
import "./chunks/styles-QZza-cKi.js";
import "./chunks/bk-icon-S07KCBiH.js";
import "./chunks/if-defined-Cl56BkEC.js";
import "./chunks/link--LWXu_Hm.js";
import "./chunks/loading-D_ZNj2WS.js";
import "./chunks/anchor-CTm-xIGo.js";
import "./bk-spinner.js";
import "./chunks/resolve-length-BB4vMBTX.js";
import "./chunks/shortcuts-B95c3xJg.js";
import "./bk-kbd.js";
import "./bk-tooltip.js";
import "./chunks/submit-BjBGB8OW.js";
import "./chunks/label-Cuj7cYQj.js";
import "./chunks/own-text-mpZVnMyX.js";
import "./chunks/directive-helpers-C4vAJHj5.js";
import "./chunks/live-Cp7PpI3U.js";
import "./chunks/counter-x-tcrjcZ.js";
import "./chunks/dictation-BC6kj0Z7.js";
import "./chunks/late-DPCOhvZi.js";
import "./chunks/field-Dju4ZVjT.js";
import "./chunks/form-control-DprpWYED.js";
import "./chunks/text-field-CKVEMEuH.js";
import "./chunks/mic-CPhzOPNU.js";
import "./chunks/search-Chl_61WE.js";
import "./chunks/stop-BcX0bdO0.js";
import "./chunks/visibility-CJ-I0AYq.js";
import "./chunks/visibility-off-BhBOA_mj.js";
import "./chunks/command-rZlbOYA9.js";
import "./chunks/scope-DQL8ZmwS.js";
import "./chunks/description-D14tq06x.js";
import "./chunks/drag-indicator-DKp0GMjT.js";
import { a as e, n as t, r as n } from "./chunks/lit-DhzMfPbw.js";
import { t as r } from "./chunks/style-map-B97Ikipr.js";
import { c as i, f as a, l as o, r as s } from "./chunks/i18n-Bmm0-lrE.js";
import "./bk-alert.js";
import "./bk-button.js";
import "./bk-icon-tile.js";
import "./chunks/bk-input-text-Cxm3jutJ.js";
import "./bk-stack.js";
import "./chunks/bk-dialog-BSg9Olxr.js";
import "./chunks/close-ARPw07wz.js";
import "./chunks/warning-Bdzw586k.js";
// dist/i18n/parts/load/components/confirm.js
o("en", "components/confirm", {
	actionFailed: "Cannot complete the action.",
	cancel: "Cancel",
	close: "Close",
	confirm: "Confirm",
	valueRequired: "Enter a value."
}), i("components/confirm", { de: () => import("./chunks/confirm-jX1E0t-k.js") });
// dist/components/confirm.js
function c(n) {
	let r = n.icon ?? (n.danger ? "warning" : void 0);
	return r ? e`<bk-icon-tile slot="start" icon=${r} tone=${n.danger ? "danger" : "neutral"}></bk-icon-tile>` : t;
}
function l(n) {
	if (!n) return t;
	let i = n.trim().split(/\n\s*\n/);
	return e`<bk-stack>${i.map((t) => e`<p style=${r({
		margin: "0",
		overflowWrap: "anywhere"
	})}>${t.split("\n").map((t, n) => n ? e`<br>${t}` : t)}</p>`)}</bk-stack>`;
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
	let i = document.createElement("div"), o = s(document.body), u = `bk-prompt-${++f}`, d, p, m = !1, h = "";
	document.body.append(i);
	let g = () => r.trim === !1 ? d.value : d.value.trim(), _ = async (e) => {
		if (e.preventDefault(), m) return;
		let t = g(), n = r.required !== !1 && !t.trim() ? a(s(d), "valueRequired") : r.validate?.(t) || "";
		if (n) d.setCustomValidity(n), d.reportValidity();
		else {
			if (!r.action) return p.close("confirm");
			m = !0, h = "", b();
			try {
				await r.action(t), m = !1, b(), p.close("confirm");
			} catch (e) {
				m = !1, h = e instanceof Error && e.message || typeof e == "string" && e || a(o, "actionFailed"), b();
			}
		}
	}, v = () => {
		d.setCustomValidity(""), h && (h = "", b());
	}, y = () => e`<bk-dialog size="sm" heading=${r.heading} .dismissible=${!m}>
      ${c(r)}
      <bk-stack>
        ${l(r.message)}
        <form id=${u} @submit=${_}>
          <bk-input-text name="value" label=${r.label} hint=${r.hint ?? t} placeholder=${r.placeholder ?? t}
            ?required=${r.required !== !1} ?readonly=${m} autofocus @input=${v}></bk-input-text>
        </form>
        ${h ? e`<bk-alert tone="danger" variant="soft">${h}</bk-alert>` : t}
      </bk-stack>
      <bk-button slot="footer" data-close value="cancel" ?disabled=${m}>${r.cancelLabel ?? a(o, "cancel")}</bk-button>
      <bk-button slot="footer" type="submit" form=${u} ?loading=${m} variant="solid" tone="accent">${r.confirmLabel ?? a(o, "confirm")}</bk-button>
    </bk-dialog>`, b = () => n(y(), i);
	return b(), p = i.firstElementChild, d = i.querySelector("bk-input-text"), d.value = r.value ?? "", new Promise((e) => {
		p.addEventListener("close", (t) => {
			e(t.detail.returnValue === "confirm" ? g() : null), setTimeout(() => i.remove(), 300);
		}, { once: !0 }), p.show(), requestAnimationFrame(() => d.select());
	});
}
export { d as chooseDialog, u as confirmDialog, p as promptDialog };
