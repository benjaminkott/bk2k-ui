import { p as e } from "./define-D5nfJz_H.js";
// dist/internal/hue.js
function t(e) {
	let t = 0;
	for (let n = 0; n < e.length; n++) t = t * 31 + e.charCodeAt(n) >>> 0;
	return t % 360;
}
var n = e`
  :host {
    --_hue-bg: light-dark(oklch(0.9 0.05 var(--_h)), oklch(0.36 0.06 var(--_h)));
    --_hue-fg: light-dark(oklch(0.38 0.09 var(--_h)), oklch(0.9 0.06 var(--_h)));
  }
`;
export { n, t };
