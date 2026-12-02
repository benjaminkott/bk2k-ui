import { m as e, p as t, u as n } from "./define-D5nfJz_H.js";
import { t as r } from "./if-defined-BC5fIZRc.js";
import "../bk-swatch.js";
// dist/internal/swatches.js
var i = (n) => t`
  /* The swatch sits one step inside its button (room for the ring): the row comes out by that step, so the colours line up with the label. */
  .swatches { display: flex; flex-wrap: wrap; gap: var(${e(n)}-gap, var(--bk-space-1)); margin: calc(-1 * var(--bk-space-0)); }
  .swatch {
    display: grid; place-items: center; padding: 0; margin: 0; border: 0; background: none; font: inherit;
    inline-size: var(--_bk-swatch-row-size, var(--bk-space-6)); block-size: var(--_bk-swatch-row-size, var(--bk-space-6));
    border-radius: var(${e(n)}-radius, var(--bk-radius-sm));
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
	let t = e.items.length, i = (n, r) => {
		let i = e.host.matches(":dir(rtl)"), a = {
			ArrowRight: r + (i ? -1 : 1),
			ArrowDown: r + 1,
			ArrowLeft: r + (i ? 1 : -1),
			ArrowUp: r - 1,
			Home: 0,
			End: t - 1
		}[n.key];
		if (a === void 0) return;
		n.preventDefault();
		let o = (a + t) % t;
		e.pick(o), e.host.updateComplete.then(() => e.host.renderRoot.querySelectorAll(".swatch")[o]?.focus());
	};
	return n`<div class="swatches" part="swatches" role="radiogroup" aria-label=${r(e.labelledby ? void 0 : e.label)}
      aria-labelledby=${r(e.labelledby)} aria-describedby=${r(e.describedby)}
      aria-required=${r(e.required ? "true" : void 0)} aria-invalid=${r(e.invalid ? "true" : void 0)}>
    ${e.items.map((t, r) => {
		let a = e.checked >= 0 ? r === e.checked : r === 0;
		return n`<button type="button" class="swatch interactive ${e.shape === "circle" ? "round" : ""}" part="swatch" role="radio"
        aria-checked=${r === e.checked ? "true" : "false"} aria-label=${t.label} title=${t.label}
        tabindex=${a && !e.disabled ? "0" : "-1"} ?disabled=${e.disabled}
        @click=${() => e.pick(r)} @keydown=${(e) => i(e, r)}>
        <bk-swatch size="sm" shape=${e.shape ?? "square"} color=${t.color} variant=${t.color ? "solid" : "dashed"}></bk-swatch></button>`;
	})}
  </div>`;
}
export { i as n, a as t };
