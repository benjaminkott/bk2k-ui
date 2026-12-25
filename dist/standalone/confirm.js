import "./chunks/directive-CwRgozUW.js";
import "./chunks/announcer-ChnNRclB.js";
import "./chunks/tokens-yUStV4Ic.js";
import "./chunks/define-bCbYtSG7.js";
import "./chunks/events-CslF_ewR.js";
import "./chunks/rolldown-runtime-BMBA7GOT.js";
import "./chunks/registry-BWY8tU_Q.js";
import "./chunks/check-circle-BkiyQkao.js";
import "./chunks/error-CTe8j4Kh.js";
import "./chunks/info-oLiVyFm8.js";
import "./chunks/notifications-CWHZqF6N.js";
import "./chunks/message-BTPzY4sh.js";
import "./chunks/slots-DwXlEYGR.js";
import "./chunks/state-CaskPMOf.js";
import "./chunks/styles-X0gPQvC3.js";
import "./chunks/bk-icon-ClxGs0Jf.js";
import "./chunks/if-defined-Jy3ojgpy.js";
import "./chunks/link--LWXu_Hm.js";
import "./chunks/loading-Dq5VQUWD.js";
import "./chunks/anchor-C2IuVVOp.js";
import "./bk-spinner.js";
import "./chunks/resolve-length-HQYLQhYW.js";
import "./chunks/shortcuts-CE-5UvY5.js";
import "./bk-kbd.js";
import "./bk-tooltip.js";
import "./chunks/submit-BjBGB8OW.js";
import "./chunks/label-DmUQDmlB.js";
import "./chunks/own-text-mpZVnMyX.js";
import "./chunks/directive-helpers-D1DWc3JQ.js";
import "./chunks/live-ISisUpQe.js";
import "./chunks/counter-Dd77lMWF.js";
import "./chunks/dictation-4ZYfKj3X.js";
import "./chunks/late-TC-mnTcg.js";
import "./chunks/field-DvN_kc6t.js";
import "./chunks/form-control-TlC1uyI7.js";
import "./chunks/text-field-C2em1buc.js";
import "./chunks/mic-CA-L195M.js";
import "./chunks/search-JvoKTUkt.js";
import "./chunks/stop-CkBF7AT2.js";
import "./chunks/visibility-BCKLCZoa.js";
import "./chunks/visibility-off-qyusA7Pv.js";
import "./chunks/command-rZlbOYA9.js";
import "./chunks/scope-fis4cw54.js";
import "./chunks/layout-DFw2MQFo.js";
import "./chunks/description-f66FNSjr.js";
import "./chunks/drag-indicator-DBBsHP0I.js";
import { a as e, n, r as t } from "./chunks/lit-CE6ENMV5.js";
import { t as r } from "./chunks/style-map-BYZZXTL2.js";
import { c, f, l, r as s } from "./chunks/i18n-D3y5_9G0.js";
import "./bk-alert.js";
import "./bk-button.js";
import "./bk-icon-tile.js";
import "./chunks/bk-input-text-BFMDavi4.js";
import "./bk-stack.js";
import "./chunks/bk-dialog-DwUmGPNo.js";
import "./chunks/close-Bk0WdZF6.js";
import "./chunks/warning-BcdURHAe.js";
// dist/i18n/parts/load/components/confirm.js
l("en", "components/confirm", {
	actionFailed: "Cannot complete the action.",
	cancel: "Cancel",
	close: "Close",
	confirm: "Confirm",
	valueRequired: "Enter a value."
}), c("components/confirm", { de: () => import("./chunks/confirm-Db-XC-fs.js") });
// dist/components/confirm.js
function i(t) {
	let r = t.icon ?? (t.danger ? "warning" : void 0);
	return r ? e`<bk-icon-tile slot="start" icon=${r} tone=${t.danger ? "danger" : "neutral"}></bk-icon-tile>` : n;
}
function o(t) {
	if (!t) return n;
	let c = t.trim().split(/\n\s*\n/);
	return e`<bk-stack>${c.map((n) => e`<p style=${r({
		margin: "0",
		overflowWrap: "anywhere"
	})}>${n.split("\n").map((n, t) => t ? e`<br>${n}` : n)}</p>`)}</bk-stack>`;
}
function u(r) {
	let c = document.createElement("div"), l = s(document.body);
	document.body.append(c);
	let u = !1, d = "", a = () => t(e`<bk-dialog size="sm" heading=${r.heading} ?alert=${r.danger} .dismissible=${!u}>
      ${i(r)}${o(r.message)}
      ${d ? e`<bk-alert tone="danger" variant="soft">${d}</bk-alert>` : n}
      <bk-button slot="footer" data-close value="cancel" ?disabled=${u} ?autofocus=${r.danger}>${r.cancelLabel ?? f(l, "cancel")}</bk-button>
      <bk-button slot="footer" ?data-close=${!r.action} value="confirm" ?loading=${u} @click=${r.action ? p : void 0} ?autofocus=${!r.danger} variant="solid" tone=${r.danger ? "danger" : "accent"}>${r.confirmLabel ?? f(l, "confirm")}</bk-button>
    </bk-dialog>`, c), p = async () => {
		if (!u) {
			u = !0, d = "", a();
			try {
				await r.action(), u = !1, a(), m.close("confirm");
			} catch (e) {
				u = !1, d = e instanceof Error && e.message || typeof e == "string" && e || f(l, "actionFailed"), a();
			}
		}
	};
	a();
	let m = c.firstElementChild;
	return new Promise((e) => {
		m.addEventListener("close", (n) => {
			e(n.detail.returnValue === "confirm"), setTimeout(() => c.remove(), 300);
		}, { once: !0 }), m.show();
	});
}
function d(r) {
	let c = document.createElement("div"), l = s(document.body);
	document.body.append(c), t(e`<bk-dialog size="md" heading=${r.heading} ?alert=${r.danger}>
      ${i(r)}${o(r.message)}
      <bk-button slot="footer" data-close value="cancel" ?autofocus=${r.danger}>${r.cancelLabel ?? f(l, "cancel")}</bk-button>
      ${r.choices.map((t) => e`<bk-button slot="footer" data-close value=${`choice:${t.value}`} icon=${t.icon ?? n}>${t.label}</bk-button>`)}
      <bk-button slot="footer" data-close value="confirm" ?autofocus=${!r.danger} variant="solid" tone=${r.danger ? "danger" : "accent"}>${r.confirmLabel ?? f(l, "confirm")}</bk-button>
    </bk-dialog>`, c);
	let u = c.firstElementChild;
	return new Promise((e) => {
		u.addEventListener("close", (n) => {
			let t = n.detail.returnValue ?? "";
			e(t === "confirm" ? "confirm" : t.startsWith("choice:") ? t.slice(7) : null), setTimeout(() => c.remove(), 300);
		}, { once: !0 }), u.show();
	});
}
var a = 0;
function p(r) {
	let c = document.createElement("div"), l = s(document.body), u = `bk-prompt-${++a}`, d, p, m = !1, h = "";
	document.body.append(c);
	let g = () => r.trim === !1 ? d.value : d.value.trim(), _ = async (e) => {
		if (e.preventDefault(), m) return;
		let n = g(), t = r.required !== !1 && !n.trim() ? f(s(d), "valueRequired") : r.validate?.(n) || "";
		if (t) d.setCustomValidity(t), d.reportValidity();
		else {
			if (!r.action) return p.close("confirm");
			m = !0, h = "", y();
			try {
				await r.action(n), m = !1, y(), p.close("confirm");
			} catch (e) {
				m = !1, h = e instanceof Error && e.message || typeof e == "string" && e || f(l, "actionFailed"), y();
			}
		}
	}, v = () => {
		d.setCustomValidity(""), h && (h = "", y());
	}, y = () => t(e`<bk-dialog size="sm" heading=${r.heading} .dismissible=${!m}>
      ${i(r)}
      <bk-stack>
        ${o(r.message)}
        <form id=${u} @submit=${_}>
          <bk-input-text name="value" label=${r.label} hint=${r.hint ?? n} placeholder=${r.placeholder ?? n}
            ?required=${r.required !== !1} ?readonly=${m} autofocus @input=${v}></bk-input-text>
        </form>
        ${h ? e`<bk-alert tone="danger" variant="soft">${h}</bk-alert>` : n}
      </bk-stack>
      <bk-button slot="footer" data-close value="cancel" ?disabled=${m}>${r.cancelLabel ?? f(l, "cancel")}</bk-button>
      <bk-button slot="footer" type="submit" form=${u} ?loading=${m} variant="solid" tone="accent">${r.confirmLabel ?? f(l, "confirm")}</bk-button>
    </bk-dialog>`, c);
	return y(), p = c.firstElementChild, d = c.querySelector("bk-input-text"), d.value = r.value ?? "", new Promise((e) => {
		p.addEventListener("close", (n) => {
			e(n.detail.returnValue === "confirm" ? g() : null), setTimeout(() => c.remove(), 300);
		}, { once: !0 }), p.show(), requestAnimationFrame(() => d.select());
	});
}
export { d as chooseDialog, u as confirmDialog, p as promptDialog };
