import { i as e, n } from "./chunks/announcer-ChnNRclB.js";
// dist/modal.js
function t() {
	return typeof document < "u" && n() !== void 0;
}
function r(n) {
	let r = t();
	return e(() => {
		let e = t();
		e !== r && (r = e, n(e));
	});
}
export { t as isModalOpen, r as onModalChange };
