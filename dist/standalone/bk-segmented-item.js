import "./chunks/look-DOEVNJBy.js";
import "./chunks/rolldown-runtime-BMBA7GOT.js";
import "./chunks/state-C5jUTwtS.js";
import "./chunks/icons-shared-CPoecUeC.js";
import { H as e, K as s, ct as o, it as r, v as i } from "./chunks/base-BmP-RTiA.js";
import { st as a } from "./chunks/common-CB91Ehn2.js";
import { n, t } from "./chunks/choice-item-owQvKPry.js";
import { w as c } from "./chunks/parts-Ck7O1K0a.js";
// dist/components/bk-segmented-item.js
var l = class extends t {
	static properties = {
		...t.properties,
		checked: {
			type: Boolean,
			attribute: !1
		},
		collapse: { reflect: !0 }
	};
	internals = this.attachInternals();
	group = {
		radio: !1,
		tabStop: !1,
		disabled: !1
	};
	constructor() {
		super(), this.checked = !1;
	}
	setGroupState(e) {
		let s = this.group;
		(s.radio !== e.radio || s.tabStop !== e.tabStop || s.disabled !== e.disabled) && (this.group = { ...e }, this.requestUpdate());
	}
	naturalWidth() {
		let e = this.renderRoot?.querySelector(".item");
		if (!e?.offsetWidth) return 0;
		let s = getComputedStyle(e), o = [...e.children].flatMap((e) => {
			if (!(e instanceof HTMLSlotElement)) return [e];
			let s = e.assignedElements({ flatten: !0 });
			return s.length ? s : [...e.children];
		}).filter((e) => getComputedStyle(e).position !== "absolute").map((e) => e.getBoundingClientRect()).filter((e) => e.width > 0), r = o.length ? Math.max(...o.map((e) => e.right)) - Math.min(...o.map((e) => e.left)) : 0, i = e.getBoundingClientRect().width / parseFloat(s.width) || 1;
		return Math.max(r / i + parseFloat(s.paddingLeft) + parseFloat(s.paddingRight), parseFloat(s.minInlineSize) || 0);
	}
	get current() {
		return this.checked;
	}
	get labelOnHost() {
		return !1;
	}
	renderBox(e, s) {
		let o = this.group;
		return !o.radio || this.href ? super.renderBox(e, s) : r`<span class=${e} part="base" title=${a(this.tip)} role="radio" aria-checked=${this.checked ? "true" : "false"}
      aria-disabled=${a(this.disabled || o.disabled ? "true" : void 0)} aria-label=${a(this.label || void 0)}
      tabindex=${o.tabStop ? "0" : "-1"}>${s}</span>`;
	}
	willUpdate(e) {
		super.willUpdate(e), e.has("checked") && (this.checked ? this.internals.states.add("checked") : this.internals.states.delete("checked"));
	}
	get tip() {
		return this.label || this.collapse == null ? this.label : c(this).trim() || void 0;
	}
	static styles = [
		...n,
		o`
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
    :host(:state(checked)) { --_bk-ci-hover-fg: var(--_bk-ci-selected-fg); --_bk-ci-hover-bg: transparent; --_bk-ci-pressed-bg: transparent; }
    .item { block-size: var(--_bk-ci-height); }
    /* Keep the hit area at least 24px tall in the small size (WCAG 2.5.8) */
    .item::before { content: ""; position: absolute; inset: calc(-1 * var(--_bk-seg-pad, var(--bk-space-0))) 0; }
    @media (forced-colors: active) {
      :host(:state(checked)) .item { forced-color-adjust: none; background: Highlight; color: HighlightText; }
    }
  `,
		i((s) => `${s} .label { ${e} }`)
	];
};
s("bk-segmented-item", l);
export { l as BkSegmentedItem };
