import "./look-DOEVNJBy.js";
import { lt as e } from "./base-BHYrK8c5.js";
// dist/internal/picture-tags.js
var t = e`
  .tag {
    --_bk-picture-tag-row: (max(var(--bk-target-min), var(--bk-line-height-tight) + 2 * var(--bk-space-1)) + var(--bk-space-1));
    position: absolute; z-index: 1; display: inline-flex; align-items: center; min-block-size: calc(var(--bk-line-height-tight) + 2 * var(--bk-space-1));
    margin: 0; padding: 0 var(--bk-space-2); border: 0; border-radius: var(--bk-radius-sm); white-space: nowrap; cursor: pointer; pointer-events: auto;
    background: var(--_bk-picture-tag-bg); color: var(--_bk-picture-tag-fg);
    font: inherit; font-size: var(--bk-text-xs); line-height: var(--bk-line-height-tight); font-weight: var(--bk-weight-medium);
  }
  /* A finger gets a larger area; the tag stays small on the picture. */
  .tag::after { content: ""; position: absolute; inset: min(0px, calc((100% - var(--bk-target-min)) / 2)); }
  .tag[aria-pressed="true"] { background: var(--_bk-picture-tag-chosen-bg); color: var(--_bk-picture-tag-chosen-fg); }
  @media (hover: hover) { .tag:hover { background-image: linear-gradient(var(--bk-hover), var(--bk-hover)); } }
  .tag:active { background-image: linear-gradient(var(--bk-pressed), var(--bk-pressed)); }
  .tag:focus { outline: none; }
  .tag:focus-visible { outline: var(--bk-focus-ring); outline-offset: var(--bk-focus-offset); }
  @media (forced-colors: active) { .tag { border: var(--bk-border-width) solid ButtonText; } .tag[aria-pressed="true"] { forced-color-adjust: none; background: Highlight; color: HighlightText; } }
`, n = 360, r = 7, i = 16;
function a(e) {
	let t = e.map((e, t) => t).sort((t, n) => e[t].y - e[n].y || t - n), a = /* @__PURE__ */ new Map();
	for (let o of t) {
		let { x: t, y: s, label: c } = e[o], l = /* @__PURE__ */ new Map([[s, 0]]);
		for (let [o, s] of a) {
			let a = Math.min(.6, Math.max(.25, (Math.max(c.length, e[o].label.length) * r + i) / n));
			if (Math.abs(e[o].x - t) < a) for (let [e, t] of s) l.set(e, Math.max(l.get(e) ?? 0, t + 1));
		}
		a.set(o, l);
	}
	return e.map((e, t) => `max(${[...a.get(t)].map(([e, t]) => `${e * 100}% + ${t} * var(--_bk-picture-tag-row)`).join(", ")})`);
}
export { a as n, t };
