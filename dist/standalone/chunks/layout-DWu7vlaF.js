import "./lit-D8x-qXgH.js";
// dist/internal/layout.js
var e = /* @__PURE__ */ new Set(), t = 0;
function n() {
	t = 0;
	let n = [...e];
	e.clear();
	let r = n.map((e) => e.measure());
	for (let e of r) e();
}
var r = class {
	host;
	read;
	promise;
	resolve;
	reject;
	constructor(e, t) {
		this.host = e, this.read = t, e.addController(this);
	}
	get done() {
		return this.promise ?? Promise.resolve();
	}
	request = () => {
		this.host.isConnected && !this.promise && (this.promise = new Promise((e, t) => {
			this.resolve = e, this.reject = t;
		}), e.add(this), t ||= requestAnimationFrame(n));
	};
	measure() {
		try {
			let e = this.host.isConnected ? this.read() : () => {};
			return () => {
				try {
					e(), this.finish();
				} catch (e) {
					this.finish(e);
				}
			};
		} catch (e) {
			return () => this.finish(e);
		}
	}
	finish(e) {
		let t = this.resolve, n = this.reject;
		this.promise = void 0, this.resolve = void 0, this.reject = void 0, e === void 0 ? t?.() : n?.(e);
	}
	hostDisconnected() {
		e.delete(this) && this.finish();
	}
};
export { r as t };
