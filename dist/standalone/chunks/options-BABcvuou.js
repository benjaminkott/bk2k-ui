import "./look-DOEVNJBy.js";
import "./rolldown-runtime-BMBA7GOT.js";
import "./state-C5jUTwtS.js";
import "./parts-wdcVs4U-.js";
import "./hue-B9O5xeaz.js";
import "./../bk-status-dot.js";
import { at as e, j as t, lt as n, nt as r } from "./base-BHYrK8c5.js";
import { st as i, t as a } from "./common-DByvcmBg.js";
import "../bk-avatar.js";
import "../bk-skeleton.js";
import "./icons-shared-D12Y9uf9.js";
import "./match-BtieAuj3.js";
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
	for (; r > 0 && !((i += n) < 0 || i >= e.length);) e[i].disabled || (a = i, r--);
	return a;
}
function l(e, t) {
	return c(e, t === 1 ? -1 : e.length, t);
}
function u(e) {
	let t = [], n, r = 0;
	return e.forEach((e, i) => {
		(i === 0 || e.group !== n) && ((n = e.group) === void 0 ? r++ : t.push({
			group: n,
			n: r++
		})), t.push(i);
	}), t;
}
function d(e, t) {
	if (t < 0) return -1;
	for (let n = Math.min(t, e.length - 1); n < e.length; n++) if (e[n] === t) return n;
	return -1;
}
function f(t, n) {
	let o = t.length - +!!t[0]?.all, s = t.some((e) => e.description), c = (s, c = !1) => {
		let l = t[s], u = !!l.all, d = c && !u ? s + 1 - +!!t[0]?.all : void 0;
		return e`<div role="option" part="option" id="${n.prefix}-opt-${s}" data-value=${u ? r : l.value}
        class="option ${s === n.active ? "active" : ""} ${l.group ? "grouped" : ""} ${u ? "all" : ""}"
        aria-selected=${u ? r : n.selected(l) ? "true" : "false"} aria-checked=${u ? n.allState ?? "false" : r}
        aria-disabled=${i(l.disabled ? "true" : void 0)}
        aria-posinset=${i(d)} aria-setsize=${i(d === void 0 ? void 0 : o)}
        @click=${(e) => n.pick(s, e)} @mousemove=${n.hover ? () => n.hover(s) : r}>
      ${l.icon ? e`<bk-icon class="icon" name=${l.icon}></bk-icon>` : r}
      ${l.avatar === void 0 ? r : e`<bk-avatar class="avatar" size="sm" name=${l.label} src=${i(l.avatar || void 0)} decorative></bk-avatar>`}
      ${l.status ? e`<span class="status" style=${a({ "--_bk-options-status": `var(--bk-${l.status}-solid)` })}></span>` : r}
      <span class="text"><span class="label">${n.label && !u ? n.label(l) : l.label}</span>${l.description ? e`<span class="description" part="description">${l.description}</span>` : r}</span>
      ${l.meta ? e`<span class="meta" part="meta">${l.meta}</span>` : r}
      ${l.badge ? e`<span class="badge" part="badge">${l.badge}</span>` : r}
      ${n.check === !1 ? r : e`<bk-icon class="check" part="check" name=${u && n.allState === "mixed" ? "remove" : "check"}></bk-icon>`}
    </div>`;
	}, l = n.virtual;
	if (l?.active) {
		let r = n.rows ?? u(t), i = [];
		for (let t = l.start; t < l.end && t < r.length; t++) {
			let a = r[t];
			i.push(typeof a == "number" ? c(a, !0) : e`<div class="group-label" part="group" id="${n.prefix}-group-${a.n}" role="presentation">${a.group}</div>`);
		}
		return e`<div class="vtrack ${s ? "described" : ""}" style=${a({ blockSize: `${l.total}px` })}>
      <div class="vwindow" style=${a({ transform: `translateY(${l.offset}px)` })}>${i}</div>
    </div>`;
	}
	let d = [];
	return t.forEach((e, t) => {
		let n = d.at(-1);
		n && n.group === e.group ? n.items.push(t) : d.push({
			group: e.group,
			items: [t]
		});
	}), e`${d.map((t, r) => t.group === void 0 ? t.items.map((e) => c(e)) : e`<div role="group" aria-labelledby="${n.prefix}-group-${r}">
        <div class="group-label" part="group" id="${n.prefix}-group-${r}" role="presentation">${t.group}</div>
        ${t.items.map((e) => c(e))}
      </div>`)}`;
}
function p(t) {
	return e`${t ? e`<div class="loading-row" part="loading" aria-hidden="true"><bk-skeleton></bk-skeleton></div>` : r}<div class="sentinel" aria-hidden="true"></div>`;
}
var m = n`
  ${t}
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
  /* A selected option keeps its tint: the pointer and the keyboard add theirs to it. */
  @media (hover: hover) {
    [role="option"][aria-selected="true"]:not([aria-disabled="true"]):hover { background: linear-gradient(var(--_bk-opt-hover, var(--bk-hover)) 0 0) var(--_bk-opt-selected-bg, transparent); }
  }
  [role="option"][aria-selected="true"].active { background: linear-gradient(var(--_bk-opt-active, var(--bk-hover)) 0 0) var(--_bk-opt-selected-bg, transparent); }
  [role="option"][aria-selected="true"]:not([aria-disabled="true"]):active { background: linear-gradient(var(--_bk-opt-pressed, var(--bk-pressed)) 0 0) var(--_bk-opt-selected-bg, transparent); }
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
export { p as a, c, s as i, u as n, f as o, m as r, d as s, l as t };
