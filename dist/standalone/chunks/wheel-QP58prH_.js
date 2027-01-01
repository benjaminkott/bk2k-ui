// dist/internal/wheel.js
var e = class {
	aimed = !1;
	rolled = 0;
	move = (e) => {
		(e.movementX || e.movementY) && (this.aimed = !0);
	};
	leave = () => {
		this.aimed = !1, this.rolled = 0;
	};
	take(e) {
		let t = e.currentTarget;
		if (e.ctrlKey || e.metaKey || !(this.aimed || t.getRootNode().activeElement === t)) return 0;
		e.preventDefault();
		let n = Math.abs(e.deltaX) > Math.abs(e.deltaY), r = n && !e.shiftKey ? t.matches(":dir(rtl)") ? -e.deltaX : e.deltaX : -(n ? e.deltaX : e.deltaY), i = e.deltaMode === WheelEvent.DOM_DELTA_PIXEL ? r : r * 40;
		if (i * this.rolled < 0 && (this.rolled = 0), this.rolled += i, Math.abs(this.rolled) < 50) return 0;
		let a = Math.sign(this.rolled) * Math.max(1, Math.round(Math.abs(this.rolled) / 100));
		return this.rolled = 0, a;
	}
};
export { e as t };
