import { f as e, l as t, o as n } from "./define-DuHOzgPA.js";
import { t as r } from "./if-defined-V0NKH5eD.js";
import { l as i } from "./styles-DGcyDZbc.js";
import "../bk-avatar.js";
import "./bk-icon-BAW6f1lK.js";
// dist/internal/options.js
function a(e, t, n = !1) {
	return {
		value: e.value,
		label: e.label || e.textContent?.trim() || e.value,
		disabled: e.disabled || n,
		icon: e.dataset.icon,
		avatar: e.dataset.avatar,
		hint: e.dataset.hint,
		group: t,
		meta: e.dataset.meta,
		badge: e.dataset.badge,
		status: e.dataset.status
	};
}
function o(e) {
	let t = [];
	for (let n of e.children) if (n instanceof HTMLOptionElement) t.push(a(n));
	else if (n instanceof HTMLOptGroupElement) for (let e of n.querySelectorAll("option")) t.push(a(e, n.label, n.disabled));
	return t;
}
function s(e, t, n, r = 1) {
	let i = t, a = t;
	for (; r > 0 && (i += n, !(i < 0 || i >= e.length));) e[i].disabled || (a = i, r--);
	return a;
}
function c(e, t) {
	return s(e, t === 1 ? -1 : e.length, t);
}
function l(e, i) {
	let a = [];
	e.forEach((e, t) => {
		let n = a.at(-1);
		n && n.group === e.group ? n.items.push(t) : a.push({
			group: e.group,
			items: [t]
		});
	});
	let o = (a) => {
		let o = e[a];
		return t`<div role="option" part="option" id="${i.prefix}-opt-${a}"
        class="option ${a === i.active ? "active" : ""} ${o.group ? "grouped" : ""}"
        aria-selected=${i.selected(o) ? "true" : "false"} aria-disabled=${r(o.disabled ? "true" : void 0)}
        @click=${(e) => i.pick(a, e)} @mousemove=${i.hover ? () => i.hover(a) : n}>
      ${o.icon ? t`<bk-icon class="icon" name=${o.icon}></bk-icon>` : n}
      ${o.avatar === void 0 ? n : t`<bk-avatar class="avatar" size="sm" name=${o.label} src=${r(o.avatar || void 0)} decorative></bk-avatar>`}
      ${o.status ? t`<span class="status" style="--_status: var(--bk-${o.status}-solid)"></span>` : n}
      <span class="text"><span class="label">${i.label ? i.label(o) : o.label}</span>${o.hint ? t`<span class="hint" part="hint">${o.hint}</span>` : n}</span>
      ${o.meta ? t`<span class="meta" part="meta">${o.meta}</span>` : n}
      ${o.badge ? t`<span class="badge" part="badge">${o.badge}</span>` : n}
      <bk-icon class="check" name="check"></bk-icon>
    </div>`;
	};
	return t`${a.map((e, n) => e.group === void 0 ? e.items.map(o) : t`<div role="group" aria-labelledby="${i.prefix}-group-${n}">
        <div class="group-label" part="group" id="${i.prefix}-group-${n}" role="presentation">${e.group}</div>
        ${e.items.map(o)}
      </div>`)}`;
}
var u = e`
  ${i}
  .group-label { --_group-label-color: var(--bk-listbox-group-color); }
  [role="option"] {
    display: flex; align-items: center; gap: var(--bk-listbox-option-gap, var(--bk-row-gap));
    min-height: var(--_opt-height, var(--bk-row-height));
    padding: var(--_opt-pad-block, var(--bk-space-1)) var(--bk-listbox-option-padding-inline, var(--bk-row-pad-inline));
    border-radius: var(--bk-listbox-option-radius, var(--bk-row-radius));
    font-size: var(--_opt-font, var(--bk-listbox-option-font-size, var(--bk-type-body))); line-height: var(--bk-leading-tight);
    cursor: pointer; white-space: nowrap; user-select: none; -webkit-tap-highlight-color: transparent;
    transition: background-color var(--bk-duration-fast), color var(--bk-duration-fast);
  }
  [role="option"].grouped { padding-inline-start: var(--bk-space-4); }
  [role="option"] .text { flex: 1; min-width: 0; display: grid; gap: var(--bk-space-0); }
  [role="option"] .label, [role="option"] .hint { overflow: hidden; text-overflow: ellipsis; }
  [role="option"] .hint {
    font-size: var(--bk-text-xs); font-weight: var(--bk-weight-regular);
    color: var(--bk-listbox-option-hint-color, var(--bk-text-muted));
  }
  [role="option"] .check { flex: none; visibility: hidden; color: var(--_opt-selected-fg, var(--bk-accent-text)); --bk-icon-size: var(--bk-icon-sm); }
  [role="option"] .status {
    flex: none; inline-size: var(--bk-listbox-option-status-size, var(--bk-space-2)); aspect-ratio: 1;
    border-radius: var(--bk-radius-full); background: var(--_status);
  }
  @media (forced-colors: active) { [role="option"] .status { background: CanvasText; } }
  [role="option"] .meta {
    flex: none; max-inline-size: 40%; overflow: hidden; text-overflow: ellipsis;
    font-size: var(--bk-text-xs); font-weight: var(--bk-weight-regular);
    color: var(--bk-listbox-option-meta-color, var(--bk-text-muted));
  }
  [role="option"] .badge {
    flex: none; padding: 0 var(--bk-space-1-5); line-height: var(--bk-leading-body);
    font-size: var(--bk-text-xs); font-weight: var(--bk-weight-medium);
    color: var(--bk-listbox-option-badge-fg, var(--bk-text-muted));
    background: var(--bk-listbox-option-badge-bg, var(--bk-neutral-soft));
    border-radius: var(--bk-radius-chip, var(--bk-radius-sm));
  }
  [role="option"] .avatar { flex: none; }
  [role="option"] .icon { flex: none; color: var(--bk-listbox-option-icon-color, var(--bk-text-muted)); --bk-icon-size: var(--bk-icon-sm); }
  [role="option"][aria-selected="true"] {
    color: var(--_opt-selected-fg, var(--bk-accent-text)); font-weight: var(--_opt-selected-weight, var(--bk-weight-medium));
    background: var(--_opt-selected-bg, transparent);
  }
  [role="option"][aria-selected="true"] .check { visibility: inherit; }
  @media (hover: hover) {
    [role="option"]:not([aria-disabled="true"]):hover { background: var(--_opt-hover, var(--bk-hover)); }
  }
  [role="option"].active { background: var(--_opt-active, var(--bk-hover)); }
  [role="option"]:not([aria-disabled="true"]):active { background: var(--_opt-pressed, var(--bk-pressed)); }
  [role="option"][aria-disabled="true"] { opacity: var(--bk-disabled-opacity); cursor: not-allowed; }
  @media (forced-colors: active) {
    [role="option"].active { outline: 2px solid Highlight; outline-offset: -2px; }
    [role="option"][aria-selected="true"] .check { color: Highlight; }
    [role="option"][aria-disabled="true"] { color: GrayText; opacity: 1; }
  }
`;
export { s as a, l as i, u as n, o as r, c as t };
