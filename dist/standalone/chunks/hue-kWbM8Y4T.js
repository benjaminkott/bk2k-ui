import { g as e } from "./define-ck1XlDEh.js";
// dist/internal/hue.js
function t(e) {
	let t = 0;
	for (let n = 0; n < e.length; n++) t = t * 31 + e.charCodeAt(n) >>> 0;
	return t % 360;
}
var n = e`
  :host {
    --_bk-hue-bg: light-dark(oklch(0.9 0.05 var(--_bk-hue-h)), oklch(0.36 0.06 var(--_bk-hue-h)));
    --_bk-hue-fg: light-dark(oklch(0.38 0.09 var(--_bk-hue-h)), oklch(0.9 0.06 var(--_bk-hue-h)));
  }
`;
export { n, t };
