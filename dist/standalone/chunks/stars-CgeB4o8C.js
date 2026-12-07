import "./directive-CwRgozUW.js";
import "./tokens-bv_cwaDR.js";
import "./define-BvAAyfAu.js";
import "./styles-DasXxGNe.js";
import { a as e, u as t } from "./lit-D8x-qXgH.js";
import { i as n, t as r } from "./registry-BTiSxoP0.js";
import { t as i } from "./style-map-BMvn17E7.js";
import "./bk-icon-CzXq7ZGL.js";
// dist/internal/stars.js
var a = "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 24 24\" fill=\"currentColor\" stroke=\"currentColor\" stroke-width=\"2.4\" stroke-linejoin=\"round\"><path d=\"M12 3.4 14.75 9.32 21.2 10.1 16.43 14.53 17.69 20.9 12 17.73 6.31 20.9 7.57 14.53 2.8 10.1 9.25 9.32Z\"/></svg>";
function o() {
	r("star-filled") || n({ "star-filled": a });
}
function s(e) {
	return r(`${e}-filled`) ? `${e}-filled` : e;
}
function c(t, n) {
	return e`<span class="layer empty"><bk-icon name=${t}></bk-icon></span>
    <span class="layer filled" style=${i({ "--_bk-stars-fill": String(n) })}><bk-icon name=${t}></bk-icon></span>`;
}
var l = t`
  .layer { grid-area: 1 / 1; display: grid; }
  .empty { color: var(--_bk-stars-empty); }
  .filled { color: var(--_bk-stars-filled); clip-path: inset(0 calc((1 - var(--_bk-stars-fill)) * 100%) 0 0); }
  :host(:dir(rtl)) .filled { clip-path: inset(0 0 0 calc((1 - var(--_bk-stars-fill)) * 100%)); }
  @media (forced-colors: active) { .empty { color: GrayText; } .filled { color: Highlight; } }
`;
export { l as i, c as n, s as r, o as t };
