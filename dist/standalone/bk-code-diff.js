import "./chunks/tokens-B-dk20vn.js";
import "./chunks/if-defined-Jy3ojgpy.js";
import "./chunks/link--LWXu_Hm.js";
import "./chunks/layout-C9YVmIWa.js";
import "./chunks/loading-DJ3qrupp.js";
import "./chunks/resolve-length-CwcuUiH_.js";
import "./chunks/anchor-Dv7Zhfv4.js";
import "./chunks/registry-BWY8tU_Q.js";
import "./chunks/shortcuts-ZyR_YE_q.js";
import "./bk-kbd.js";
import "./bk-tooltip.js";
import "./chunks/submit-BFiXnMTZ.js";
import "./chunks/rolldown-runtime-BMBA7GOT.js";
import "./chunks/label-DmUQDmlB.js";
import { a as e, n as t, u } from "./chunks/lit-CE6ENMV5.js";
import { i as r, t as i } from "./chunks/define-DhPnT8na.js";
import { c, t as o } from "./chunks/i18n-CZhU98gG.js";
import { t as s } from "./chunks/same-data-Cn9XjJGn.js";
import { i as a, n } from "./chunks/events-CslF_ewR.js";
import { n as l } from "./chunks/slots-C2tjcZWf.js";
import { C as d, t as f, y as p } from "./chunks/styles-BzahBZEO.js";
import "./bk-button.js";
import "./chunks/bk-icon-B8wE5OBX.js";
import "./bk-spinner.js";
import "./chunks/add-Bki_Hz9C.js";
import "./chunks/chevron-down-EqO1rUOU.js";
import "./chunks/delete-IJJPd_U_.js";
import "./chunks/update-BE6mIvST.js";
// dist/i18n/parts/en/components/bk-code-diff.js
c("en", "components/bk-code-diff", {
	diffAdded: "added",
	diffCounts: {
		by: "added",
		one: "{added} line added, {removed} removed",
		other: "{added} lines added, {removed} removed"
	},
	diffDeleted: "deleted",
	diffNew: "new",
	diffNoChanges: "No line changes",
	diffRemoved: "removed",
	diffRenamed: "renamed",
	diffRetry: "Try again",
	loading: "Loading…"
});
// dist/components/bk-code-diff.js
var m = 3, h = 4e3, g = (e) => e === "" ? [] : e.replace(/\n$/, "").split("\n");
function _(e, t, u = m) {
	let r = g(e), i = g(t), c = 0;
	for (; c < r.length && c < i.length && r[c] === i[c];) c++;
	let o = 0;
	for (; o < r.length - c && o < i.length - c && r[r.length - 1 - o] === i[i.length - 1 - o];) o++;
	let s = r.slice(c, r.length - o), a = i.slice(c, i.length - o), n = [];
	if (s.length * a.length > h * h / 16) n.push(...s.map((e) => ({
		type: "del",
		text: e
	})), ...a.map((e) => ({
		type: "add",
		text: e
	})));
	else {
		let e = s.length, t = a.length, u = Array.from({ length: e + 1 }, () => new Uint32Array(t + 1));
		for (let r = e - 1; r >= 0; r--) for (let e = t - 1; e >= 0; e--) u[r][e] = s[r] === a[e] ? u[r + 1][e + 1] + 1 : Math.max(u[r + 1][e], u[r][e + 1]);
		let r = 0, i = 0;
		for (; r < e || i < t;) r < e && i < t && s[r] === a[i] ? (n.push({
			type: "ctx",
			text: s[r]
		}), r++, i++) : i >= t || r < e && u[r + 1][i] >= u[r][i + 1] ? n.push({
			type: "del",
			text: s[r++]
		}) : n.push({
			type: "add",
			text: a[i++]
		});
	}
	let l = [
		...r.slice(0, c).map((e) => ({
			type: "ctx",
			text: e
		})),
		...n,
		...r.slice(r.length - o).map((e) => ({
			type: "ctx",
			text: e
		}))
	], d = l.map(() => !1);
	l.forEach((e, t) => {
		if (e.type !== "ctx") for (let e = Math.max(0, t - u); e <= Math.min(l.length - 1, t + u); e++) d[e] = !0;
	});
	let f = [];
	return l.forEach((e, t) => {
		d[t] ? f.push(e) : f.length && f.at(-1)?.type !== "gap" && f.push({
			type: "gap",
			text: ""
		});
	}), f.at(-1)?.type === "gap" && f.pop(), f;
}
var v = class extends r {
	static properties = {
		files: {
			attribute: !1,
			hasChanged: s
		},
		collapsed: {
			type: Boolean,
			reflect: !0
		},
		chosen: { state: !0 }
	};
	slots = new l(this);
	i18n = new o(this);
	constructor() {
		super(), this.files = [], this.collapsed = !1, this.chosen = /* @__PURE__ */ new Map();
	}
	static styles = [
		f,
		d,
		p,
		u`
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
    .note { margin-block-start: var(--bk-space-1-5); padding: var(--bk-space-1-5) var(--bk-space-3) 0; border-block-start: var(--bk-border-width) solid var(--bk-code-diff-border, var(--bk-line)); font-family: var(--bk-font); font-size: var(--bk-text-xs); color: var(--bk-text-muted); }
    .failed { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: var(--bk-space-2); padding: var(--bk-space-1-5) var(--bk-space-3); font-family: var(--bk-font); color: var(--bk-danger-text); }
    ::slotted(*) { padding-inline: var(--bk-space-3); font-family: var(--bk-font); }
    .empty { padding: var(--bk-space-1-5) var(--bk-space-3); color: var(--bk-text-faint); font-size: var(--bk-text-xs); }
    @media (forced-colors: active) {
      .line.add, .line.del { forced-color-adjust: none; background: Canvas; color: CanvasText; }
      .line.add .sign, .line.del .sign { color: Highlight; }
    }
  `
	];
	willUpdate(e) {
		e.has("collapsed") && this.hasUpdated && (this.chosen = /* @__PURE__ */ new Map());
	}
	isOpen(e) {
		let t = this.files?.[e];
		return t ? this.chosen.get(t.path) ?? !(this.collapsed || this.isPending(t, e)) : !1;
	}
	isPending(e, t) {
		return !e.lines && !this.slots.has(`file-${t}`);
	}
	toggle(e) {
		let t = this.files[e], u = !this.isOpen(e);
		this.chosen = new Map(this.chosen).set(t.path, u), a(this, u), u && this.load(e);
	}
	load(e) {
		let t = this.files[e];
		this.isPending(t, e) && n(this, "loadfile", {
			file: t,
			index: e
		});
	}
	counts(e) {
		return {
			added: e.added ?? e.lines?.filter((e) => e.type === "add").length,
			removed: e.removed ?? e.lines?.filter((e) => e.type === "del").length
		};
	}
	render() {
		let u = this.i18n.t.bind(this.i18n);
		return (this.files ?? []).map((r, i) => {
			let { added: c, removed: o } = this.counts(r), s = this.isOpen(i), a = `lines-${i}`;
			return e`<div class="file ${s ? "open" : ""}" part="file">
        <button class="heading interactive" part="heading" type="button" aria-expanded=${String(s)} aria-controls=${a} @click=${() => this.toggle(i)}>
          <bk-icon class="chevron" name="chevron-down"></bk-icon>
          <span class="path" title=${r.path}><bdi>${r.path}</bdi></span>
          ${r.kind && r.kind !== "update" ? e`<span class="kind">${u(r.kind === "add" ? "diffNew" : r.kind === "delete" ? "diffDeleted" : "diffRenamed")}</span>` : t}
          ${c === void 0 && o === void 0 ? t : e`<span class="sr-only">${u("diffCounts", {
				added: c ?? 0,
				removed: o ?? 0
			})}</span>`}
          ${c ? e`<span class="add-n" aria-hidden="true">+${c}</span>` : t}
          ${o ? e`<span class="del-n" aria-hidden="true">−${o}</span>` : t}
        </button>
        <div class="lines" part="lines" id=${a} ?hidden=${!s} aria-busy=${s && !r.error && this.isPending(r, i) ? "true" : t}>
          <slot name=${`file-${i}`}></slot>${this.slots.has(`file-${i}`) ? t : r.lines ? r.lines.length ? r.lines.map((r) => r.type === "gap" ? e`<div class="gap" aria-hidden="true"></div>` : e`<div class="line ${r.type}"><span class="sign" aria-hidden="true">${r.type === "add" ? "+" : r.type === "del" ? "−" : ""}</span><span>${r.type === "ctx" ? t : e`<span class="sr-only">${u(r.type === "add" ? "diffAdded" : "diffRemoved")}: </span>`}${r.text || " "}</span></div>`) : e`<div class="empty">${u("diffNoChanges")}</div>` : this.renderPending(r, i)}
          ${r.note ? e`<div class="note" part="note">${r.note}</div>` : t}
        </div>
      </div>`;
		});
	}
	renderPending(t, u) {
		let r = this.i18n.t.bind(this.i18n);
		return t.error ? e`<div class="failed"><span role="alert">${t.error}</span><bk-button size="sm" @click=${() => this.load(u)}>${r("diffRetry")}</bk-button></div>` : e`<div class="empty"><bk-spinner size="sm"></bk-spinner> ${r("loading")}</div>`;
	}
};
i("bk-code-diff", v);
export { v as BkCodeDiff, _ as lineDiff };
