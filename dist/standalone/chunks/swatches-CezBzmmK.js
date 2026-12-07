import "./directive-CwRgozUW.js";
import "./style-map-BMvn17E7.js";
import "./tokens-bv_cwaDR.js";
import "./define-Bn9pvQ8I.js";
import "./styles-DasXxGNe.js";
import { a as e, d as t, u as n } from "./lit-D8x-qXgH.js";
import { t as r } from "./if-defined-z_20pBRr.js";
import "../bk-swatch.js";
// dist/internal/swatches.js
var i = (e) => n`
  /* The swatch sits one step inside its button (room for the ring): the row comes out by that step, so the colours line up with the label. */
  .swatches { display: flex; flex-wrap: wrap; gap: var(${t(e)}-gap, var(--bk-space-1)); margin: calc(-1 * var(--bk-space-0)); }
  .swatch {
    display: grid; place-items: center; padding: 0; margin: 0; border: 0; background: none; font: inherit;
    inline-size: var(--_bk-swatch-row-size, var(--bk-space-6)); block-size: var(--_bk-swatch-row-size, var(--bk-space-6));
    border-radius: var(${t(e)}-radius, var(--bk-radius-sm));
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
function a(t) {
	let n = t.items.length, i = (e, r) => {
		let i = t.host.matches(":dir(rtl)"), a = {
			ArrowRight: r + (i ? -1 : 1),
			ArrowDown: r + 1,
			ArrowLeft: r + (i ? 1 : -1),
			ArrowUp: r - 1,
			Home: 0,
			End: n - 1
		}[e.key];
		if (a === void 0) return;
		e.preventDefault();
		let o = (a + n) % n;
		t.pick(o), t.host.updateComplete.then(() => t.host.renderRoot.querySelectorAll(".swatch")[o]?.focus());
	};
	return e`<div class="swatches" part="swatches" role="radiogroup" aria-label=${r(t.labelledby ? void 0 : t.label)}
      aria-labelledby=${r(t.labelledby)} aria-describedby=${r(t.describedby)}
      aria-required=${r(t.required ? "true" : void 0)} aria-invalid=${r(t.invalid ? "true" : void 0)}>
    ${t.items.map((n, r) => {
		let a = t.checked >= 0 ? r === t.checked : r === 0;
		return e`<button type="button" class="swatch interactive ${t.shape === "circle" ? "round" : ""}" part="swatch" role="radio"
        aria-checked=${r === t.checked ? "true" : "false"} aria-label=${n.label} title=${n.label}
        tabindex=${a && !t.disabled ? "0" : "-1"} ?disabled=${t.disabled}
        @click=${() => t.pick(r)} @keydown=${(e) => i(e, r)}>
        <bk-swatch size="sm" shape=${t.shape ?? "square"} color=${n.color} variant=${n.color ? "solid" : "dashed"}></bk-swatch></button>`;
	})}
  </div>`;
}
export { i as n, a as t };
