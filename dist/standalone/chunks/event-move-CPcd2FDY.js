import "./rolldown-runtime-BMBA7GOT.js";
import "./look-DOEVNJBy.js";
import "./base-BmP-RTiA.js";
import "./state-C5jUTwtS.js";
import { a as e, r, t } from "./drag-DfZO4OpH.js";
import { A as n, b as i } from "./common-CB91Ehn2.js";
// dist/internal/event-move.js
var a = "Mod+X", o = (e) => i(a, { locale: e }), s = (e) => n(e, a), c = (e) => e.key === "Enter" || e.key === " " || n(e, "Mod+V");
function l(e, r) {
	let t = r ? -1 : 1;
	switch (e.key) {
		case "ArrowLeft": return {
			x: -t,
			y: 0
		};
		case "ArrowRight": return {
			x: t,
			y: 0
		};
		case "ArrowUp": return {
			x: 0,
			y: -1
		};
		case "ArrowDown": return {
			x: 0,
			y: 1
		};
		default: return null;
	}
}
var u = class {
	host;
	findScrollers;
	pending = null;
	dragging = !1;
	x = 0;
	y = 0;
	raf = 0;
	scrollers = [];
	constructor(e, r) {
		this.host = e, this.findScrollers = r;
	}
	get active() {
		return this.dragging;
	}
	get busy() {
		return !!this.pending;
	}
	press(e, t = !1) {
		if (this.pending || e.button !== 0 || !e.isPrimary) return;
		let n = e.pointerType === "touch" && !t;
		this.pending = {
			x: e.clientX,
			y: e.clientY,
			id: e.pointerId,
			touch: n,
			timer: 0
		}, n && (this.pending.timer = window.setTimeout(() => this.start(), 300)), window.addEventListener("pointermove", this.onMove, !0), window.addEventListener("pointerup", this.onUp, !0), window.addEventListener("pointercancel", this.onCancel, !0), window.addEventListener("contextmenu", this.onContextMenu, !0), window.addEventListener("dragstart", r, !0);
	}
	cancel() {
		let e = this.dragging;
		this.stop(), e && this.host.dragEnd(!1);
	}
	start() {
		let e = this.pending;
		if (!e || this.dragging) return;
		window.clearTimeout(e.timer), e.timer = 0, this.dragging = !0, this.x = e.x, this.y = e.y, this.scrollers = this.findScrollers(), getSelection()?.removeAllRanges(), document.addEventListener("selectstart", r, !0), window.addEventListener("touchmove", r, { passive: !1 }), window.addEventListener("keydown", this.onKey, !0), this.host.dragStart(e.x, e.y);
		let n = () => {
			this.dragging && (t(this.scrollers, this.x, this.y), this.host.dragMove(this.x, this.y), this.raf = requestAnimationFrame(n));
		};
		this.raf = requestAnimationFrame(n);
	}
	stop() {
		this.pending?.timer && window.clearTimeout(this.pending.timer), this.pending = null, this.dragging = !1, cancelAnimationFrame(this.raf), window.removeEventListener("pointermove", this.onMove, !0), window.removeEventListener("pointerup", this.onUp, !0), window.removeEventListener("pointercancel", this.onCancel, !0), window.removeEventListener("contextmenu", this.onContextMenu, !0), window.removeEventListener("dragstart", r, !0), document.removeEventListener("selectstart", r, !0), window.removeEventListener("touchmove", r), window.removeEventListener("keydown", this.onKey, !0);
	}
	onMove = (e) => {
		let r = this.pending;
		if (!r || e.pointerId !== r.id) return;
		if (this.dragging) {
			this.x = e.clientX, this.y = e.clientY, e.preventDefault();
			return;
		}
		let t = Math.hypot(e.clientX - r.x, e.clientY - r.y);
		r.touch ? t > 8 && this.stop() : t < 4 || (this.start(), this.x = e.clientX, this.y = e.clientY);
	};
	onUp = (r) => {
		if (!this.pending || r.pointerId !== this.pending.id) return;
		let t = this.dragging;
		t && (this.host.dragMove(r.clientX, r.clientY), e()), this.stop(), t && this.host.dragEnd(!0);
	};
	onCancel = (e) => {
		this.pending && e.pointerId === this.pending.id && this.cancel();
	};
	onContextMenu = (e) => {
		(this.pending?.touch || this.dragging) && e.preventDefault();
	};
	onKey = (e) => {
		e.key === "Escape" && (e.preventDefault(), e.stopPropagation(), this.cancel());
	};
};
export { o as a, s as i, l as n, c as r, u as t };
