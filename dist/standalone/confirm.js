import "./chunks/look-DOEVNJBy.js";
import "./chunks/rolldown-runtime-BMBA7GOT.js";
import "./chunks/state-C5jUTwtS.js";
import "./chunks/message-BldIWeul.js";
import "./chunks/parts-wdcVs4U-.js";
import "./chunks/counter-D17k_dWn.js";
import "./chunks/dictation-D70LTfXe.js";
import "./chunks/grid-step-BLtfN_eZ.js";
import "./chunks/results-keys-BBXDbyPc.js";
import "./chunks/first-focus-BWNeTXOY.js";
import "./chunks/command-DsBfHD9-.js";
import "./chunks/scope-NXoTYaEA.js";
import { at as e, c as t, d, nt as i, r, rt as a } from "./chunks/base-BHYrK8c5.js";
import { t as o } from "./chunks/common-DByvcmBg.js";
import "./bk-alert.js";
import "./bk-icon-tile.js";
import "./chunks/bk-input-text-ovOfUPsF.js";
import "./bk-stack.js";
import "./chunks/bk-dialog-BLrF3Xri.js";
import "./chunks/icons-shared-D12Y9uf9.js";
// dist/i18n/parts/en/components/confirm.js
t("en", "components/confirm", {
	actionFailed: "Cannot complete the action.",
	cancel: "Cancel",
	close: "Close",
	confirm: "Confirm",
	valueRequired: "Enter a value."
});
// dist/components/confirm.js
function s(t) {
	let d = t.icon ?? (t.danger ? "warning" : void 0);
	return d ? e`<bk-icon-tile slot="start" icon=${d} tone=${t.danger ? "danger" : "neutral"}></bk-icon-tile>` : i;
}
function c(t) {
	if (!t) return i;
	let d = t.trim().split(/\n\s*\n/);
	return e`<bk-stack>${d.map((t) => e`<p style=${o({
		margin: "0",
		overflowWrap: "anywhere"
	})}>${t.split("\n").map((t, d) => d ? e`<br>${t}` : t)}</p>`)}</bk-stack>`;
}
function l(t) {
	let o = document.createElement("div"), l = r(document.body);
	document.body.append(o);
	let u = !1, n = "", f = () => a(e`<bk-dialog size="sm" heading=${t.heading} ?alert=${t.danger} .dismissible=${!u}>
      ${s(t)}${c(t.message)}
      ${n ? e`<bk-alert tone="danger" variant="soft">${n}</bk-alert>` : i}
      <bk-button slot="footer" data-close value="cancel" ?disabled=${u} ?autofocus=${t.danger}>${t.cancelLabel ?? d(l, "cancel")}</bk-button>
      <bk-button slot="footer" ?data-close=${!t.action} value="confirm" ?loading=${u} @click=${t.action ? p : void 0} ?autofocus=${!t.danger} variant="solid" tone=${t.danger ? "danger" : "accent"}>${t.confirmLabel ?? d(l, "confirm")}</bk-button>
    </bk-dialog>`, o), p = async () => {
		if (!u) {
			u = !0, n = "", f();
			try {
				await t.action(), u = !1, f(), m.close("confirm");
			} catch (e) {
				u = !1, n = e instanceof Error && e.message || typeof e == "string" && e || d(l, "actionFailed"), f();
			}
		}
	};
	f();
	let m = o.firstElementChild;
	return new Promise((e) => {
		m.addEventListener("close", (t) => {
			e(t.detail.returnValue === "confirm"), setTimeout(() => o.remove(), 300);
		}, { once: !0 }), m.show();
	});
}
function u(t) {
	let o = document.createElement("div"), l = r(document.body);
	document.body.append(o), a(e`<bk-dialog size="md" heading=${t.heading} ?alert=${t.danger}>
      ${s(t)}${c(t.message)}
      <bk-button slot="footer" data-close value="cancel" ?autofocus=${t.danger}>${t.cancelLabel ?? d(l, "cancel")}</bk-button>
      ${t.choices.map((t) => e`<bk-button slot="footer" data-close value=${`choice:${t.value}`} icon=${t.icon ?? i}>${t.label}</bk-button>`)}
      <bk-button slot="footer" data-close value="confirm" ?autofocus=${!t.danger} variant="solid" tone=${t.danger ? "danger" : "accent"}>${t.confirmLabel ?? d(l, "confirm")}</bk-button>
    </bk-dialog>`, o);
	let u = o.firstElementChild;
	return new Promise((e) => {
		u.addEventListener("close", (t) => {
			let d = t.detail.returnValue ?? "";
			e(d === "confirm" ? "confirm" : d.startsWith("choice:") ? d.slice(7) : null), setTimeout(() => o.remove(), 300);
		}, { once: !0 }), u.show();
	});
}
var n = 0;
function f(t) {
	let o = document.createElement("div"), l = r(document.body), u = `bk-prompt-${++n}`, f, p, m = !1, h = "";
	document.body.append(o);
	let g = () => t.trim === !1 ? f.value : f.value.trim(), _ = async (e) => {
		if (e.preventDefault(), m) return;
		let i = g(), a = t.required !== !1 && !i.trim() ? d(r(f), "valueRequired") : t.validate?.(i) || "";
		if (a) f.setCustomValidity(a), f.reportValidity();
		else {
			if (!t.action) return p.close("confirm");
			m = !0, h = "", y();
			try {
				await t.action(i), m = !1, y(), p.close("confirm");
			} catch (e) {
				m = !1, h = e instanceof Error && e.message || typeof e == "string" && e || d(l, "actionFailed"), y();
			}
		}
	}, v = () => {
		f.setCustomValidity(""), h && (h = "", y());
	}, y = () => a(e`<bk-dialog size="sm" heading=${t.heading} .dismissible=${!m}>
      ${s(t)}
      <bk-stack>
        ${c(t.message)}
        <form id=${u} @submit=${_}>
          <bk-input-text name="value" label=${t.label} hint=${t.hint ?? i} placeholder=${t.placeholder ?? i}
            ?required=${t.required !== !1} ?readonly=${m} autofocus @input=${v}></bk-input-text>
        </form>
        ${h ? e`<bk-alert tone="danger" variant="soft">${h}</bk-alert>` : i}
      </bk-stack>
      <bk-button slot="footer" data-close value="cancel" ?disabled=${m}>${t.cancelLabel ?? d(l, "cancel")}</bk-button>
      <bk-button slot="footer" type="submit" form=${u} ?loading=${m} variant="solid" tone="accent">${t.confirmLabel ?? d(l, "confirm")}</bk-button>
    </bk-dialog>`, o);
	return y(), p = o.firstElementChild, f = o.querySelector("bk-input-text"), f.value = t.value ?? "", new Promise((e) => {
		p.addEventListener("close", (t) => {
			e(t.detail.returnValue === "confirm" ? g() : null), setTimeout(() => o.remove(), 300);
		}, { once: !0 }), p.show(), requestAnimationFrame(() => f.select());
	});
}
export { u as chooseDialog, l as confirmDialog, f as promptDialog };
