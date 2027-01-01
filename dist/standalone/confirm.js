import "./chunks/look-DOEVNJBy.js";
import "./chunks/rolldown-runtime-BMBA7GOT.js";
import "./chunks/state-C5jUTwtS.js";
import "./chunks/message-BYFkEB6T.js";
import "./chunks/parts-QQiPdDw7.js";
import "./chunks/counter-BU-ZT6ie.js";
import "./chunks/dictation-C0LIbP2o.js";
import "./chunks/grid-step-BLtfN_eZ.js";
import "./chunks/results-keys-BBXDbyPc.js";
import "./chunks/first-focus-BWNeTXOY.js";
import "./chunks/command-DsBfHD9-.js";
import "./chunks/scope-23sozPUn.js";
import { c as e, d, it as n, nt as i, r, tt as a } from "./chunks/base-DaKMC_vQ.js";
import { t } from "./chunks/common-YuB8hGS8.js";
import "./bk-alert.js";
import "./bk-icon-tile.js";
import "./chunks/bk-input-text-3lp460Dn.js";
import "./bk-stack.js";
import "./chunks/bk-dialog-Dd-Ct9D-.js";
import "./chunks/icons-shared-BTLH2kHh.js";
// dist/i18n/parts/en/components/confirm.js
e("en", "components/confirm", {
	actionFailed: "Cannot complete the action.",
	cancel: "Cancel",
	close: "Close",
	confirm: "Confirm",
	valueRequired: "Enter a value."
});
// dist/components/confirm.js
function s(e) {
	let d = e.icon ?? (e.danger ? "warning" : void 0);
	return d ? n`<bk-icon-tile slot="start" icon=${d} tone=${e.danger ? "danger" : "neutral"}></bk-icon-tile>` : a;
}
function c(e) {
	if (!e) return a;
	let d = e.trim().split(/\n\s*\n/);
	return n`<bk-stack>${d.map((e) => n`<p style=${t({
		margin: "0",
		overflowWrap: "anywhere"
	})}>${e.split("\n").map((e, d) => d ? n`<br>${e}` : e)}</p>`)}</bk-stack>`;
}
function l(e) {
	let t = document.createElement("div"), l = r(document.body);
	document.body.append(t);
	let u = !1, o = "", f = () => i(n`<bk-dialog size="sm" heading=${e.heading} ?alert=${e.danger} .dismissible=${!u}>
      ${s(e)}${c(e.message)}
      ${o ? n`<bk-alert tone="danger" variant="soft">${o}</bk-alert>` : a}
      <bk-button slot="footer" data-close value="cancel" ?disabled=${u} ?autofocus=${e.danger}>${e.cancelLabel ?? d(l, "cancel")}</bk-button>
      <bk-button slot="footer" ?data-close=${!e.action} value="confirm" ?loading=${u} @click=${e.action ? p : void 0} ?autofocus=${!e.danger} variant="solid" tone=${e.danger ? "danger" : "accent"}>${e.confirmLabel ?? d(l, "confirm")}</bk-button>
    </bk-dialog>`, t), p = async () => {
		if (!u) {
			u = !0, o = "", f();
			try {
				await e.action(), u = !1, f(), m.close("confirm");
			} catch (e) {
				u = !1, o = e instanceof Error && e.message || typeof e == "string" && e || d(l, "actionFailed"), f();
			}
		}
	};
	f();
	let m = t.firstElementChild;
	return new Promise((e) => {
		m.addEventListener("close", (d) => {
			e(d.detail.returnValue === "confirm"), setTimeout(() => t.remove(), 300);
		}, { once: !0 }), m.show();
	});
}
function u(e) {
	let t = document.createElement("div"), l = r(document.body);
	document.body.append(t), i(n`<bk-dialog size="md" heading=${e.heading} ?alert=${e.danger}>
      ${s(e)}${c(e.message)}
      <bk-button slot="footer" data-close value="cancel" ?autofocus=${e.danger}>${e.cancelLabel ?? d(l, "cancel")}</bk-button>
      ${e.choices.map((e) => n`<bk-button slot="footer" data-close value=${`choice:${e.value}`} icon=${e.icon ?? a}>${e.label}</bk-button>`)}
      <bk-button slot="footer" data-close value="confirm" ?autofocus=${!e.danger} variant="solid" tone=${e.danger ? "danger" : "accent"}>${e.confirmLabel ?? d(l, "confirm")}</bk-button>
    </bk-dialog>`, t);
	let u = t.firstElementChild;
	return new Promise((e) => {
		u.addEventListener("close", (d) => {
			let n = d.detail.returnValue ?? "";
			e(n === "confirm" ? "confirm" : n.startsWith("choice:") ? n.slice(7) : null), setTimeout(() => t.remove(), 300);
		}, { once: !0 }), u.show();
	});
}
var o = 0;
function f(e) {
	let t = document.createElement("div"), l = r(document.body), u = `bk-prompt-${++o}`, f, p, m = !1, h = "";
	document.body.append(t);
	let g = () => e.trim === !1 ? f.value : f.value.trim(), _ = async (n) => {
		if (n.preventDefault(), m) return;
		let i = g(), a = e.required !== !1 && !i.trim() ? d(r(f), "valueRequired") : e.validate?.(i) || "";
		if (a) f.setCustomValidity(a), f.reportValidity();
		else {
			if (!e.action) return p.close("confirm");
			m = !0, h = "", y();
			try {
				await e.action(i), m = !1, y(), p.close("confirm");
			} catch (e) {
				m = !1, h = e instanceof Error && e.message || typeof e == "string" && e || d(l, "actionFailed"), y();
			}
		}
	}, v = () => {
		f.setCustomValidity(""), h && (h = "", y());
	}, y = () => i(n`<bk-dialog size="sm" heading=${e.heading} .dismissible=${!m}>
      ${s(e)}
      <bk-stack>
        ${c(e.message)}
        <form id=${u} @submit=${_}>
          <bk-input-text name="value" label=${e.label} hint=${e.hint ?? a} placeholder=${e.placeholder ?? a}
            ?required=${e.required !== !1} ?readonly=${m} autofocus @input=${v}></bk-input-text>
        </form>
        ${h ? n`<bk-alert tone="danger" variant="soft">${h}</bk-alert>` : a}
      </bk-stack>
      <bk-button slot="footer" data-close value="cancel" ?disabled=${m}>${e.cancelLabel ?? d(l, "cancel")}</bk-button>
      <bk-button slot="footer" type="submit" form=${u} ?loading=${m} variant="solid" tone="accent">${e.confirmLabel ?? d(l, "confirm")}</bk-button>
    </bk-dialog>`, t);
	return y(), p = t.firstElementChild, f = t.querySelector("bk-input-text"), f.value = e.value ?? "", new Promise((e) => {
		p.addEventListener("close", (d) => {
			e(d.detail.returnValue === "confirm" ? g() : null), setTimeout(() => t.remove(), 300);
		}, { once: !0 }), p.show(), requestAnimationFrame(() => f.select());
	});
}
export { u as chooseDialog, l as confirmDialog, f as promptDialog };
