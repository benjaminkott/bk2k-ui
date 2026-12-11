import { d as e, u as t } from "./lit-D8x-qXgH.js";
// dist/internal/hue.js
function n(e) {
	let t = 0;
	for (let n = 0; n < e.length; n++) t = t * 31 + e.charCodeAt(n) >>> 0;
	return t % 360;
}
function r(e) {
	return {
		bg: `light-dark(oklch(0.9 0.05 ${e}), oklch(0.36 0.06 ${e}))`,
		fg: `light-dark(oklch(0.38 0.09 ${e}), oklch(0.9 0.06 ${e}))`
	};
}
var i = r("var(--_bk-hue-h)"), a = t`
  :host {
    --_bk-hue-bg: ${e(i.bg)};
    --_bk-hue-fg: ${e(i.fg)};
  }
`;
export { a as n, n as t };
