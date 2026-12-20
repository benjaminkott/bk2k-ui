import { d as e, u as t } from "./lit-DhzMfPbw.js";
// dist/internal/hue.js
function n(e) {
	let t = 0;
	for (let n = 0; n < e.length; n++) t = t * 31 + e.charCodeAt(n) >>> 0;
	return t % 360;
}
var r = function(e) {
	return {
		bg: `light-dark(oklch(0.9 0.05 ${e}), oklch(0.36 0.06 ${e}))`,
		fg: `light-dark(oklch(0.38 0.09 ${e}), oklch(0.9 0.06 ${e}))`
	};
}("var(--_bk-hue-h)"), i = t`
  :host {
    --_bk-hue-bg: ${e(r.bg)};
    --_bk-hue-fg: ${e(r.fg)};
  }
`;
export { i as n, n as t };
