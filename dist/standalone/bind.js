// dist/bind.js
function e(e, t) {
	return (n) => {
		if (!n || (Object.assign(n, e), !t)) return;
		let r = Object.entries(t);
		for (let [e, t] of r) n.addEventListener(e, t);
		return () => {
			for (let [e, t] of r) n.removeEventListener(e, t);
		};
	};
}
export { e as bind };
