import { n as e } from "./clipboard-UVLSkL4C.js";
// dist/internal/clipboard.js
var t = class {
	host;
	timer;
	copied = !1;
	failed = !1;
	error;
	onFail;
	duration;
	constructor(e, t = 2e3, n) {
		this.host = e, this.duration = t, this.onFail = n, e.addController(this);
	}
	async copy(t) {
		let n;
		try {
			await e(t);
		} catch (e) {
			n = e instanceof Error ? e : Error(String(e));
		}
		return clearTimeout(this.timer), this.copied = !n, this.failed = !!n, this.error = n, this.timer = setTimeout(() => {
			this.copied = !1, this.failed = !1, this.host.requestUpdate();
		}, this.duration), this.host.requestUpdate(), n && this.onFail?.(n), !n;
	}
	hostDisconnected() {
		clearTimeout(this.timer), this.copied = !1, this.failed = !1;
	}
};
export { t };
