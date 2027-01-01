import "./chunks/look-DOEVNJBy.js";
import "./chunks/rolldown-runtime-BMBA7GOT.js";
import { F as e, K as t, W as n, Y as r, _, c, ct as o, it as s, t as d, tt as l, z as u } from "./chunks/base-BmP-RTiA.js";
import { a } from "./chunks/common-CB91Ehn2.js";
import { _ as f, y as p } from "./chunks/state-C5jUTwtS.js";
import "./chunks/icons-shared-CPoecUeC.js";
import "./chunks/update-ARAj0l8p.js";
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
function i(e, t, n = m) {
	let r = g(e), _ = g(t), c = 0;
	for (; c < r.length && c < _.length && r[c] === _[c];) c++;
	let o = 0;
	for (; o < r.length - c && o < _.length - c && r[r.length - 1 - o] === _[_.length - 1 - o];) o++;
	let s = r.slice(c, r.length - o), d = _.slice(c, _.length - o), l = [];
	if (s.length * d.length > h * h / 16) l.push(...s.map((e) => ({
		type: "del",
		text: e
	})), ...d.map((e) => ({
		type: "add",
		text: e
	})));
	else {
		let e = s.length, t = d.length, n = Array.from({ length: e + 1 }, () => new Uint32Array(t + 1));
		for (let r = e - 1; r >= 0; r--) for (let e = t - 1; e >= 0; e--) n[r][e] = s[r] === d[e] ? n[r + 1][e + 1] + 1 : Math.max(n[r + 1][e], n[r][e + 1]);
		let r = 0, _ = 0;
		for (; r < e || _ < t;) r < e && _ < t && s[r] === d[_] ? (l.push({
			type: "ctx",
			text: s[r]
		}), r++, _++) : _ >= t || r < e && n[r + 1][_] >= n[r][_ + 1] ? l.push({
			type: "del",
			text: s[r++]
		}) : l.push({
			type: "add",
			text: d[_++]
		});
	}
	let u = [
		...r.slice(0, c).map((e) => ({
			type: "ctx",
			text: e
		})),
		...l,
		...r.slice(r.length - o).map((e) => ({
			type: "ctx",
			text: e
		}))
	], a = u.map(() => !1);
	u.forEach((e, t) => {
		if (e.type !== "ctx") for (let e = Math.max(0, t - n); e <= Math.min(u.length - 1, t + n); e++) a[e] = !0;
	});
	let f = [];
	return u.forEach((e, t) => {
		a[t] ? f.push(e) : f.length && f.at(-1)?.type !== "gap" && f.push({
			type: "gap",
			text: ""
		});
	}), f.at(-1)?.type === "gap" && f.pop(), f;
}
var v = class extends r {
	static properties = {
		files: {
			attribute: !1,
			hasChanged: a
		},
		collapsed: {
			type: Boolean,
			reflect: !0
		},
		chosen: { state: !0 }
	};
	slots = new n(this);
	i18n = new d(this);
	constructor() {
		super(), this.files = [], this.collapsed = !1, this.chosen = /* @__PURE__ */ new Map();
	}
	static styles = [
		_,
		u,
		e,
		o`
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
		let t = this.files[e], n = !this.isOpen(e);
		this.chosen = new Map(this.chosen).set(t.path, n), p(this, n), n && this.load(e);
	}
	load(e) {
		let t = this.files[e];
		this.isPending(t, e) && f(this, "loadfile", {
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
		let e = this.i18n.t.bind(this.i18n);
		return (this.files ?? []).map((t, n) => {
			let { added: r, removed: _ } = this.counts(t), c = this.isOpen(n), o = `lines-${n}`;
			return s`<div class="file ${c ? "open" : ""}" part="file">
        <button class="heading interactive" part="heading" type="button" aria-expanded=${String(c)} aria-controls=${o} @click=${() => this.toggle(n)}>
          <bk-icon class="chevron" name="chevron-down"></bk-icon>
          <span class="path" title=${t.path}><bdi>${t.path}</bdi></span>
          ${t.kind && t.kind !== "update" ? s`<span class="kind">${e(t.kind === "add" ? "diffNew" : t.kind === "delete" ? "diffDeleted" : "diffRenamed")}</span>` : l}
          ${r === void 0 && _ === void 0 ? l : s`<span class="sr-only">${e("diffCounts", {
				added: r ?? 0,
				removed: _ ?? 0
			})}</span>`}
          ${r ? s`<span class="add-n" aria-hidden="true">+${r}</span>` : l}
          ${_ ? s`<span class="del-n" aria-hidden="true">−${_}</span>` : l}
        </button>
        <div class="lines" part="lines" id=${o} ?hidden=${!c} aria-busy=${c && !t.error && this.isPending(t, n) ? "true" : l}>
          <slot name=${`file-${n}`}></slot>${this.slots.has(`file-${n}`) ? l : t.lines ? t.lines.length ? t.lines.map((t) => t.type === "gap" ? s`<div class="gap" aria-hidden="true"></div>` : s`<div class="line ${t.type}"><span class="sign" aria-hidden="true">${t.type === "add" ? "+" : t.type === "del" ? "−" : ""}</span><span>${t.type === "ctx" ? l : s`<span class="sr-only">${e(t.type === "add" ? "diffAdded" : "diffRemoved")}: </span>`}${t.text || " "}</span></div>`) : s`<div class="empty">${e("diffNoChanges")}</div>` : this.renderPending(t, n)}
          ${t.note ? s`<div class="note" part="note">${t.note}</div>` : l}
        </div>
      </div>`;
		});
	}
	renderPending(e, t) {
		let n = this.i18n.t.bind(this.i18n);
		return e.error ? s`<div class="failed"><span role="alert">${e.error}</span><bk-button size="sm" @click=${() => this.load(t)}>${n("diffRetry")}</bk-button></div>` : s`<div class="empty"><bk-spinner size="sm"></bk-spinner> ${n("loading")}</div>`;
	}
};
t("bk-code-diff", v);
export { v as BkCodeDiff, i as lineDiff };
