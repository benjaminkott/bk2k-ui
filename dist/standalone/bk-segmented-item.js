import { l as e } from "./chunks/lit-CWIsG8Ds.js";
import { t } from "./chunks/define-WVebaTDP.js";
import { n, t as r } from "./chunks/choice-item-BLAohfQd.js";
import { n as i, w as a } from "./chunks/styles-QDmRJ8kG.js";
import "./chunks/bk-icon-CmSCZCNg.js";
// dist/components/bk-segmented-item.js
var o = class extends r {
	static properties = {
		...r.properties,
		checked: {
			type: Boolean,
			reflect: !0
		},
		collapse: { reflect: !0 }
	};
	constructor() {
		super(), this.checked = !1;
	}
	get current() {
		return this.checked;
	}
	get tip() {
		return this.label || this.collapse == null ? this.label : [...this.childNodes].filter((e) => !(e instanceof Element && e.slot)).map((e) => e.textContent).join("").trim() || void 0;
	}
	static styles = [
		...n,
		e`
    :host {
      flex: 1 1 auto; z-index: 1; min-width: 0;
      --_bk-ci-height: var(--_bk-seg-h, var(--bk-control-md));
      --_bk-ci-min-width: var(--_bk-ci-height);
      --_bk-ci-padding: var(--_bk-seg-px, var(--bk-space-3));
      --_bk-ci-gap: var(--bk-segmented-gap, var(--bk-space-2));
      --_bk-ci-radius: var(--_bk-seg-radius, var(--bk-radius-sm));
      --_bk-ci-font-size: var(--_bk-seg-fs, var(--bk-type-body));
      --_bk-ci-font-weight: var(--bk-segmented-font-weight, var(--bk-control-weight, var(--bk-weight-medium)));
      --_bk-ci-icon-size: var(--_bk-seg-icon, var(--bk-control-icon-md));
      --_bk-ci-icon-color: var(--bk-segmented-icon-color, currentColor);
      --_bk-ci-fg: var(--bk-segmented-fg, var(--bk-text-muted));
      --_bk-ci-hover-fg: var(--bk-segmented-hover-fg, var(--bk-text));
      --_bk-ci-hover-bg: var(--bk-segmented-hover-bg, var(--bk-hover));
      --_bk-ci-pressed-bg: var(--bk-segmented-pressed-bg, var(--bk-pressed));
      --_bk-ci-selected-fg: var(--bk-segmented-selected-fg, var(--bk-current-fg));
      --_bk-ci-count-bg: var(--bk-segmented-count-bg, var(--bk-count-bg));
      --_bk-ci-count-fg: var(--bk-segmented-count-fg, var(--bk-count-fg));
      --_bk-ci-count-selected-bg: var(--bk-segmented-count-selected-bg, var(--bk-count-selected-bg));
      --_bk-ci-count-selected-fg: var(--bk-segmented-count-selected-fg, var(--bk-count-selected-fg));
    }
    /* The thumb behind the chosen segment is its surface: no hover or pressed fill on top. */
    :host([checked]) { --_bk-ci-hover-fg: var(--_bk-ci-selected-fg); --_bk-ci-hover-bg: transparent; --_bk-ci-pressed-bg: transparent; }
    .item { block-size: var(--_bk-ci-height); }
    /* Keep the hit area at least 24px tall in the small size (WCAG 2.5.8) */
    .item::before { content: ""; position: absolute; inset: calc(-1 * var(--_bk-seg-pad, var(--bk-space-0))) 0; }
    @media (forced-colors: active) {
      :host([checked]) .item { forced-color-adjust: none; background: Highlight; color: HighlightText; }
    }
  `,
		i((e) => `${e} .label { ${a} }`)
	];
};
t("bk-segmented-item", o);
export { o as BkSegmentedItem };
