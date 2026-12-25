import "./directive-CwRgozUW.js";
import "./tokens-ddP0ebZQ.js";
import "./define-WfZfIn-y.js";
import "./styles-BFPFCrrC.js";
import { a, u as r } from "./lit-CE6ENMV5.js";
import { i, t } from "./registry-BWY8tU_Q.js";
import { t as n } from "./style-map-BYZZXTL2.js";
import "./bk-icon-CV9Kr1gS.js";
// dist/internal/stars.js
var e = "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 24 24\" fill=\"currentColor\" stroke=\"currentColor\" stroke-width=\"2.4\" stroke-linejoin=\"round\"><path d=\"M12 3.4 14.75 9.32 21.2 10.1 16.43 14.53 17.69 20.9 12 17.73 6.31 20.9 7.57 14.53 2.8 10.1 9.25 9.32Z\"/></svg>";
function o() {
	t("star-filled") || i({ "star-filled": e });
}
function s(a) {
	return t(`${a}-filled`) ? `${a}-filled` : a;
}
function c(r, i) {
	return a`<span class="layer empty"><bk-icon name=${r}></bk-icon></span>
    <span class="layer filled" style=${n({ "--_bk-stars-fill": String(i) })}><bk-icon name=${r}></bk-icon></span>`;
}
var l = r`
  .layer { grid-area: 1 / 1; display: grid; }
  .empty { color: var(--_bk-stars-empty); }
  .filled { color: var(--_bk-stars-filled); clip-path: inset(0 calc((1 - var(--_bk-stars-fill)) * 100%) 0 0); }
  :host(:dir(rtl)) .filled { clip-path: inset(0 0 0 calc((1 - var(--_bk-stars-fill)) * 100%)); }
  @media (forced-colors: active) { .empty { color: GrayText; } .filled { color: Highlight; } }
`;
export { l as i, c as n, s as r, o as t };
