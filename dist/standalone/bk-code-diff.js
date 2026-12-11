import "./chunks/tokens-DG-CTQUZ.js";
import "./chunks/registry-BTiSxoP0.js";
import "./chunks/rolldown-runtime-BMBA7GOT.js";
import { a as e, n as t, t as n, u as r } from "./chunks/lit-D8x-qXgH.js";
import { c as i, l as a, t as o } from "./chunks/i18n-C25ICsGB.js";
import { t as s } from "./chunks/define-DLf_4gxE.js";
import { i as c } from "./chunks/events-CslF_ewR.js";
import { C as l, t as u, y as d } from "./chunks/styles-R5Ao6OjN.js";
import "./chunks/bk-icon-4h4PQF9W.js";
import "./chunks/add-CUFUzxGc.js";
import "./chunks/chevron-down-CpVEjEyi.js";
import "./chunks/delete-5M9MAG9b.js";
// dist/i18n/parts/load/components/bk-code-diff.js
a("en", "components/bk-code-diff", {
	diffAdded: "added",
	diffCounts: {
		by: "added",
		one: "{added} line added, {removed} removed",
		other: "{added} lines added, {removed} removed"
	},
	diffDeleted: "deleted",
	diffNew: "new",
	diffNoChanges: "No line changes",
	diffRemoved: "removed"
}), i("components/bk-code-diff", { de: () => import("./chunks/bk-code-diff-D6Xvz-qG.js") });
// dist/components/bk-code-diff.js
var f = 3, p = 4e3, m = (e) => e === "" ? [] : e.replace(/\n$/, "").split("\n");
function h(e, t, n = f) {
	let r = m(e), i = m(t), a = 0;
	for (; a < r.length && a < i.length && r[a] === i[a];) a++;
	let o = 0;
	for (; o < r.length - a && o < i.length - a && r[r.length - 1 - o] === i[i.length - 1 - o];) o++;
	let s = r.slice(a, r.length - o), c = i.slice(a, i.length - o), l = [];
	if (s.length * c.length > p * p / 16) l.push(...s.map((e) => ({
		type: "del",
		text: e
	})), ...c.map((e) => ({
		type: "add",
		text: e
	})));
	else {
		let e = s.length, t = c.length, n = Array.from({ length: e + 1 }, () => new Uint32Array(t + 1));
		for (let r = e - 1; r >= 0; r--) for (let e = t - 1; e >= 0; e--) n[r][e] = s[r] === c[e] ? n[r + 1][e + 1] + 1 : Math.max(n[r + 1][e], n[r][e + 1]);
		let r = 0, i = 0;
		for (; r < e || i < t;) r < e && i < t && s[r] === c[i] ? (l.push({
			type: "ctx",
			text: s[r]
		}), r++, i++) : i >= t || r < e && n[r + 1][i] >= n[r][i + 1] ? l.push({
			type: "del",
			text: s[r++]
		}) : l.push({
			type: "add",
			text: c[i++]
		});
	}
	let u = [
		...r.slice(0, a).map((e) => ({
			type: "ctx",
			text: e
		})),
		...l,
		...r.slice(r.length - o).map((e) => ({
			type: "ctx",
			text: e
		}))
	], d = u.map(() => !1);
	u.forEach((e, t) => {
		if (e.type !== "ctx") for (let e = Math.max(0, t - n); e <= Math.min(u.length - 1, t + n); e++) d[e] = !0;
	});
	let h = [];
	return u.forEach((e, t) => {
		d[t] ? h.push(e) : h.length && h.at(-1)?.type !== "gap" && h.push({
			type: "gap",
			text: ""
		});
	}), h.at(-1)?.type === "gap" && h.pop(), h;
}
var g = class extends n {
	static properties = {
		files: { attribute: !1 },
		collapsed: {
			type: Boolean,
			reflect: !0
		},
		closed: { state: !0 }
	};
	i18n = new o(this);
	constructor() {
		super(), this.files = [], this.collapsed = !1, this.closed = /* @__PURE__ */ new Set();
	}
	static styles = [
		u,
		l,
		d,
		r`
    :host { display: grid; gap: var(--bk-space-1-5); min-width: 0; }
    .file {
      min-width: 0; overflow: hidden;
      background: var(--bk-code-diff-bg, var(--bk-layer-sunken-bg));
      border: var(--bk-border-width) solid var(--bk-code-diff-border, var(--bk-line));
      border-radius: var(--bk-code-diff-radius, var(--bk-radius-md));
    }
    .heading {
      display: flex; align-items: center; gap: var(--bk-space-2); inline-size: 100%; min-width: 0; margin: 0;
      padding: var(--bk-space-1-5) var(--bk-space-3); border: 0; background: none; text-align: start; cursor: pointer;
      font-family: var(--bk-font-mono); font-size: var(--bk-text-xs); line-height: var(--bk-line-height-body); color: var(--bk-text-muted);
      --_bk-interactive-focus-offset: var(--bk-focus-offset-inset);
    }
    .file.open .heading { border-block-end: var(--bk-border-width) solid var(--bk-code-diff-border, var(--bk-line)); }
    .chevron { flex: none; --bk-icon-size: var(--bk-icon-xs); transition: rotate var(--bk-duration) var(--bk-ease); }
    .file:not(.open) .chevron { rotate: -90deg; }
    :host(:dir(rtl)) .file:not(.open) .chevron { rotate: 90deg; }
    /* The path is cut at its start: the file name at its end stays. */
    .path { flex: 1; min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; direction: rtl; text-align: end; }
    :host(:dir(rtl)) .path { direction: ltr; }
    .kind { flex: none; color: var(--bk-text-muted); }
    .add-n { flex: none; color: var(--bk-code-diff-add-fg, var(--bk-success-text)); }
    .del-n { flex: none; color: var(--bk-code-diff-del-fg, var(--bk-danger-text)); }
    .lines {
      max-block-size: var(--bk-code-diff-max-height, var(--bk-popup-height-md)); overflow: auto; padding-block: var(--bk-space-1-5);
      font-family: var(--bk-font-mono); font-size: var(--bk-code-diff-font-size, var(--bk-text-sm)); line-height: var(--bk-line-height-body);
    }
    .line { display: grid; grid-template-columns: var(--bk-space-6) minmax(0, 1fr); padding-inline-end: var(--bk-code-diff-line-padding-end, var(--bk-space-3)); white-space: pre-wrap; overflow-wrap: anywhere; color: var(--bk-text-muted); }
    .sign { text-align: center; user-select: none; color: var(--bk-text-faint); }
    .line.add { background: var(--bk-code-diff-add-bg, var(--bk-success-soft)); color: var(--bk-text); }
    .line.add .sign { color: var(--bk-code-diff-add-fg, var(--bk-success-text)); }
    .line.del { background: var(--bk-code-diff-del-bg, var(--bk-danger-soft)); color: var(--bk-text); }
    .line.del .sign { color: var(--bk-code-diff-del-fg, var(--bk-danger-text)); }
    .gap { margin-block: var(--bk-space-1); border-block-start: var(--bk-border-width) dashed var(--bk-code-diff-border, var(--bk-line)); }
    .empty { padding: var(--bk-space-1-5) var(--bk-space-3); color: var(--bk-text-faint); font-size: var(--bk-text-xs); }
    @media (forced-colors: active) {
      .line.add, .line.del { forced-color-adjust: none; background: Canvas; color: CanvasText; }
      .line.add .sign, .line.del .sign { color: Highlight; }
    }
  `
	];
	willUpdate(e) {
		(e.has("collapsed") || e.has("files")) && (this.closed = new Set(this.collapsed ? this.files.map((e, t) => t) : []));
	}
	isOpen(e) {
		return !this.closed.has(e);
	}
	toggle(e) {
		let t = new Set(this.closed), n = t.has(e);
		n ? t.delete(e) : t.add(e), this.closed = t, c(this, n);
	}
	counts(e) {
		return {
			added: e.added ?? e.lines.filter((e) => e.type === "add").length,
			removed: e.removed ?? e.lines.filter((e) => e.type === "del").length
		};
	}
	render() {
		let n = this.i18n.t.bind(this.i18n);
		return (this.files ?? []).map((r, i) => {
			let { added: a, removed: o } = this.counts(r), s = this.isOpen(i), c = `lines-${i}`;
			return e`<div class="file ${s ? "open" : ""}" part="file">
        <button class="heading interactive" part="heading" type="button" aria-expanded=${String(s)} aria-controls=${c} @click=${() => this.toggle(i)}>
          <bk-icon class="chevron" name="chevron-down"></bk-icon>
          <span class="path" title=${r.path}><bdi>${r.path}</bdi></span>
          ${r.kind === "add" || r.kind === "delete" ? e`<span class="kind">${n(r.kind === "add" ? "diffNew" : "diffDeleted")}</span>` : t}
          <span class="sr-only">${n("diffCounts", {
				added: a,
				removed: o
			})}</span>
          ${a ? e`<span class="add-n" aria-hidden="true">+${a}</span>` : t}
          ${o ? e`<span class="del-n" aria-hidden="true">−${o}</span>` : t}
        </button>
        <div class="lines" part="lines" id=${c} ?hidden=${!s}>
          ${r.lines.length ? r.lines.map((r) => r.type === "gap" ? e`<div class="gap" aria-hidden="true"></div>` : e`<div class="line ${r.type}"><span class="sign" aria-hidden="true">${r.type === "add" ? "+" : r.type === "del" ? "−" : ""}</span><span>${r.type === "ctx" ? t : e`<span class="sr-only">${n(r.type === "add" ? "diffAdded" : "diffRemoved")}: </span>`}${r.text || " "}</span></div>`) : e`<div class="empty">${n("diffNoChanges")}</div>`}
        </div>
      </div>`;
		});
	}
};
s("bk-code-diff", g);
export { g as BkCodeDiff, h as lineDiff };
