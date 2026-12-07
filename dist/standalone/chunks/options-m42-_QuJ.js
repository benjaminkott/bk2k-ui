import "./directive-CwRgozUW.js";
import "./tokens-bv_cwaDR.js";
import "./define-Bn9pvQ8I.js";
import "./host-vars-DTKbhBPu.js";
import "./slots-CMcjrBqF.js";
import "./i18n-BcvrIcOe.js";
import "./hue-vLbNdAEl.js";
import "./registry-BTiSxoP0.js";
import "./rolldown-runtime-BMBA7GOT.js";
import "./info-DxwIeCXS.js";
import "./warning-BxRrPipZ.js";
import "./../bk-status-dot.js";
import "./image-t401521J.js";
import "./person-DE-elrsL.js";
import "./schedule-DyvwyPft.js";
import "./loading-B37QBUkv.js";
import { a as e, n as t, u as n } from "./lit-D8x-qXgH.js";
import { t as r } from "./if-defined-z_20pBRr.js";
import { t as i } from "./style-map-BMvn17E7.js";
import { p as a } from "./styles-DasXxGNe.js";
import "../bk-avatar.js";
import "./bk-icon-EHqYTWca.js";
import "../bk-skeleton.js";
import "./check-BkWcIJJJ.js";
import "./description-DXoJ8atg.js";
import "./label-cokyRPHN.js";
import "./remove-3A4Fpn3J.js";
// dist/internal/options.js
function o(e, t, n = !1) {
	return {
		value: e.value,
		label: e.label || e.textContent?.trim() || e.value,
		disabled: e.disabled || n,
		icon: e.dataset.icon,
		avatar: e.dataset.avatar,
		description: e.dataset.description,
		group: t,
		meta: e.dataset.meta,
		badge: e.dataset.badge,
		status: e.dataset.status
	};
}
function s(e) {
	let t = [];
	for (let n of e.children) if (n instanceof HTMLOptionElement) t.push(o(n));
	else if (n instanceof HTMLOptGroupElement) for (let e of n.querySelectorAll("option")) t.push(o(e, n.label, n.disabled));
	return t;
}
function c(e, t, n, r = 1) {
	let i = t, a = t;
	for (; r > 0 && (i += n, !(i < 0 || i >= e.length));) e[i].disabled || (a = i, r--);
	return a;
}
function l(e, t) {
	return c(e, t === 1 ? -1 : e.length, t);
}
var u = /* @__PURE__ */ new Map();
function d(e) {
	let t = e || "", n = u.get(t);
	return n || (n = new Intl.Collator(e || void 0, {
		sensitivity: "base",
		usage: "search"
	}), u.set(t, n)), n;
}
var f = /* @__PURE__ */ new Set(["de"]), p = new Intl.Collator("en", { sensitivity: "base" }), m = (e) => e.normalize("NFD").replace(/\p{M}/gu, "");
function h(e, t, n) {
	if (d(n).compare(e, t) === 0) return !0;
	let r = (n || "").split("-")[0].toLowerCase();
	return f.has(r) && p.compare(m(e), m(t)) === 0;
}
var g = (e) => e.match(/\P{M}\p{M}*/gu) ?? [], _ = (e) => e.trim().split(/\s+/).filter(Boolean);
function v(e, t, n) {
	return h(e.trim(), t.trim(), n);
}
function y(e, t, n) {
	let r = _(t);
	if (!r.length) return [];
	let i = g(e), a = [0];
	for (let e of i) a.push(a[a.length - 1] + e.length);
	let o = [];
	for (let t of r) {
		let r = g(t).length, s = [
			r,
			r - 1,
			r + 1
		].filter((e) => e > 0), c = null;
		for (let r = 0; r < i.length && !c; r++) for (let o of s) if (!(r + o > i.length) && h(e.slice(a[r], a[r + o]), t, n)) {
			c = [a[r], a[r + o]];
			break;
		}
		if (!c) return null;
		o.push(c);
	}
	o.sort((e, t) => e[0] - t[0]);
	let s = [];
	for (let e of o) {
		let t = s.at(-1);
		t && e[0] <= t[1] ? t[1] = Math.max(t[1], e[1]) : s.push([...e]);
	}
	return s;
}
function b(e, t, n) {
	return y(e, t, n) !== null;
}
function x(e) {
	let t = [], n, r = 0;
	return e.forEach((e, i) => {
		(i === 0 || e.group !== n) && (n = e.group, n === void 0 ? r++ : t.push({
			group: n,
			n: r++
		})), t.push(i);
	}), t;
}
function S(e, t) {
	if (t < 0) return -1;
	for (let n = Math.min(t, e.length - 1); n < e.length; n++) if (e[n] === t) return n;
	return -1;
}
function C(n, a) {
	let o = n.length - +!!n[0]?.all, s = n.some((e) => e.description), c = (s, c = !1) => {
		let l = n[s], u = !!l.all, d = c && !u ? s + 1 - +!!n[0]?.all : void 0;
		return e`<div role="option" part="option" id="${a.prefix}-opt-${s}" data-value=${u ? t : l.value}
        class="option ${s === a.active ? "active" : ""} ${l.group ? "grouped" : ""} ${u ? "all" : ""}"
        aria-selected=${u ? t : a.selected(l) ? "true" : "false"} aria-checked=${u ? a.allState ?? "false" : t}
        aria-disabled=${r(l.disabled ? "true" : void 0)}
        aria-posinset=${r(d)} aria-setsize=${r(d === void 0 ? void 0 : o)}
        @click=${(e) => a.pick(s, e)} @mousemove=${a.hover ? () => a.hover(s) : t}>
      ${l.icon ? e`<bk-icon class="icon" name=${l.icon}></bk-icon>` : t}
      ${l.avatar === void 0 ? t : e`<bk-avatar class="avatar" size="sm" name=${l.label} src=${r(l.avatar || void 0)} decorative></bk-avatar>`}
      ${l.status ? e`<span class="status" style=${i({ "--_bk-options-status": `var(--bk-${l.status}-solid)` })}></span>` : t}
      <span class="text"><span class="label">${a.label && !u ? a.label(l) : l.label}</span>${l.description ? e`<span class="description" part="description">${l.description}</span>` : t}</span>
      ${l.meta ? e`<span class="meta" part="meta">${l.meta}</span>` : t}
      ${l.badge ? e`<span class="badge" part="badge">${l.badge}</span>` : t}
      ${a.check === !1 ? t : e`<bk-icon class="check" part="check" name=${u && a.allState === "mixed" ? "remove" : "check"}></bk-icon>`}
    </div>`;
	}, l = a.virtual;
	if (l?.active) {
		let t = a.rows ?? x(n), r = [];
		for (let n = l.start; n < l.end && n < t.length; n++) {
			let i = t[n];
			r.push(typeof i == "number" ? c(i, !0) : e`<div class="group-label" part="group" id="${a.prefix}-group-${i.n}" role="presentation">${i.group}</div>`);
		}
		return e`<div class="vtrack ${s ? "described" : ""}" style=${i({ blockSize: `${l.total}px` })}>
      <div class="vwindow" style=${i({ transform: `translateY(${l.offset}px)` })}>${r}</div>
    </div>`;
	}
	let u = [];
	return n.forEach((e, t) => {
		let n = u.at(-1);
		n && n.group === e.group ? n.items.push(t) : u.push({
			group: e.group,
			items: [t]
		});
	}), e`${u.map((t, n) => t.group === void 0 ? t.items.map((e) => c(e)) : e`<div role="group" aria-labelledby="${a.prefix}-group-${n}">
        <div class="group-label" part="group" id="${a.prefix}-group-${n}" role="presentation">${t.group}</div>
        ${t.items.map((e) => c(e))}
      </div>`)}`;
}
function w(n) {
	return e`${n ? e`<div class="loading-row" part="loading" aria-hidden="true"><bk-skeleton></bk-skeleton></div>` : t}<div class="sentinel" aria-hidden="true"></div>`;
}
var T = n`
  ${a}
  .group-label { --_bk-group-label-color: var(--bk-listbox-group-color); }
  [role="option"] {
    display: flex; align-items: center; gap: var(--bk-listbox-option-gap, var(--bk-row-gap));
    min-height: var(--_bk-opt-height, var(--bk-row-height));
    padding: var(--_bk-opt-pad-block, var(--bk-space-1)) var(--bk-listbox-option-padding-inline, var(--bk-row-pad-inline));
    border-radius: var(--bk-listbox-option-radius, var(--bk-row-radius));
    font-size: var(--_bk-opt-font, var(--bk-listbox-option-font-size, var(--bk-type-body))); line-height: var(--bk-line-height-tight);
    cursor: pointer; white-space: nowrap; user-select: none; -webkit-tap-highlight-color: transparent;
    transition: background-color var(--bk-duration-fast), color var(--bk-duration-fast);
  }
  [role="option"].grouped { padding-inline-start: var(--bk-space-4); }
  [role="option"] .text { flex: 1; min-width: 0; display: grid; gap: var(--bk-space-0); }
  [role="option"] .label, [role="option"] .description { overflow: hidden; text-overflow: ellipsis; }
  [role="option"] .description {
    font-size: var(--bk-text-xs); font-weight: var(--bk-weight-regular);
    color: var(--bk-listbox-option-description-color, var(--bk-text-muted));
  }
  [role="option"] .check { flex: none; visibility: hidden; color: var(--_bk-opt-selected-fg, var(--bk-accent-text)); --bk-icon-size: var(--bk-icon-sm); }
  [role="option"] .status {
    flex: none; inline-size: var(--bk-listbox-option-status-size, var(--bk-space-2)); aspect-ratio: 1;
    /* The dot stands in the column of an icon, so rows with a dot and rows with an icon share a start edge. */
    margin-inline: calc((var(--bk-icon-sm) - var(--bk-listbox-option-status-size, var(--bk-space-2))) / 2);
    border-radius: var(--bk-radius-full); background: var(--_bk-options-status);
  }
  @media (forced-colors: active) { [role="option"] .status { background: CanvasText; } }
  [role="option"] .meta {
    flex: none; max-inline-size: 40%; overflow: hidden; text-overflow: ellipsis;
    font-size: var(--bk-text-xs); font-weight: var(--bk-weight-regular);
    color: var(--bk-listbox-option-meta-color, var(--bk-text-muted));
  }
  [role="option"] .badge {
    flex: none; padding: 0 var(--bk-space-1-5); line-height: var(--bk-line-height-body);
    font-size: var(--bk-text-xs); font-weight: var(--bk-weight-medium);
    color: var(--bk-listbox-option-badge-fg, var(--bk-text-muted));
    background: var(--bk-listbox-option-badge-bg, var(--bk-neutral-soft));
    border-radius: var(--bk-radius-chip, var(--bk-radius-sm));
  }
  [role="option"] .avatar { flex: none; }
  [role="option"] .icon { flex: none; color: var(--bk-listbox-option-icon-color, var(--bk-text-muted)); --bk-icon-size: var(--bk-icon-sm); }
  [role="option"][aria-selected="true"] {
    color: var(--_bk-opt-selected-fg, var(--bk-accent-text)); font-weight: var(--_bk-opt-selected-weight, var(--bk-weight-medium));
    background: var(--_bk-opt-selected-bg, transparent);
  }
  [role="option"][aria-selected="true"] .check, [role="option"]:is([aria-checked="true"], [aria-checked="mixed"]) .check { visibility: inherit; }
  /* "Select all" stands apart from the options it chooses. */
  [role="option"].all { font-weight: var(--bk-listbox-select-all-font-weight, var(--bk-weight-medium)); }
  @media (hover: hover) {
    [role="option"]:not([aria-disabled="true"]):hover { background: var(--_bk-opt-hover, var(--bk-hover)); }
  }
  [role="option"].active { background: var(--_bk-opt-active, var(--bk-hover)); }
  [role="option"]:not([aria-disabled="true"]):active { background: var(--_bk-opt-pressed, var(--bk-pressed)); }
  [role="option"][aria-disabled="true"] { opacity: var(--bk-disabled-opacity); cursor: not-allowed; }

  /* A virtual list: a track of the full height, the rendered window moved into place. Every row has one height. */
  .vtrack {
    position: relative;
    --_bk-options-vrow: var(--bk-listbox-virtual-row-height, var(--_bk-opt-height, var(--bk-row-height)));
  }
  .vtrack.described {
    --_bk-options-vrow: var(--bk-listbox-virtual-row-height, calc(var(--_bk-opt-height, var(--bk-row-height)) + round(up, calc(var(--bk-text-xs) * var(--bk-leading-tight)), 1px)));
  }
  .vwindow { position: absolute; inset-inline: 0; inset-block-start: 0; display: grid; gap: var(--_bk-options-gap, 0px); }
  .vwindow > [role="option"], .vwindow > .group-label { block-size: var(--_bk-options-vrow); min-block-size: 0; overflow: hidden; }
  .vwindow > .group-label { display: flex; align-items: flex-end; }

  /* The end of a list that loads more. */
  .loading-row {
    display: flex; align-items: center; min-height: var(--_bk-opt-height, var(--bk-row-height));
    padding: var(--_bk-opt-pad-block, var(--bk-space-1)) var(--bk-listbox-option-padding-inline, var(--bk-row-pad-inline));
  }
  .loading-row bk-skeleton { flex: 1; --bk-skeleton-width: var(--bk-listbox-loading-width, 60%); }
  /* It covers the last stretch of the list: the list loads more when that stretch comes into view. */
  .sentinel {
    block-size: var(--_bk-loadmore-distance, var(--bk-space-16)); margin-block-start: calc(-1 * var(--_bk-loadmore-distance, var(--bk-space-16)));
    pointer-events: none;
  }

  @media (forced-colors: active) {
    [role="option"].active { outline: 2px solid Highlight; outline-offset: -2px; }
    [role="option"]:is([aria-selected="true"], [aria-checked="true"], [aria-checked="mixed"]) .check { color: Highlight; }
    [role="option"][aria-disabled="true"] { color: GrayText; opacity: 1; }
  }
`;
export { T as a, C as c, c as d, x as i, S as l, y as n, s as o, b as r, w as s, l as t, v as u };
