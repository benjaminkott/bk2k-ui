import { p as e, t } from "./chunks/define-DLAUWXzs.js";
import { n, t as r } from "./chunks/choice-item-DM-V2gRm.js";
import { b as i, n as a } from "./chunks/styles-cWiQpthe.js";
import "./chunks/bk-icon-ClvvbaBL.js";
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
      --_ci-height: var(--_seg-h, var(--bk-control-md));
      --_ci-min-width: var(--_ci-height);
      --_ci-padding: var(--_seg-px, var(--bk-space-3));
      --_ci-gap: var(--bk-segmented-gap, var(--bk-space-2));
      --_ci-radius: var(--_seg-radius, var(--bk-radius-sm));
      --_ci-font-size: var(--_seg-fs, var(--bk-type-body));
      --_ci-font-weight: var(--bk-segmented-font-weight, var(--bk-control-weight, var(--bk-weight-medium)));
      --_ci-icon-size: var(--_seg-icon, var(--bk-control-icon-md));
      --_ci-icon-color: var(--bk-segmented-icon-color, currentColor);
      --_ci-fg: var(--bk-segmented-fg, var(--bk-text-muted));
      --_ci-hover-fg: var(--bk-segmented-hover-fg, var(--bk-text));
      --_ci-hover-bg: var(--bk-segmented-hover-bg, var(--bk-hover));
      --_ci-pressed-bg: var(--bk-segmented-pressed-bg, var(--bk-pressed));
      --_ci-selected-fg: var(--bk-segmented-selected-fg, var(--bk-current-fg));
      --_ci-count-bg: var(--bk-segmented-count-bg, var(--bk-count-bg));
      --_ci-count-fg: var(--bk-segmented-count-fg, var(--bk-count-fg));
      --_ci-count-selected-bg: var(--bk-segmented-count-selected-bg, var(--bk-count-selected-bg));
      --_ci-count-selected-fg: var(--bk-segmented-count-selected-fg, var(--bk-count-selected-fg));
    }
    /* The thumb behind the chosen segment is its surface: no hover or pressed fill on top. */
    :host([checked]) { --_ci-hover-fg: var(--_ci-selected-fg); --_ci-hover-bg: transparent; --_ci-pressed-bg: transparent; }
    .item { block-size: var(--_ci-height); }
    /* Keep the hit area at least 24px tall in the small size (WCAG 2.5.8) */
    .item::before { content: ""; position: absolute; inset: calc(-1 * var(--_seg-pad, var(--bk-space-0))) 0; }
    @media (forced-colors: active) {
      :host([checked]) .item { forced-color-adjust: none; background: Highlight; color: HighlightText; }
    }
  `,
		a((e) => `${e} .label { ${i} }`)
	];
};
t("bk-segmented-item", o);
export { o as BkSegmentedItem };
