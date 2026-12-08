import "./chunks/tokens-oFJsUuMP.js";
import "./chunks/events-CslF_ewR.js";
import "./chunks/link-B4wBIz9J.js";
import "./chunks/rolldown-runtime-BMBA7GOT.js";
import "./chunks/registry-BTiSxoP0.js";
import "./chunks/label-cokyRPHN.js";
import "./chunks/link-CIun9N24.js";
import { a as e, u as t } from "./chunks/lit-D8x-qXgH.js";
import { t as n } from "./chunks/define-CbD8c8_C.js";
import { t as r } from "./chunks/if-defined-z_20pBRr.js";
import { n as i, t as a } from "./chunks/choice-item-DL_a6-ST.js";
import { E as o, n as s } from "./chunks/styles-3vLLuSM_.js";
import "./chunks/bk-icon-CebgjnQr.js";
import { t as c } from "./chunks/own-text-mpZVnMyX.js";
// dist/components/bk-segmented-item.js
var l = class extends a {
	static properties = {
		...a.properties,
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
		let t = this.group;
		(t.radio !== e.radio || t.tabStop !== e.tabStop || t.disabled !== e.disabled) && (this.group = { ...e }, this.requestUpdate());
	}
	get current() {
		return this.checked;
	}
	get labelOnHost() {
		return !1;
	}
	renderBox(t, n) {
		let i = this.group;
		return !i.radio || this.href ? super.renderBox(t, n) : e`<span class=${t} part="base" title=${r(this.tip)} role="radio" aria-checked=${this.checked ? "true" : "false"}
      aria-disabled=${r(this.disabled || i.disabled ? "true" : void 0)} aria-label=${r(this.label || void 0)}
      tabindex=${i.tabStop ? "0" : "-1"}>${n}</span>`;
	}
	willUpdate(e) {
		super.willUpdate(e), e.has("checked") && (this.checked ? this.internals.states.add("checked") : this.internals.states.delete("checked"));
	}
	get tip() {
		return this.label || this.collapse == null ? this.label : c(this).trim() || void 0;
	}
	static styles = [
		...i,
		t`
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
		s((e) => `${e} .label { ${o} }`)
	];
};
n("bk-segmented-item", l);
export { l as BkSegmentedItem };
