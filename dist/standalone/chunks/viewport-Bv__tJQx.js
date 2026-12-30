// dist/internal/viewport.js
var e = 0, t;
function n() {
	if (typeof window > "u" || !window.visualViewport) return () => {};
	e++ || (t = function(e) {
		let t = new CSSStyleSheet();
		document.adoptedStyleSheets = [...document.adoptedStyleSheets, t];
		let n = 0, r = -1, i = () => {
			n = 0;
			let i = Math.max(0, Math.round(window.innerHeight - e.height - e.offsetTop));
			i !== r && (r = i, t.replaceSync(`:root { --bk-keyboard-inset: ${i}px; }`));
		}, a = () => {
			n ||= requestAnimationFrame(i);
		};
		return e.addEventListener("resize", a), e.addEventListener("scroll", a), i(), () => {
			e.removeEventListener("resize", a), e.removeEventListener("scroll", a), cancelAnimationFrame(n), document.adoptedStyleSheets = document.adoptedStyleSheets.filter((e) => e !== t);
		};
	}(window.visualViewport));
	let n = !1;
	return () => {
		n || (n = !0, --e || (t?.(), t = void 0));
	};
}
export { n as t };
