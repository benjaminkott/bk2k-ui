// dist/internal/rich-text.js
var e = /* @__PURE__ */ new Set([
	"strong",
	"em",
	"code",
	"a",
	"br"
]), t = /* @__PURE__ */ new Set([
	"p",
	"h2",
	"h3",
	"ul",
	"ol",
	"li",
	"blockquote"
]), n = {
	b: "strong",
	i: "em",
	tt: "code",
	kbd: "code",
	samp: "code",
	h1: "h2",
	h4: "h3",
	h5: "h3",
	h6: "h3",
	div: "p",
	pre: "p",
	dt: "p",
	dd: "p",
	figcaption: "p",
	address: "p",
	summary: "p",
	tr: "p",
	center: "p",
	section: "p",
	article: "p",
	header: "p",
	footer: "p",
	main: "p",
	aside: "p",
	nav: "p",
	figure: "p",
	dl: "p",
	table: "p",
	thead: "p",
	tbody: "p",
	tfoot: "p",
	details: "p",
	hgroup: "p",
	form: "p",
	fieldset: "p"
}, r = /* @__PURE__ */ new Set(/* @__PURE__ */ "script.style.template.iframe.object.embed.noscript.svg.math.head.title.meta.link.base.img.picture.video.audio.source.track.canvas.input.button.select.textarea.option.datalist.dialog.map.area.frame.frameset.slot".split(".")), i = /* @__PURE__ */ new Set(["td", "th"]);
function a(e) {
	let t = e.replace(/[\u0000- \u007f]/g, "");
	return t ? /^(?:https?|mailto|tel):/i.test(t) ? !0 : !/^[a-z][a-z0-9+.-]*:/i.test(t) : !1;
}
function o(e) {
	let t = e.trim();
	if (!t) return "";
	let n = t;
	return /^[^\s@/:]+@[^\s@/:]+\.[^\s@/:]+$/.test(t) ? n = `mailto:${t}` : /^(?:www\.)?[\p{L}\p{N}-]+(?:\.[\p{L}\p{N}-]+)*\.\p{L}{2,}(?::\d+)?(?:[/?#]|$)/u.test(t) && (n = `https://${t}`), a(n) ? n : "";
}
var s = (e) => e?.nodeType === 1, c = (e) => s(e) && t.has(e.localName), l = (e) => e.nodeType === 3 && !e.data.trim();
function u(o, c) {
	for (let l of o.childNodes) {
		if (l.nodeType === 3) {
			c.appendChild(document.createTextNode(l.data.replace(/[\s\u00a0]+/g, " ")));
			continue;
		}
		if (!s(l)) continue;
		let o = l.localName, d = n[o] ?? o;
		if (!r.has(d)) {
			if (e.has(d) || t.has(d)) {
				if (d === "a") {
					let e = l.getAttribute("href")?.trim();
					if (!e || !a(e)) {
						u(l, c);
						continue;
					}
				}
				let e = document.createElement(d);
				d === "a" && e.setAttribute("href", l.getAttribute("href").trim()), u(l, e), c.appendChild(e);
			} else u(l, c), i.has(d) && c.appendChild(document.createTextNode(" "));
		}
	}
}
function d(t) {
	for (let e of [...t.childNodes]) s(e) && d(e);
	if (!s(t)) return;
	let n = t.localName;
	if ((n === "p" || n === "h2" || n === "h3" || e.has(n)) && [...t.children].some(c)) t.replaceWith(...t.childNodes);
	else if (n === "code" && (t.textContent = t.textContent), n === "a") for (let e of t.querySelectorAll("a")) e.replaceWith(...e.childNodes);
}
function f(e, t, n) {
	let r = [], i = (t) => {
		if (r.some((e) => !l(e))) {
			let i = document.createElement(n);
			e.insertBefore(i, t), i.append(...r);
		} else for (let e of r) e.parentNode?.removeChild(e);
		r = [];
	};
	for (let n of [...e.childNodes]) t(n) ? i(n) : r.push(n);
	i(null);
}
function p(e) {
	for (let t of [...e.childNodes]) if (s(t) && (t.localName === "ul" || t.localName === "ol")) {
		let e = t.previousElementSibling;
		if (e?.localName === "li") e.append(t);
		else {
			let e = document.createElement("li");
			t.replaceWith(e), e.append(t);
		}
	}
	f(e, (e) => s(e) && e.localName === "li", "li");
	for (let n of [...e.children]) {
		for (let e of [...n.children]) {
			if (e.localName === "ul" || e.localName === "ol") {
				p(e);
				continue;
			}
			if (!t.has(e.localName)) continue;
			e.localName === "blockquote" && m(e, !0);
			let n = [...e.childNodes];
			e.nextSibling && !(s(e.nextSibling) && /^(ul|ol)$/.test(e.nextSibling.localName)) && n.push(document.createElement("br")), e.replaceWith(...n);
		}
		for (let e of [...n.children]) e.localName === "p" && e.replaceWith(...e.childNodes);
	}
}
function m(e, t) {
	for (let n of [...e.childNodes]) {
		if (!s(n)) continue;
		let e = n.localName;
		if (e === "li") {
			let e = document.createElement("ul");
			n.replaceWith(e), e.append(n), p(e);
		} else e === "ul" || e === "ol" ? p(n) : e === "blockquote" && (m(n, !0), t && n.replaceWith(...n.childNodes));
	}
	f(e, c, "p");
}
function h(e) {
	if (!e.trim()) return "";
	let t = document.createElement("template");
	t.innerHTML = e;
	let n = document.createElement("div");
	return u(t.content, n), d(n), m(n, !1), function(e) {
		for (let t of [...e.querySelectorAll("p, h2, h3, li")].reverse()) {
			for (; t.lastChild && (l(t.lastChild) || s(t.lastChild) && t.lastChild.localName === "br");) t.lastChild.remove();
			for (; t.firstChild && s(t.firstChild) && t.firstChild.localName === "br";) t.firstChild.remove();
		}
		for (let t of [...e.querySelectorAll("strong, em, code, a, p, h2, h3, li")].reverse()) !t.textContent?.trim() && !t.querySelector("ul, ol") && t.remove();
		for (let t of [...e.querySelectorAll("ul, ol, blockquote")].reverse()) t.children.length || t.remove();
	}(n), n.innerHTML;
}
function g(e) {
	return e.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
}
function _(e) {
	return e.replace(/\r\n?/g, "\n").split(/\n\s*\n/).filter((e) => e.trim()).map((e) => `<p>${g(e).replace(/\n/g, "<br>")}</p>`).join("");
}
// dist/internal/markdown.js
var v = /^( *)([-*+]|\d{1,9}[.)])( +|$)(.*)$/, y = /^ {0,3}(#{1,6})(?: +(.*?))?(?: +#+)? *$/, b = /^ {0,3}> ?(.*)$/, x = /^ {0,3}(`{3,}|~{3,})/, S = /^ {0,3}([-*_])(?: *\1){2,} *$/;
function C(e, t = !0) {
	let n = [], r = (e) => `\0${n.push(e) - 1}\0`, i = e.replace(/\u0000/g, "");
	i = i.replace(/(`+)([\s\S]*?[^`])\1(?!`)/g, (e, t, n) => {
		let i = /^ .* $/.test(n) && n.trim() ? n.slice(1, -1) : n;
		return r(`<code>${g(i)}</code>`);
	}), i = i.replace(/\\([!-/:-@[-`{-~])/g, (e, t) => r(g(t))), t && (i = i.replace(/\[((?:[^\]\\]|\\.)*)\]\(\s*(<[^>]*>|[^\s()]*(?:\([^\s()]*\)[^\s()]*)*)(?:\s+"[^"]*")?\s*\)/g, (e, t, n) => {
		let i = n.replace(/^<|>$/g, "");
		return r(`<a href="${g(i)}">${C(t, !1)}</a>`);
	}), i = i.replace(/<((?:https?:\/\/|mailto:)[^\s<>]+)>/g, (e, t) => r(`<a href="${g(t)}">${g(t)}</a>`))), i = g(i), i = i.replace(/(\*\*|__)(?=\S)([\s\S]*?\S)\1/g, "<strong>$2</strong>"), i = i.replace(/\*(?=\S)([\s\S]*?\S)\*/g, "<em>$1</em>"), i = i.replace(/(^|[^\p{L}\p{N}_])_(?=\S)([\s\S]*?\S)_(?![\p{L}\p{N}_])/gu, "$1<em>$2</em>"), i = i.replace(/(?:\\| {2,})\n/g, "<br>").replace(/ *\n */g, " ");
	for (let e = 0; e < 3 && i.includes("\0"); e++) i = i.replace(/\u0000(\d+)\u0000/g, (e, t) => n[Number(t)]);
	return i;
}
var w = (e) => /^ */.exec(e)[0].length, T = (e) => !e.trim();
function E(e, t) {
	let n = v.exec(e[t]), r = n[1].length, i = /\d/.test(n[2]), a = [], o = t;
	for (; o < e.length;) {
		let t = v.exec(e[o]);
		if (!t || t[1].length !== r || /\d/.test(t[2]) !== i) break;
		let n = r + t[2].length + Math.max(1, Math.min(t[3].length, 4)), s = [t[4]];
		for (o++; o < e.length;) {
			let t = e[o];
			if (T(t)) {
				let t = e.slice(o + 1).find((e) => !T(e));
				if (t === void 0 || w(t) < n) break;
				s.push(""), o++;
				continue;
			}
			if (w(t) >= n) {
				s.push(t.slice(n)), o++;
				continue;
			}
			let i = v.exec(t);
			if (i && i[1].length > r) s.push(t.slice(Math.min(w(t), n))), o++;
			else if (!i && !y.test(t) && !b.test(t) && !x.test(t) && s[s.length - 1] !== "") s.push(t.trim()), o++;
			else break;
		}
		for (a.push(s); o < e.length && T(e[o]);) {
			let t = e.slice(o).find((e) => !T(e)), n = t ? v.exec(t) : null;
			if (n && n[1].length === r) o++;
			else break;
		}
	}
	return {
		ordered: i,
		items: a,
		end: o,
		start: i ? Number(/\d+/.exec(n[2])[0]) : 1
	};
}
function D(e) {
	let t = "", n = [], r = () => {
		n.length && (t += `<p>${C(n.join("\n").trim())}</p>`), n = [];
	}, i = 0;
	for (; i < e.length;) {
		let a = e[i];
		if (T(a)) {
			r(), i++;
			continue;
		}
		let o = x.exec(a);
		if (o) {
			r();
			let n = [];
			for (i++; i < e.length && !e[i].trimStart().startsWith(o[1]); i++) n.push(e[i]);
			i++, n.length && (t += `<p>${n.map((e) => e ? `<code>${g(e)}</code>` : "").join("<br>")}</p>`);
			continue;
		}
		let s = y.exec(a);
		if (s) {
			r();
			let e = s[1].length <= 2 ? 2 : 3;
			t += `<h${e}>${C(s[2] ?? "")}</h${e}>`, i++;
		} else if (S.test(a)) r(), i++;
		else if (b.test(a)) {
			r();
			let n = [];
			for (; i < e.length && (b.test(e[i]) || !T(e[i]) && n.length && !T(n[n.length - 1]) && !v.test(e[i]));) n.push(b.exec(e[i])?.[1] ?? e[i]), i++;
			t += `<blockquote>${D(n)}</blockquote>`;
		} else if (v.test(a) && (!n.length || /^ *(?:[-*+]|1[.)]) +\S/.test(a))) {
			r();
			let n = E(e, i), a = n.ordered ? "ol" : "ul";
			t += `<${a}>${n.items.map((e) => `<li>${D(e)}</li>`).join("")}</${a}>`, i = n.end;
		} else n.push(a), i++;
	}
	return r(), t;
}
function O(e) {
	return D(e.replace(/\r\n?/g, "\n").replace(/\t/g, "    ").split("\n"));
}
function k(e) {
	return e.replace(/[\\`*_[\]]/g, "\\$&");
}
function A(e) {
	return e.replace(/^(\s*)([#>+-])(?= |$)/gm, "$1\\$2").replace(/^(\s*\d+)([.)])(?= |$)/gm, "$1\\$2");
}
function j(e) {
	let t = "";
	for (let n of e.childNodes) {
		if (n.nodeType === 3) {
			t += k(n.data.replace(/\s+/g, " "));
			continue;
		}
		if (n.nodeType !== 1) continue;
		let e = n;
		switch (e.localName) {
			case "strong":
				t += M(j(e), "**");
				break;
			case "em":
				t += M(j(e), "*");
				break;
			case "code": {
				let n = e.textContent ?? "", r = "`".repeat(Math.max(0, ...[...n.matchAll(/`+/g)].map((e) => e[0].length)) + 1), i = /^`|`$/.test(n) ? " " : "";
				t += `${r}${i}${n}${i}${r}`;
				break;
			}
			case "a": {
				let n = e.getAttribute("href") ?? "";
				t += `[${j(e)}](${/[\s()<>]/.test(n) ? `<${n}>` : n})`;
				break;
			}
			case "br":
				t += "\\\n";
				break;
			default: t += j(e);
		}
	}
	return t;
}
function M(e, t) {
	let n = /^(\s*)([\s\S]*?)(\s*)$/.exec(e);
	return n[2] ? `${n[1]}${t}${n[2]}${t}${n[3]}` : e;
}
function N(e) {
	let t = [];
	for (let n of e.children) switch (n.localName) {
		case "h2":
			t.push(`## ${j(n)}`);
			break;
		case "h3":
			t.push(`### ${j(n)}`);
			break;
		case "blockquote":
			t.push(N(n).join("\n\n").split("\n").map((e) => e ? `> ${e}` : ">").join("\n"));
			break;
		case "ul":
		case "ol":
			t.push(P(n));
			break;
		default: t.push(A(j(n)));
	}
	return t;
}
function P(e) {
	let t = 1;
	return [...e.children].map((n) => {
		let r = e.localName === "ol" ? `${t++}.` : "-", i = " ".repeat(r.length + 1), a = [], o = [], s = document.createElement("div");
		for (let e of [...n.childNodes]) e.nodeType === 1 && /^(ul|ol)$/.test(e.localName) ? o.push(P(e)) : s.append(e.cloneNode(!0));
		return a.push(A(j(s))), `${r} ${[...a, ...o].join("\n").split("\n").map((e, t) => t ? e && i + e : e).join("\n")}`;
	}).join("\n");
}
function F(e) {
	if (!e) return "";
	let t = document.createElement("template");
	t.innerHTML = e;
	let n = document.createElement("div");
	return n.append(t.content), N(n).join("\n\n");
}
export { o as a, a as i, F as n, h as o, g as r, _ as s, O as t };
