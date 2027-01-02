import "./look-DOEVNJBy.js";
import "./rolldown-runtime-BMBA7GOT.js";
import "./state-C5jUTwtS.js";
import { at as e, f as i, h as n, lt as r } from "./base-BHYrK8c5.js";
import { t } from "./common-DByvcmBg.js";
// dist/internal/stars.js
var a = "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 24 24\" fill=\"currentColor\" stroke=\"currentColor\" stroke-width=\"2.4\" stroke-linejoin=\"round\"><path d=\"M12 3.4 14.75 9.32 21.2 10.1 16.43 14.53 17.69 20.9 12 17.73 6.31 20.9 7.57 14.53 2.8 10.1 9.25 9.32Z\"/></svg>";
function o() {
	i("star-filled") || n({ "star-filled": a });
}
function s(e) {
	return i(`${e}-filled`) ? `${e}-filled` : e;
}
function c(i, n) {
	return e`<span class="layer empty"><bk-icon name=${i}></bk-icon></span>
    <span class="layer filled" style=${t({ "--_bk-stars-fill": String(n) })}><bk-icon name=${i}></bk-icon></span>`;
}
var l = r`
  .layer { grid-area: 1 / 1; display: grid; }
  .empty { color: var(--_bk-stars-empty); }
  .filled { color: var(--_bk-stars-filled); clip-path: inset(0 calc((1 - var(--_bk-stars-fill)) * 100%) 0 0); }
  :host(:dir(rtl)) .filled { clip-path: inset(0 0 0 calc((1 - var(--_bk-stars-fill)) * 100%)); }
  @media (forced-colors: active) { .empty { color: GrayText; } .filled { color: Highlight; } }
`;
export { l as i, c as n, s as r, o as t };
