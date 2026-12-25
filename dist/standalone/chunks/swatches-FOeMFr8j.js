import "./directive-CwRgozUW.js";
import "./style-map-BYZZXTL2.js";
import "./tokens-Chigt90c.js";
import "./define-BakTEp2d.js";
import "./styles-X0gPQvC3.js";
import { a, d as r, u as n } from "./lit-CE6ENMV5.js";
import { t } from "./if-defined-Jy3ojgpy.js";
import "../bk-swatch.js";
// dist/internal/swatches.js
var i = (a) => n`
  /* The swatch sits one step inside its button (room for the ring): the row comes out by that step, so the colours line up with the label. */
  .swatches { display: flex; flex-wrap: wrap; gap: var(${r(a)}-gap, var(--bk-space-1)); margin: calc(-1 * var(--bk-space-0)); }
  .swatch {
    display: grid; place-items: center; padding: 0; margin: 0; border: 0; background: none; font: inherit;
    inline-size: var(--_bk-swatch-row-size, var(--bk-space-6)); block-size: var(--_bk-swatch-row-size, var(--bk-space-6));
    border-radius: var(${r(a)}-radius, var(--bk-radius-sm));
    --_bk-interactive-focus-offset: var(--bk-focus-offset-inset);
  }
  .swatch.round { border-radius: var(--bk-radius-full); }
  .swatch bk-swatch { --bk-swatch-size-sm: calc(var(--_bk-swatch-row-size, var(--bk-space-6)) - 2 * var(--bk-space-0)); pointer-events: none; }
  .swatch[aria-checked="true"] bk-swatch { --bk-swatch-ring: var(--bk-text); --bk-swatch-ring-width: calc(2 * var(--bk-border-width)); }
  .swatch:disabled { cursor: not-allowed; }
  @media (forced-colors: active) {
    .swatch[aria-checked="true"] { outline: calc(2 * var(--bk-border-width)) solid Highlight; }
  }
`;
function e(r) {
	let n = r.items.length, i = (a, t) => {
		let i = r.host.matches(":dir(rtl)"), e = {
			ArrowRight: t + (i ? -1 : 1),
			ArrowDown: t + 1,
			ArrowLeft: t + (i ? 1 : -1),
			ArrowUp: t - 1,
			Home: 0,
			End: n - 1
		}[a.key];
		if (e === void 0) return;
		a.preventDefault();
		let o = (e + n) % n;
		r.pick(o), r.host.updateComplete.then(() => r.host.renderRoot.querySelectorAll(".swatch")[o]?.focus());
	};
	return a`<div class="swatches" part="swatches" role="radiogroup" aria-label=${t(r.labelledby ? void 0 : r.label)}
      aria-labelledby=${t(r.labelledby)} aria-describedby=${t(r.describedby)}
      aria-required=${t(r.required ? "true" : void 0)} aria-invalid=${t(r.invalid ? "true" : void 0)}>
    ${r.items.map((n, t) => {
		let e = r.checked >= 0 ? t === r.checked : t === 0;
		return a`<button type="button" class="swatch interactive ${r.shape === "circle" ? "round" : ""}" part="swatch" role="radio"
        aria-checked=${t === r.checked ? "true" : "false"} aria-label=${n.label} title=${n.label}
        tabindex=${e && !r.disabled ? "0" : "-1"} ?disabled=${r.disabled}
        @click=${() => r.pick(t)} @keydown=${(a) => i(a, t)}>
        <bk-swatch size="sm" shape=${r.shape ?? "square"} color=${n.color} variant=${n.color ? "solid" : "dashed"}></bk-swatch></button>`;
	})}
  </div>`;
}
export { i as n, e as t };
