// dist/internal/command.js
var e = !1, t = () => typeof window < "u" && "CommandEvent" in window, n = /* @__PURE__ */ new WeakMap();
function r() {
	e || typeof document > "u" || (e = !0, document.addEventListener("click", (e) => {
		if (e.defaultPrevented) return;
		let r = e.composedPath().find((e) => e instanceof HTMLElement && !!e.getAttribute("commandfor"));
		if (!r || r.disabled) return;
		let i = r.getRootNode().getElementById?.(r.getAttribute("commandfor") ?? ""), a = r.getAttribute("command");
		if (!i || !a || t() && (a.startsWith("--") || !i.localName.includes("-"))) return;
		let o = new Event("command", { cancelable: !0 });
		Object.defineProperties(o, {
			command: { value: a },
			source: { value: r }
		}), n.set(r, performance.now()), i.dispatchEvent(o);
	}));
}
function i(e) {
	let { command: t, source: r } = e, i = r instanceof HTMLElement ? r : null, a = i && e.isTrusted ? n.get(i) : void 0;
	return a !== void 0 && performance.now() - a < 100 ? {
		command: "",
		source: i
	} : {
		command: String(t ?? ""),
		source: i
	};
}
export { r as n, i as t };
