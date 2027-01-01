import "./look-DOEVNJBy.js";
import "./rolldown-runtime-BMBA7GOT.js";
import "./state-C5jUTwtS.js";
import { ct as e, it as t, lt as n } from "./base-DaKMC_vQ.js";
import { st as r } from "./common-B4VP6NqQ.js";
import "../bk-swatch.js";
// dist/internal/swatches.js
var i = (t) => e`
  /* The swatch sits one step inside its button (room for the ring): the row comes out by that step, so the colours line up with the label. */
  .swatches { display: flex; flex-wrap: wrap; gap: var(${n(t)}-gap, var(--bk-space-1)); margin: calc(-1 * var(--bk-space-0)); }
  .swatch {
    display: grid; place-items: center; padding: 0; margin: 0; border: 0; background: none; font: inherit;
    inline-size: var(--_bk-swatch-row-size, var(--bk-space-6)); block-size: var(--_bk-swatch-row-size, var(--bk-space-6));
    border-radius: var(${n(t)}-radius, var(--bk-radius-sm));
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
function a(e) {
	let n = e.items.length, i = (t, r) => {
		let i = e.host.matches(":dir(rtl)"), a = {
			ArrowRight: r + (i ? -1 : 1),
			ArrowDown: r + 1,
			ArrowLeft: r + (i ? 1 : -1),
			ArrowUp: r - 1,
			Home: 0,
			End: n - 1
		}[t.key];
		if (a === void 0) return;
		t.preventDefault();
		let o = (a + n) % n;
		e.pick(o), e.host.updateComplete.then(() => e.host.renderRoot.querySelectorAll(".swatch")[o]?.focus());
	};
	return t`<div class="swatches" part="swatches" role="radiogroup" aria-label=${r(e.labelledby ? void 0 : e.label)}
      aria-labelledby=${r(e.labelledby)} aria-describedby=${r(e.describedby)}
      aria-required=${r(e.required ? "true" : void 0)} aria-invalid=${r(e.invalid ? "true" : void 0)}>
    ${e.items.map((n, r) => {
		let a = e.checked >= 0 ? r === e.checked : r === 0;
		return t`<button type="button" class="swatch interactive ${e.shape === "circle" ? "round" : ""}" part="swatch" role="radio"
        aria-checked=${r === e.checked ? "true" : "false"} aria-label=${n.label} title=${n.label}
        tabindex=${a && !e.disabled ? "0" : "-1"} ?disabled=${e.disabled}
        @click=${() => e.pick(r)} @keydown=${(e) => i(e, r)}>
        <bk-swatch size="sm" shape=${e.shape ?? "square"} color=${n.color} variant=${n.color ? "solid" : "dashed"}></bk-swatch></button>`;
	})}
  </div>`;
}
export { i as n, a as t };
