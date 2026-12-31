import "./chunks/directive-CwRgozUW.js";
import "./chunks/tokens-B-dk20vn.js";
import "./chunks/define-DGRS8iyw.js";
import "./chunks/announcer-ChnNRclB.js";
import "./chunks/events-CslF_ewR.js";
import "./chunks/rolldown-runtime-BMBA7GOT.js";
import "./chunks/registry-BWY8tU_Q.js";
import "./chunks/check-circle-BkiyQkao.js";
import "./chunks/error-CTe8j4Kh.js";
import "./chunks/info-oLiVyFm8.js";
import "./chunks/notifications-CWHZqF6N.js";
import "./chunks/message-CcHFTzYm.js";
import "./chunks/slots-BPZzc_Aq.js";
import "./chunks/state-C-udOcvX.js";
import "./chunks/styles-BzahBZEO.js";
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
import "./chunks/own-text-mpZVnMyX.js";
import "./chunks/directive-helpers-D1DWc3JQ.js";
import "./chunks/live-ISisUpQe.js";
import "./chunks/same-data-Cn9XjJGn.js";
import "./chunks/counter-DSXV31aH.js";
import "./chunks/dictation-CEq-RQbu.js";
import "./chunks/late-Czs2vxvw.js";
import "./chunks/grid-step-BLtfN_eZ.js";
import "./chunks/results-keys-BBXDbyPc.js";
import "./chunks/field-DvN_kc6t.js";
import "./chunks/form-control-6Z_JN_KC.js";
import "./chunks/text-field-CxZr2V37.js";
import "./chunks/mic-CA-L195M.js";
import "./chunks/search-JvoKTUkt.js";
import "./chunks/stop-CkBF7AT2.js";
import "./chunks/visibility-BCKLCZoa.js";
import "./chunks/visibility-off-qyusA7Pv.js";
import "./chunks/first-focus-BWNeTXOY.js";
import "./chunks/command-DsBfHD9-.js";
import "./chunks/scope-CMT3wj2Y.js";
import "./chunks/description-f66FNSjr.js";
import "./chunks/drag-indicator-DBBsHP0I.js";
import { a as e, n, r as t } from "./chunks/lit-CE6ENMV5.js";
import { t as r } from "./chunks/style-map-BYZZXTL2.js";
import { c, d, r as o } from "./chunks/i18n-B_REup1t.js";
import "./bk-alert.js";
import "./bk-button.js";
import "./bk-icon-tile.js";
import "./chunks/bk-input-text-uAXsV6_p.js";
import "./bk-stack.js";
import "./chunks/bk-dialog-tgBRxEC8.js";
import "./chunks/close-Bk0WdZF6.js";
import "./chunks/warning-BcdURHAe.js";
// dist/i18n/parts/en/components/confirm.js
c("en", "components/confirm", {
	actionFailed: "Cannot complete the action.",
	cancel: "Cancel",
	close: "Close",
	confirm: "Confirm",
	valueRequired: "Enter a value."
});
// dist/components/confirm.js
function s(t) {
	let r = t.icon ?? (t.danger ? "warning" : void 0);
	return r ? e`<bk-icon-tile slot="start" icon=${r} tone=${t.danger ? "danger" : "neutral"}></bk-icon-tile>` : n;
}
function i(t) {
	if (!t) return n;
	let c = t.trim().split(/\n\s*\n/);
	return e`<bk-stack>${c.map((n) => e`<p style=${r({
		margin: "0",
		overflowWrap: "anywhere"
	})}>${n.split("\n").map((n, t) => t ? e`<br>${n}` : n)}</p>`)}</bk-stack>`;
}
function l(r) {
	let c = document.createElement("div"), l = o(document.body);
	document.body.append(c);
	let u = !1, a = "", f = () => t(e`<bk-dialog size="sm" heading=${r.heading} ?alert=${r.danger} .dismissible=${!u}>
      ${s(r)}${i(r.message)}
      ${a ? e`<bk-alert tone="danger" variant="soft">${a}</bk-alert>` : n}
      <bk-button slot="footer" data-close value="cancel" ?disabled=${u} ?autofocus=${r.danger}>${r.cancelLabel ?? d(l, "cancel")}</bk-button>
      <bk-button slot="footer" ?data-close=${!r.action} value="confirm" ?loading=${u} @click=${r.action ? p : void 0} ?autofocus=${!r.danger} variant="solid" tone=${r.danger ? "danger" : "accent"}>${r.confirmLabel ?? d(l, "confirm")}</bk-button>
    </bk-dialog>`, c), p = async () => {
		if (!u) {
			u = !0, a = "", f();
			try {
				await r.action(), u = !1, f(), m.close("confirm");
			} catch (e) {
				u = !1, a = e instanceof Error && e.message || typeof e == "string" && e || d(l, "actionFailed"), f();
			}
		}
	};
	f();
	let m = c.firstElementChild;
	return new Promise((e) => {
		m.addEventListener("close", (n) => {
			e(n.detail.returnValue === "confirm"), setTimeout(() => c.remove(), 300);
		}, { once: !0 }), m.show();
	});
}
function u(r) {
	let c = document.createElement("div"), l = o(document.body);
	document.body.append(c), t(e`<bk-dialog size="md" heading=${r.heading} ?alert=${r.danger}>
      ${s(r)}${i(r.message)}
      <bk-button slot="footer" data-close value="cancel" ?autofocus=${r.danger}>${r.cancelLabel ?? d(l, "cancel")}</bk-button>
      ${r.choices.map((t) => e`<bk-button slot="footer" data-close value=${`choice:${t.value}`} icon=${t.icon ?? n}>${t.label}</bk-button>`)}
      <bk-button slot="footer" data-close value="confirm" ?autofocus=${!r.danger} variant="solid" tone=${r.danger ? "danger" : "accent"}>${r.confirmLabel ?? d(l, "confirm")}</bk-button>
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
function f(r) {
	let c = document.createElement("div"), l = o(document.body), u = `bk-prompt-${++a}`, f, p, m = !1, h = "";
	document.body.append(c);
	let g = () => r.trim === !1 ? f.value : f.value.trim(), _ = async (e) => {
		if (e.preventDefault(), m) return;
		let n = g(), t = r.required !== !1 && !n.trim() ? d(o(f), "valueRequired") : r.validate?.(n) || "";
		if (t) f.setCustomValidity(t), f.reportValidity();
		else {
			if (!r.action) return p.close("confirm");
			m = !0, h = "", y();
			try {
				await r.action(n), m = !1, y(), p.close("confirm");
			} catch (e) {
				m = !1, h = e instanceof Error && e.message || typeof e == "string" && e || d(l, "actionFailed"), y();
			}
		}
	}, v = () => {
		f.setCustomValidity(""), h && (h = "", y());
	}, y = () => t(e`<bk-dialog size="sm" heading=${r.heading} .dismissible=${!m}>
      ${s(r)}
      <bk-stack>
        ${i(r.message)}
        <form id=${u} @submit=${_}>
          <bk-input-text name="value" label=${r.label} hint=${r.hint ?? n} placeholder=${r.placeholder ?? n}
            ?required=${r.required !== !1} ?readonly=${m} autofocus @input=${v}></bk-input-text>
        </form>
        ${h ? e`<bk-alert tone="danger" variant="soft">${h}</bk-alert>` : n}
      </bk-stack>
      <bk-button slot="footer" data-close value="cancel" ?disabled=${m}>${r.cancelLabel ?? d(l, "cancel")}</bk-button>
      <bk-button slot="footer" type="submit" form=${u} ?loading=${m} variant="solid" tone="accent">${r.confirmLabel ?? d(l, "confirm")}</bk-button>
    </bk-dialog>`, c);
	return y(), p = c.firstElementChild, f = c.querySelector("bk-input-text"), f.value = r.value ?? "", new Promise((e) => {
		p.addEventListener("close", (n) => {
			e(n.detail.returnValue === "confirm" ? g() : null), setTimeout(() => c.remove(), 300);
		}, { once: !0 }), p.show(), requestAnimationFrame(() => f.select());
	});
}
export { u as chooseDialog, l as confirmDialog, f as promptDialog };
