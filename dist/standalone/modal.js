import { i as e, n as t } from "./chunks/announcer-6tMlCOq1.js";
// dist/modal.js
function n() {
	return typeof document < "u" && t() !== void 0;
}
function r(t) {
	let r = n();
	return e(() => {
		let e = n();
		e !== r && (r = e, t(e));
	});
}
export { n as isModalOpen, r as onModalChange };
